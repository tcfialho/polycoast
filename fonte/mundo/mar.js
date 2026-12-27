import * as THREE from 'three';
import { U, F } from '../nucleo/uniformes.js';
import { SURF } from './ondas-praia.js';
import { GLSL, SOMBRA } from '../nucleo/glsl.js';
import { SOMNUV } from '../ceu/nuvens.js';

export function criarMar(M) {
  const { cena } = M;
  // ---- o mar
  const gm = new THREE.BufferGeometry();
  {
    const na = 360,
      nr = 330,
      p = [],
      id = [];
    for (let j = 0; j <= nr; j++)
      for (let i = 0; i <= na; i++) {
        const r = j === 0 ? 0 : 0.35 * (Math.exp(j * 0.0305) - 1),
          a = (i / na) * Math.PI * 2;
        p.push(Math.cos(a) * r, 0, Math.sin(a) * r);
      }
    for (let v = 0; v < 2 * na; v++)
      for (let j = 0; j < nr; j++) {
        const a = j * (na + 1) + (v % na),
          b = a + na + 1;
        id.push(a, a + 1, b, a + 1, b + 1, b);
      }
    /* duas voltas de fatias de 1 grau: qualquer arco é um trecho contínuo */ gm.setDrawRange(0, na * nr * 6);
    gm.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    gm.setIndex(id);
  }
  const uW = {
    uC0: { value: null },
    uC1: { value: null },
    uC2: { value: null },
    uS0: { value: null },
    uS1: { value: null },
    uS2: { value: null },
    uCor: { value: null },
    uRef: { value: null },
    uRefM: { value: new THREE.Matrix4() },
    uCeu: { value: null },
    uCeuK: { value: new THREE.Vector4() },
    uAg: U.uAg,
  };
  const fl = () =>
    Object.keys(F)
      .map(k => `uniform float f_${k};`)
      .join('');
  const ONDA = `
    uniform sampler2D uC0,uC1,uC2,uS0,uS1,uS2;
    const vec3 LC=vec3(113.,29.3,6.7);
    ${SURF} float raso(vec2 q){ vec2 m=mapa(q); return smoothstep(-.2,5.5,-m.x)*.80+.12*smoothstep(-.6,.6,-m.x); }
  `;
  const agua = new THREE.Mesh(
    gm,
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: { ...U, ...uW },
      vertexShader: 'PLACE',
      fragmentShader: 'PLACE',
    }),
  );
  agua.frustumCulled = false;
  agua.layers.set(2);
  cena.add(agua);
  const prepara = () => {
    const m = agua.material;
    for (const k in F) m.uniforms['f_' + k] = F[k];
    m.vertexShader = `
      ${GLSL}${fl()}${ONDA} out vec3 vP;
      out vec2 vQ;
      out float vHt;
      void main(){
        vec2 q=position.xz+uCam.xz;
        float r=length(position.xz);
        float a=raso(q);
        vec3 D=vec3(0.);
        D+=textureLod(uC0,q/LC.x,0.).xyz*smoothstep(1500.,300.,r);
        D+=textureLod(uC1,q/LC.y,0.).xyz*smoothstep(260.,60.,r);
        D*=a*f_esp*mix(1.,1.7,uMar);
        vec4 s=surf(q);
        vHt=D.y+s.x;
        vec2 j=joga(q,s);
        vP=vec3(q.x+D.x+j.x,D.y+s.x,q.y+D.z+j.y);
        vQ=q;
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
      }
    `;
    m.fragmentShader = `
      precision highp float;
      precision highp sampler2D;
      ${fl()}${GLSL}${SOMBRA}${SOMNUV}${ONDA} uniform sampler2D uCor,uRef,uCeu,uAg,uDepS;
      uniform mat4 uRefM,uInvVP;
      uniform vec2 uRes;
      uniform float uChuva;
      uniform vec4 uCeuK;
      in vec3 vP;
      in vec2 vQ;
      in float vHt;
      out vec4 saida;
      vec3 ceu(vec3 d){
        vec2 uv=vec2(atan(d.z,d.x)/6.2831853+uCeuK.z, acos(clamp(max(d.y,.004),-1.,1.))/1.5707963);
        return (exp2(texture(uCeu,uv).rgb*uCeuK.y)-1.)/uCeuK.x*uCeuK.w;
      }
      vec3 cena3(vec2 uv){ float z=texture(uDepS,uv).r; vec4 p=uInvVP*vec4(vec3(uv,z)*2.-1.,1.); return p.xyz/p.w; }
      void main(){
        vec3 V=normalize(cameraPosition-vP);
        float dist=length(cameraPosition-vP);
        vec2 uv=gl_FragCoord.xy/uRes;
        float a=raso(vQ);
        float pe=dist*.0011/max(V.y,.05);
        vec3 L=f_fil>.5?1./(1.+pow(vec3(pe)/(LC*vec3(.045,.05,.06)),vec3(2.))):vec3(1.);
        float bi=f_fil>.5?0.:-8.;
        vec4 s0=texture(uS0,vQ/LC.x,bi),s1=texture(uS1,vQ/LC.y,bi),s2=texture(uS2,vQ/LC.z,bi),s3=texture(uS2,mat2(.8,.6,-.6,.8)*vQ/(LC.z*2.7),bi);
        vec2 sl=(s0.xy*L.x+s1.xy*L.y)*a*f_esp+(s2.xy*L.z*.85+s3.xy*L.z*.55)*f_mic*mix(.45,1.,a)*(.4+.6*f_esp);
        vec4 sf=surf(vQ);
        float e=.35;
        if(sf.w<64.) sl+=vec2(surf(vQ+vec2(e,0.)).x-sf.x,surf(vQ+vec2(0.,e)).x-sf.x)/e;
        vec3 N=normalize(vec3(-sl.x,1.,-sl.y));
        float ras=dot(N,V);
        if(ras<.02) N=normalize(N+V*(.02-ras)*1.5);
        float al2=.0020+(1.-L.x)*.0040+(1.-L.y)*.006*a+(1.-L.z)*.009*f_mic;
        float c=sat(dot(N,V));
        float Fr=mix(.30,.02+.98*pow(1.-c,5.)*mix(1.,.62,sat(dist/260.)),f_fre);
        // fundo com refração
        vec3 P0=cena3(uv);
        float dv=max(vP.y-P0.y,0.);
        vec2 du=vec2(dot(N.xz,vec2(viewMatrix[0].x,viewMatrix[2].x)),-dot(N.xz,vec2(viewMatrix[0].z,viewMatrix[2].z)))*min(dv,2.5)*.55/max(dist,1.)*f_ref;
        vec2 u2=clamp(uv+du,.001,.999);
        vec3 P1=cena3(u2);
        if(length(P1-cameraPosition)<dist||P1.y>vP.y+.05){u2=uv;P1=P0;}
        vec3 fundo=texture(uCor,u2).rgb;
        dv=max(vP.y-P1.y,0.);
        float pl=min(length(P1-vP),dv*3.4+.02);
        if(dv>60.||texture(uDepS,u2).r>.99999){dv=40.;pl=90.;}
        float alto=smoothstep(28.,85.,dist),so=sombra(vP+vec3(0.,.05,0.))*nuvSom(vP);
        {
          vec2 mq=mapa(vP.xz);
          float dm=vP.y-mq.x;
          if(alto>0.){
            float nd=textureLod(uR,vP.xz*.017,0.).b-.5;
            float dl=.5*dm+.25*(vP.y*2.-mapa(vP.xz+vec2(5.,3.)).x-mapa(vP.xz-vec2(5.,3.)).x);
            dm=mix(dm,max(dl+nd*1.3,.05),alto*smoothstep(.4,2.,dm));
            vec3 areia=mix(vec3(.50,.41,.27),vec3(.13,.17,.09),smoothstep(.53,.66,textureLod(uR,vP.xz*.031,0.).b))*(uSunC*.318*max(uSun.y,0.)*so*.9+uCeuC*.30);
            fundo=mix(fundo,areia,alto*smoothstep(.5,2.6,dm)*.85);
          }
          float w=max(smoothstep(.5,1.9,dm)*smoothstep(.10,.35,dv/max(dm,.1)),alto*smoothstep(.3,1.2,dm));
          float ra=clamp(pl/max(dv,.05),1.,3.4);
          dv=mix(dv,dm,w);
          pl=mix(pl,dm*ra,w);
        }
        if(f_cau>.5&&dv<9.){
          vec2 k=P1.xz+uSun.xz/max(uSun.y,.25)*dv;
          float w=sat(dv/.35)*exp(-dv/3.)*smoothstep(.02,.25,uSun.y)*so/(1.+pow(dist/70.,2.));
          vec2 o=vec2(uT*.045,uT*.03);
          float ca=min(texture(uAg,k/4.6+o).r,texture(uAg,k.yx/5.9-o.yx*1.2).g);
          ca=ca*2.6+texture(uAg,k/9.+o*.6).r*.35;
          fundo*=1.+(ca*1.55-.42)*w*1.5;
        }
        vec3 ab=vec3(.40,.088,.066);
        vec3 esp=vec3(.011,.058,.066)*(uCeuC*.42+uSunC*max(uSun.y,0.)*.40*mix(.22,1.,so));
        vec3 prof=vec3(.0028,.0205,.037)*(uCeuC*.42+uSunC*max(uSun.y,0.)*.40*mix(.10,1.,so));
        {
          float cz=max(uChuva,uNoite*.7);
          esp=mix(esp,vec3(dot(esp,vec3(.3,.5,.2)))*vec3(.62,1.,1.02),cz*.75)*mix(1.,.42,cz);
          prof=mix(prof,vec3(dot(prof,vec3(.3,.5,.2)))*vec3(.6,.95,1.15),cz*.7)*mix(1.,.5,cz);
        }
        vec3 corpo;
        if(f_abs>.5){ float dp=sat(dv/9.); corpo=fundo*exp(-pl*ab)+mix(esp,prof,dp)*(1.-exp(-pl*.22)); }
        else corpo=mix(fundo*vec3(.62,.86,.90),vec3(.02,.11,.14)*(uCeuC+uSunC)*.30,.55+.4*sat(dv/3.));
        float cont=pow(sat(dot(-V,normalize(uSun*vec3(1.,.3,1.)))),3.);
        corpo+=f_sss*vec3(.018,.200,.160)*uSunC*so*smoothstep(mix(.45,.8,uMar),mix(1.15,2.6,uMar),vHt)*mix(.6,.9,uMar)*(.18+.9*cont)*sat(1.2-c);
        if(alto>0.){
          float ld=dot(sl,normalize(uSun.xz+1e-4));
          float lf=texture(uR,vP.xz*.0052+uT*vec2(.0016,.0007)).b;
          corpo*=1.+alto*(clamp(-ld*2.6,-.34,.5)*mix(.35,1.,so)+(smoothstep(.40,.62,lf)-.5)*.26);
          al2+=alto*.004*smoothstep(.45,.6,lf);
        }
        // reflexo
        vec3 R=reflect(-V,N);
        R.y=abs(R.y);
        vec3 rc;
        if(f_pla>.5){
          vec4 q=uRefM*vec4(vP.x,0.,vP.z,1.);
          vec2 ru=q.xy/q.w*.5+.5;
          vec2 o=du*0.+vec2(dot(N.xz,vec2(viewMatrix[0].x,viewMatrix[2].x)),dot(N.xz,vec2(viewMatrix[0].z,viewMatrix[2].z))*.8)*.16*min(1.,14./dist+.25);
          rc=texture(uRef,clamp(ru+o,.002,.998)).rgb;
          if(alto>0.){
            vec3 r2=rc;
            for(int i=1;i<5;i++){
              float g=float(i)*2.4;
              r2+=texture(uRef,clamp(ru+o*(1.+.25*float(i))+vec2(cos(g),sin(g))*.016*float(i),.002,.998)).rgb;
            }
            rc=mix(rc,r2*.2,alto)*mix(1.,mix(.62,1.,so),alto);
          }
        }
        else rc=ceu(R);
        vec3 cor=mix(corpo,rc,Fr);
        // sol
        if(f_bri>.5){
          vec3 H=normalize(uSun+V);
          float nh=sat(dot(N,H));
          float D=exp((nh*nh-1.)/(nh*nh*al2))/(3.1416*al2*nh*nh*nh*nh);
          float fh=.02+.98*pow(1.-sat(dot(H,V)),5.);
          cor+=min(D*fh/(4.*max(c,.12)),14.)*smoothstep(0.,.10,ras)*uSunC*so*smoothstep(-.02,.03,uSun.y);
        }
        // espuma
        float bo=texture(uAg,vQ/2.3+vec2(.0,uT*.008)).b, bg=texture(uAg,vQ/7.1-uT*.005).b, nz=texture(uR,vQ*.045).r;
        float fm=0.;
        if(f_esm>.5){
          float q=sf.y;
          float tras=q<.5?0.:exp(-(q-.5)*mix(5.5,3.6,uMar))*smoothstep(1.,.80,q);
          float fre=smoothstep(.40,.50,q)*step(q,.5);
          float qb=smoothstep(mix(17.,31.,uMar),mix(9.,23.,uMar),sf.w)*sf.z;
          float m=qb*max(fre*1.3,tras*(.86+.5*nz));
          m=max(m,.86*smoothstep(.55,.0,dv)*(.5+.5*sin(uT*.92+vP.z*.15+nz*5.))*step(.0,dv));
          m=max(m,.75*smoothstep(1.3,.1,dv)*1.*(1.-.75*sf.z*step(sf.w,45.))*(.35+.65*nz));
          float tx=bo*.62+bg*.38;
          m=sat(m);
          fm=smoothstep(1.02-m,1.02-m+.42,tx*.9+.10)*(.55+.45*m);
        }
        if(f_esc>.5){
          float j=(s0.z*L.x+s1.z*L.y*.8)*a;
          fm=max(fm,smoothstep(.36,.90,j*1.25+.30*bo+.22*nz-.12)*.9*smoothstep(700.,120.,dist));
        }
        // a espuma tem bolhas, renda e uma nuvem de ar por baixo
        float per_=smoothstep(26.,7.,dist),fc=fm,re=0.,rf=0.;
        vec2 qx=dFdx(vQ),qy=dFdy(vQ);
        if(fc>0.){
          mat2 mr=mat2(.6,.8,-.8,.6)/.31;
          re=textureGrad(uAg,vQ/.83+vec2(uT*.02,0.),qx/.83,qy/.83).b;
          if(per_>0.) rf=textureGrad(uAg,mr*vQ,mr*qx,mr*qy).b;
        }
        float den=mix(re,re*.55+rf*.45,per_);
        fm=sat(fm*(.62+.75*den)-.20*(1.-den)*(1.-fm));
        vec3 ar_=vec3(.20,.46,.45)*(uSunC*so*max(uSun.y,.05)*.318+uCeuC*.24);
        cor=mix(cor,ar_,sat(fc*1.5)*(1.-fm)*.38);
        vec3 bran=vec3(.90,.93,.94)*(uSunC*(max(dot(normalize(mix(N,vec3(0,1,0),.4)),uSun),0.)*.318*so)+uCeuC*.318)*1.05;
        cor=mix(cor,bran*mix(.92,1.22,den),sat(fm*1.12)*.96);
        cor=mix(cor,texture(uCor,uv).rgb,smoothstep(.06,.0,vP.y-P0.y)*step(P0.y,vP.y+.2)*step(dist,length(P0-cameraPosition)+1.)*.9);
        saida=vec4(cor,1.);
      }
    `;
    m.needsUpdate = true;
  };
  // desenha só o arco do mar que a câmera pode ver, com folga para o deslocamento das ondas
  const DQ = new THREE.Vector3(),
    arco = cam => {
      const p = cam.projectionMatrix.elements,
        tx = 1 / p[0],
        ty = 1 / p[5],
        f = cam.getWorldDirection(DQ),
        fy = f.y,
        a0 = Math.atan2(f.z, f.x),
        am = Math.asin(Math.min(1, Math.abs(fy))),
        meia = Math.atan(Math.hypot(tx, ty));
      let lo = 0,
        hi = 0,
        baixo = 0,
        tudo = am + meia > 1.45;
      if (!tudo)
        for (const sx of [-1, 1])
          for (const sy of [-1, 1]) {
            DQ.set(sx * tx * 1.03, sy * ty * 1.03, -1).transformDirection(cam.matrixWorld);
            let d = Math.atan2(DQ.z, DQ.x) - a0;
            d = Math.atan2(Math.sin(d), Math.cos(d));
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
            baixo = Math.max(baixo, -DQ.y);
          }
      if (!tudo) {
        baixo = Math.max(baixo, Math.sin(Math.min(1.5, Math.max(0, Math.asin(-fy) + Math.atan(ty * 1.03)))));
        const h = Math.max(0.3, cam.position.y - 3.5),
          rm = (h * Math.sqrt(Math.max(0, 1 - baixo * baixo))) / Math.max(baixo, 1e-3);
        if (rm < 6) tudo = true;
        else {
          const fo = Math.asin(5 / rm) + 0.03;
          lo -= fo;
          hi += fo;
        }
      }
      if (tudo || hi - lo > 6.1) {
        gm.setDrawRange(0, 360 * 330 * 6);
        return;
      }
      const g = 180 / Math.PI,
        i0 = Math.floor((a0 + lo) * g),
        n = Math.min(360, Math.ceil((a0 + hi) * g) - i0 + 1);
      gm.setDrawRange((((i0 % 360) + 360) % 360) * 330 * 6, n * 330 * 6);
    };
  Object.assign(M, { agua, uW, prepara, arco, fl });
}
