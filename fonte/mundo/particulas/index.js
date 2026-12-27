import * as THREE from 'three';
import { pista, altura } from '../../nucleo/mapa.js';
import { U, F } from '../../nucleo/uniformes.js';
import { GLSL, SOMBRA } from '../../nucleo/glsl.js';
import { SOMNUV, MOLHADO } from '../../ceu/nuvens.js';
import { SURF } from '../ondas-praia.js';
import { AR } from './ar.js';
import { PISTA } from './pista.js';
import { MAR } from './mar.js';
import { CHUVA } from './chuva.js';

export function criarParticulas(M) {
  const { cena, FRU, fl } = M;
  // ---- partículas sem estado: a posição sai de uma fórmula
  const quad = new THREE.BufferGeometry();
  quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  quad.setIndex([0, 1, 2, 0, 2, 3]);
  const jatos = [
    [469, 60.5],
    [464, 63],
    [469, 60.5],
    [464, 63],
    [352, 30],
    [330, 29],
  ].map(([s, d], i) => {
    const p = pista(s, d).p;
    if (i > 3)
      for (let q = 12; q < 60; q += 0.5) {
        const a = pista(s, q).p;
        if (altura(a.x, a.z) < 0.1) {
          p.copy(a);
          break;
        }
      }
    return new THREE.Vector4(p.x, 0.2, p.z, i * 1.37);
  });
  for (let i = 0; i < 48; i++) {
    const q = 398 + (118 * i) / 47;
    let d = 14;
    while (d < 90) {
      const a = pista(q, d).p;
      if (altura(a.x, a.z) < 0 && d > 18) break;
      d += 0.5;
    }
    U.uOrla.value[i] = d;
  }
  const PAR = [...AR, ...PISTA, ...MAR, ...CHUVA].sort((a, b) => a.ordem - b.ordem);
  const uBu = { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3(0, -99, 0)) };
  const parts = PAR.map(p => {
    const g = new THREE.InstancedBufferGeometry();
    g.index = quad.index;
    g.attributes.position = quad.attributes.position;
    g.instanceCount = p.n;
    const m = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: /fumo=1/.test(p.code) || /pol|cin/.test(p.id) ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
      side: THREE.DoubleSide,
      uniforms: { ...U, uJ: { value: jatos }, uBu },
    });
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    o.layers.set(3);
    o.userData = p;
    o.renderOrder = p.nome === 'pluma' ? 0 : 1;
    cena.add(o);
    return o;
  });
  const preparaP = () =>
    parts.forEach(o => {
      const m = o.material,
        p = o.userData;
      for (const k in F) m.uniforms['f_' + k] = F[k];
      m.vertexShader = `
        ${fl()}${GLSL}${SOMBRA}${SOMNUV}${MOLHADO} uniform vec3 uVc;
        uniform float uFesta;
        uniform vec4 uJ[6],uK[3];
        uniform float uOrla[48];
        ${SURF} uniform vec3 uBu[6];
        uniform vec2 uRes;
        out vec2 vU;
        out vec4 vC;
        out vec3 vPw;
        out vec4 vX;
        void main(){
          float i=float(gl_InstanceID);
          vec3 r=h31(i+1.),P=vec3(0.),cor=vec3(1.),risco=vec3(0.);
          float tam=.01,alfa=1.,hg=.6,giro=0.,duro=0.,fumo=0.,emi=0.,chao=0.,longe=0.,luzp=0.,idade=0.;
          vec2 est=vec2(1.);
          { ${p.code} }
          vec3 X=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x),Y=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y),Z=normalize(cameraPosition-P);
          float longe_=longe;
          float dist=length(cameraPosition-P);
          float px=dist*2./(projectionMatrix[1][1]*uRes.y);
          if(fumo<.5){ float q=max(tam,px*.75); alfa*=min(1.,pow(tam/q,1.6)); tam=q; }
          vec2 k=position.xy*tam*est;
          vec3 W;
          if(giro>.5){
            float a=uT*(2.+r.x*3.)+i,b=uT*(1.3+r.y*2.)+i*2.;
            vec3 u=vec3(cos(a),sin(a)*.4,sin(a)*.8),v=normalize(cross(u,vec3(sin(b),cos(b),.3)));
            W=P+normalize(u)*k.x*.55+v*k.y;
          }
          else if(chao>.5){ W=P+vec3(1.,0.,0.)*k.x+Y*k.y; }
          else if(dot(risco,risco)>.01){
            vec3 d=risco*.018;
            vec3 a=normalize(cross(d,Z));
            W=P+a*k.x+(normalize(d)*tam+d*.5)*position.y;
          }
          else { float a=fumo>.5?i*2.4+uT*.12*(r.x-.5):0.; k=mat2(cos(a),sin(a),-sin(a),cos(a))*k; W=P+X*k.x+Y*k.y; }
          float s=longe>.5?1.:sombra(P)*nuvSom(P);
          float ct=dot(-Z,uSun);
          float g=hg;
          float fase=f_ctl>.5?(1.-g*g)/pow(1.+g*g-2.*g*ct,1.5)*.25+.35:.5;
          fase=min(fase,duro>.5?1.:14.);
          vec3 luz=uSunC*s*fase*.318+uCeuC*.318*1.1;
          {
            vec3 m2=uTb[1],t2=uTb[3],m1=uTb[0],t1=uTb[2];
            float ce=min(dot(P-m1,t1),dot(m2-P,t2));
            if(ce>-6.&&abs(via(P.xz).x)<13.&&P.y<m2.y+10.&&emi<.5) luz*=mix(1.,.09,smoothstep(-5.,14.,ce));
          }
          if(luzp>.5&&uNoite>.5){
            ivec2 pp=doisP(P.xz);
            for(int j=0;j<2;j++){
              vec3 d=uPo[j==0?pp.x:pp.y]-P;
              float q=dot(d,d);
              luz+=vec3(1.,.62,.32)*.95/(.6+q)*smoothstep(.25,.75,d.y/sqrt(q));
            }
          }
          vC=vec4(emi>.5?cor:cor*luz,alfa*f_${p.id});
          vU=position.xy;
          vPw=W;
          vX=vec4(fumo,duro,duro>3.5?idade:tam,duro>3.5?fract(r.x*37.+floor(uT*3.+i))*6.28:r.x*37.);
          gl_Position=vC.a<.002?vec4(0.,0.,-9.,1.):projectionMatrix*viewMatrix*vec4(W,1.);
        }
      `;
      m.fragmentShader = `
        precision highp float;
        precision highp sampler2D;
        ${GLSL}${fl()} uniform sampler2D uDepS;
        uniform mat4 uInvVP;
        uniform vec2 uRes;
        in vec2 vU;
        in vec4 vC;
        in vec3 vPw;
        in vec4 vX;
        out vec4 saida;
        void main(){
          float r=length(vU);
          float a;
          vec3 c=vC.rgb;
          if(vX.x>.5){
            float n=texture(uR,vU*.16+vX.w).r*.6+texture(uR,vU*.42+vX.w*2.+uT*.01).g*.4;
            a=smoothstep(1.,.15,r+ (n-.5)*.9)*smoothstep(.22,.72,n+.25*(1.-r));
            c*=.72+.5*n;
            if(a*vC.a<.002) discard;
            if(f_enc>.5){
              vec4 p=uInvVP*vec4(vec3(gl_FragCoord.xy/uRes,texture(uDepS,gl_FragCoord.xy/uRes).r)*2.-1.,1.);
              float dz=length(p.xyz/p.w-cameraPosition)-length(vPw-cameraPosition);
              a*=sat(dz/(vX.z*.55));
              a*=sat((length(vPw-cameraPosition)-.6)/2.6);
            }
          }
          else if(vX.y>3.5){
            float t=vX.z,x=vU.x,y=(vU.y+.72)/1.72,Ra=.16+.62*sqrt(t),H=.62*4.*t*(1.-t)*(1.-.35*t)+.05;
            vec2 e=vec2(x,(vU.y+.72)*3.6);
            float an_=(length(e)-Ra)/.075;
            float anel=exp(-an_*an_)*(1.-t)*.55*step(-1.,vU.y);
            float s=clamp(x/Ra,-1.,1.);
            float pt=.74+.16*sin(asin(s)*5.+vX.w)+.10*sin(asin(s)*11.+vX.w*2.);
            float tp=H*pt;
            float lam=step(abs(x),Ra)*step(0.,y)*smoothstep(tp,tp-.10,y)*(.08+.42*pow(abs(s),3.)+.42*smoothstep(tp-.22,tp-.03,y))*(1.-t*t);
            float go=0.;
            for(int j=0;j<4;j++){
              float u=float(j)*.62-.93+.25*sin(vX.w+float(j)*2.);
              vec2 g=vec2(x-u*Ra*1.18,(y-H*(1.35+.55*sin(vX.w*3.+float(j)*4.)))*.8);
              go=max(go,smoothstep(.055,.02,length(g)));
            }
            a=max(anel,max(lam,go*.9*(1.-t)));
          }
          else if(vX.y>2.5){ a=step(abs(vU.x),.62); }
          else if(vX.y>1.5){
            float ax=abs(vU.x);
            float up=smoothstep(-.05,.05,vU.y);
            a=max(step(length(vec2(ax-.52,vU.y-.32)*vec2(1.,1.15)),.50),step(length(vec2(ax-.38,vU.y+.42)),.36));
            a=max(a,step(ax,.06)*step(abs(vU.y),.6));
            c*=ax<.07||length(vec2(ax-.52,vU.y-.32))>.40?.12:1.;
          }
          else if(vX.y>.5){ a=step(abs(vU.x),.9*(1.-vU.y*vU.y)); c*=.8+.4*step(0.,vU.x); }
          else if(vX.y<-.5) a=(1.-vU.x*vU.x)*smoothstep(1.,.1,abs(vU.y));
          else a=smoothstep(1.,.35,r);
          a*=vC.a;
          if(a<.002) discard;
          saida=vec4(c*a,a);
        }
      `;
      m.needsUpdate = true;
    });
  // partículas presas a um lugar: sem o lugar na tela, sem o custo de vértice
  const esf = (x, y, z, r) => new THREE.Sphere(new THREE.Vector3(x, y, z), r),
    trecho = (s, d, r) => {
      const p = pista(s, d).p;
      return esf(p.x, p.y, p.z, r);
    },
    JT = jatos.map(j => esf(j.x - 2, 4, j.z, 14)),
    GT = [0, 1, 2, 3, 4, 5].map(k => {
      const i = k * 8,
        d = U.uOrla.value.slice(i, i + 8),
        a = Math.min(...d),
        b = Math.max(...d);
      return trecho(398 + (118 * (i + 3.5)) / 47, (a + b) / 2 + 14, (b - a) / 2 + 30);
    }),
    ZF_ = [335, 577, 739].map(s => trecho(s, 0, 42)),
    ONDE = {
      imp: JT,
      mar: JT,
      got: GT,
      boc: [trecho(245, 0, 42)],
      vag: [trecho(270, -20, 48), trecho(330, -20, 48)],
      pluma: [esf(750, 400, -2262, 420)],
      freada: ZF_,
      confete: [trecho(340, 0, 60), trecho(400, 0, 60)],
      mosquito: [esf(25, altura(25, -516), -516, 14), esf(11, altura(11, -401), -401, 14)],
    };
  const poupa = cam => {
    const N = U.uNoite.value,
      m = U.uMolh.value,
      dia = N > 0.99 || m > 0.99;
    for (const o of parts) {
      if (!o.visible) continue;
      const p = o.userData,
        id = p.nome || p.id;
      const L = ONDE[id];
      if (L && !L.some(s => FRU.intersectsSphere(s))) {
        o.visible = false;
        continue;
      }
      if (
        id === 'mosquito'
          ? dia || !L.some(s => s.center.distanceTo(cam.position) < 42)
          : id === 'borboleta'
            ? dia
            : id === 'red' || id === 'freada' || id === 'est' || id === 'graos' || id === 'pedrisco'
              ? m > 0.99
              : id === 'plc'
                ? dia
                : id === 'confete'
                  ? U.uFesta.value < -1.3 || U.uFesta.value > 6.7
                  : false
      )
        o.visible = false;
    }
  };
  Object.assign(M, { parts, preparaP, poupa, uBu });
}
