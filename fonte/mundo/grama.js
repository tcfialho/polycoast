// Chão vivo: grama em anéis em volta da câmera, flores, pedrinhas e objetos de pista.
import * as THREE from 'three';

export const HASH = /* glsl */ `
  uvec2 pcg(uvec2 v){
    v=v*1664525u+1013904223u;
    v.x+=v.y*1664525u;
    v.y+=v.x*1664525u;
    v^=v>>16u;
    v.x+=v.y*1664525u;
    v.y+=v.x*1664525u;
    v^=v>>16u;
    return v;
  }
  vec2 hc(vec2 c){ return vec2(pcg(uvec2(ivec2(c)+32768)))/4294967295.; }
`;
export const MATO = /* glsl */ `uniform sampler2D uMt; float mato(vec2 p){ vec2 u=uvm(p); return textureLod(uMt,u,0.).r; }`;
// rajadas: manchas de vento que atravessam o campo
export const RAJADA = /* glsl */ `
  float rajada(vec2 p){
    vec2 q=p*.020-vec2(uT*.075,uT*.030);
    float a=textureLod(uR,q,0.).b,b=textureLod(uR,p*.07-vec2(uT*.20,uT*.05),0.).r;
    return smoothstep(.38,.72,a*.75+b*.25);
  }
`;

export function plantar(cena, U, F, GLSL, SOMBRA, op) {
  const mats = [],
    fl = () =>
      Object.keys(F)
        .map(k => `uniform float f_${k};`)
        .join('');
  const lam = (seg, n, larg = 1) => {
    const p = [],
      id = [];
    for (let b = 0; b < n; b++) {
      const o = p.length / 3;
      for (let i = 0; i < seg; i++) p.push(-larg, i / seg, b, larg, i / seg, b);
      p.push(0, 1, b);
      for (let i = 0; i < seg - 1; i++) {
        const a = o + i * 2;
        id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      const a = o + (seg - 1) * 2;
      id.push(a, a + 1, a + 2);
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(id);
    return g;
  };
  const VS = extra => `
    ${fl()}${GLSL}${SOMBRA}${HASH}${MATO}${RAJADA} uniform float uCs,uKg,uR0,uR1,uNb,uGr,uDens,uMolh;
    uniform vec4 uBi;
    uniform vec4 uCp[3];
    uniform vec4 uK[3];
    in vec2 aT;
    out vec3 vP,vN,vT;
    out vec4 vD;
    out vec3 vTom;
    void some(){ gl_Position=vec4(0.,0.,-9.,1.); }
    // empurrão dos carros: deita para o lado e deixa a esteira de ar atrás
    vec3 carroVento(vec2 p){
      vec3 s=vec3(0.);
      for(int i=0;i<3;i++){
        if(uK[i].w<.5) continue;
        vec2 c=uCp[i].xz;
        vec2 t=normalize(eixo(uK[i].x+2.).xz-eixo(uK[i].x-2.).xz);
        vec2 d=p-c;
        float al=dot(d,t),la=dot(d,vec2(-t.y,t.x));
        float atras=smoothstep(3.,0.,al)*exp(min(al+2.,0.)*.085);
        float w=exp(-la*la/62.)*atras;
        s.xy+=(t*.9+vec2(-t.y,t.x)*sign(la)*.55)*w*(.7+.5*sin(uT*21.+p.x*5.+p.y*4.));
        s.z=max(s.z,w);
      }
      return s;
    }
    void main(){
      int id=gl_InstanceID%100;
      vec2 cel=aT*10.+vec2(float(id%10),float(id/10));
      vec2 h=hc(cel),h2=hc(cel+vec2(311.,77.)),h3=hc(cel+vec2(-97.,503.));
      vec2 p=(cel+h)*uCs;
      float r=length(p-uCam.xz);
      if(r<uR0-h2.x*uR0*.25||r>uR1*(1.-.22*h2.x)){some();return;}
      float m=mato(p);
      if(m<.25+.5*h2.y){some();return;}
      vec2 mm=mapa(p);
      vec3 B=vec3(p.x,mm.x,p.y);
      vec4 cl=projectionMatrix*viewMatrix*vec4(B+vec3(0.,.3,0.),1.);
      if(cl.w<-.5||abs(cl.x)>cl.w*1.12+1.||abs(cl.y)>cl.w*1.25+1.){some();return;}
      float D=abs(via(p).x);
      float faixa=step(D,10.2);
      float n1=textureLod(uR,p*.013,0.).b,n2=textureLod(uR,p*.055,0.).r;
      // ecologia: ralo perto do asfalto e nas manchas secas, alto junto da mureta e nos baixios
      float eco=f_gec>.5?smoothstep(.22,.55,n2+.25*n1+mix(0.,.35*smoothstep(8.1,9.6,D),faixa)-.10*(1.-faixa)):1.;
      if(eco*uDens<h3.x){some();return;}
      float vic=f_gec>.5?mix(.55,1.35,smoothstep(.3,.7,n1))*mix(1.,.65+.85*smoothstep(8.4,9.8,D),faixa):1.;
      ${extra}
    }
  `;
  const FS = `
    precision highp float;
    precision highp sampler2D;
    ${GLSL}${fl()} uniform float uMolh;
    in vec3 vP,vN,vT;
    in vec4 vD;
    in vec3 vTom;
    out vec4 o;
    void main(){
      float t=vD.x;
      vec3 V=normalize(cameraPosition-vP),N=normalize(vN);
      if(dot(N,V)<0.) N=-N;
      vec3 c=vTom;
      c*=f_grp>.5?mix(vec3(.30,.34,.22),vec3(1.28,1.22,.95),t):vec3(.85);
      float ao=mix(1.,mix(.12,1.,smoothstep(0.,.85,t)),f_goc);
      float nl=dot(N,uSun);
      vec3 sol=uSunC*vD.y;
      vec3 L=c*(sol*max(nl*.65+.35,0.)*.318*ao+uCeuC*.318*ao*(.75+.25*N.y));
      float tr=pow(sat(dot(-V,uSun)),3.)*.85+.15;
      L+=f_gtr*c*vec3(1.35,1.55,.28)*sol*tr*sat(.55-nl*.6)*1.15*mix(.35,1.,t);
      vec3 T=normalize(vT),H=normalize(uSun+V);
      float th=dot(T,H);
      float an=pow(max(1.-th*th,0.),mix(22.,60.,uMolh));
      L+=f_gan*sol*an*.115*t*ao*(1.+2.2*uMolh*f_gmo)*vec3(1.,1.,.82);
      L+=f_gan*uCeuC*pow(1.-sat(dot(N,V)),4.)*.03*t;
      L+=vD.z*c*f_gve*.55*sol*.318*t;
      L*=mix(1.,.72,uMolh*f_gmo);
      o=vec4(min(L,vec3(60.)),1.);
    }
  `;
  const uni = o => {
    const u = { ...U, ...o };
    return u;
  };
  const novo = (g, k, o, extra) => {
    const aT = new THREE.InstancedBufferAttribute(new Float32Array(2800), 2, false, 100);
    aT.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aT', aT);
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: uni({ uKg: { value: k }, uCentro: { value: new THREE.Vector2() }, uGr: op.uGr, ...o }),
      vertexShader: '',
      fragmentShader: '',
    });
    const q = new THREE.Mesh(g, m);
    q.frustumCulled = false;
    q.layers.set(1);
    q.castShadow = false;
    q.userData.vs = extra;
    cena.add(q);
    mats.push(q);
    return q;
  };
  // uma lâmina: curva de Bézier com raiz, meio e ponta. Na touceira, vizinhas dividem direção, altura e queda
  const LAMINA = `
    float tp=uGr;
    vec2 cc=floor(p/1.15);
    vec2 bc=vec2(0.);
    float bd=9.;
    for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
      vec2 g=cc+vec2(a,b);
      vec2 q=(g+.5+.42*(hc(g)*2.-1.))*1.15;
      float d=distance(q,p);
      if(d<bd){bd=d;bc=g;}
    }
    vec2 hk=hc(bc+vec2(17.,-41.)),hk2=hc(bc+vec2(-7.,23.));
    vec2 kc=(bc+.5+.42*(hc(bc)*2.-1.))*1.15;
    float touc=f_gcl*step(4.5,tp);
    float b=position.z;
    vec2 hb=b>.5?hc(cel*7.+b*31.):h3;
    float ang=mix(h2.x*6.283,atan(p.y-kc.y,p.x-kc.x)+ (h2.x-.5)*1.7,touc);
    if(b>.5) ang+=b*2.4;
    vec2 dir=vec2(cos(ang),sin(ang));
    float alt=mix(.21,.40,h2.y)*vic*mix(1.,mix(.72,1.55,hk.x)*(1.2-.5*sat(bd)),touc)*mix(1.,.62,faixa);
    if(uNb>1.5) alt*=1.12;
    alt*=1.-.55*smoothstep(.55,1.,mm.y*0.);
    float alto=f_gcm*step(.80,hk2.x)*smoothstep(.45,.6,n1)*(1.-faixa);
    alt*=1.+1.1*alto;
    float t=position.y;
    float cai=mix(.25,.62,h3.y)*mix(1.,.75+.8*hk.y,touc)*(1.-.35*uMolh*0.);
    cai+=uMolh*f_gmo*.28;
    vec3 gv=vec3(0.);
    float gj=0.;
    if(f_gve>.5||f_ven>.5){
      gj=rajada(p)*f_gve;
      float ch=sin(uT*(3.+2.*h2.x)+h.x*20.)*.10;
      gv.xz=vec2(.92,.38)*(gj*.95+.10)+vec2(ch,ch*.6)*(.35+gj);
      gv.xz*=f_ven;
    }
    if(f_gin>.5){ vec3 cv=carroVento(p); gv.xz+=cv.xy*2.8; cai*=1.+.4*cv.z; }
    {
      vec2 bq=p-uBi.xy;
      float fr=dot(bq,uBi.zw),la=dot(bq,vec2(-uBi.w,uBi.z));
      float wb=exp(-la*la/.035)*smoothstep(.62,.40,fr)*exp(min(fr+.35,0.)*1.1);
      alt*=1.-.80*exp(-la*la/.075)*smoothstep(5.,3.5,abs(fr));
      gv.xz+=vec2(-uBi.w,uBi.z)*sign(la)*wb*2.2;
    }
    float est=alt*uWid;
    vec3 r0=B-vec3(0.,.02,0.);
    vec2 q2=dir*cai*alt+gv.xz*alt*.95;
    float ql=length(q2);
    float hy=sqrt(max(alt*alt-ql*ql*.72,alt*alt*.10));
    vec3 p2=r0+vec3(q2.x,hy,q2.y);
    vec3 p1=r0+vec3(q2.x*.22,hy*.78,q2.y*.22);
    if(tp<4.5){ p1=mix(r0,p2,.5); }
    vec3 C=mix(mix(r0,p1,t),mix(p1,p2,t),t);
    if(uSg>.5){
      float km=smoothstep(uDc*.6,uDc,r);
      if(km>0.){
        float ta=min(floor(t*uSg+1e-4),uSg-1.)/uSg,tb=ta+1./uSg;
        C=mix(C,mix(mix(mix(r0,p1,ta),mix(p1,p2,ta),ta),mix(mix(r0,p1,tb),mix(p1,p2,tb),tb),(t-ta)*uSg),km);
      }
    }
    /* chega à troca de malha já com a forma da mais simples */ vec3 Tn=normalize(mix(p1-r0,p2-p1,t));
    vec3 S=normalize(cross(Tn,vec3(dir.x,.0001,dir.y)));
    S=normalize(cross(vec3(0.,1.,0.),vec3(dir.x,0.,dir.y)));
    if(uNb<1.5){
      vec3 vv=normalize(cameraPosition-C);
      vec3 s2=normalize(cross(Tn,vv));
      S=normalize(mix(S*sign(dot(S,s2)+1e-4),s2,.45));
    }
    float lg=(tp<4.5?1.-t:(1.-t*t)*mix(1.,.8,t))*est;
    float mpx=r*.0009;
    lg=max(lg,mpx*(1.-t));
    vP=C+S*position.x*lg;
    vec3 Nf=normalize(cross(S,Tn));
    vN=normalize(Nf+S*position.x*.55);
    vT=Tn;
    vec3 v1=vec3(.095,.180,.030),v2=vec3(.150,.215,.045),v3=vec3(.300,.265,.095);
    float hue=f_ccn>.5?n1*.65+n2*.35:.5;
    vTom=mix(v1,v2,smoothstep(.3,.65,hue));
    vTom=mix(vTom,v3,f_ccn*smoothstep(.55,.80,texture(uR,p*.0085+.37).b*.7+h2.y*.35)*.75);
    vTom*=.82+.36*mix(h3.y,hk.x,touc*.6);
    float s=sombra(B+vec3(0.,alt*.6,0.));
    vD=vec4(t,s,gj,0.);
    gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
  `;
  // cada anel tem duas malhas: a lâmina perde segmentos nos blocos em que a curva já cabe em um pixel
  const anel = (a, n, d, sg, nb, cs, r0, r1, dens, wid) =>
    sg.forEach((s, i) =>
      Object.assign(
        novo(
          lam(s, nb),
          n,
          { uCs: { value: cs }, uR0: { value: r0 }, uR1: { value: r1 }, uNb: { value: nb }, uDens: { value: dens } },
          `const float uWid=${wid};const float uSg=${i ? 0 : sg[1]}.,uDc=${(d - cs * 7.1).toFixed(2)};` + LAMINA,
        ).userData,
        { anel: a, d0: i ? d : -1, d1: i ? 1e9 : d },
      ),
    );
  anel(1, 300, 6, [6, 4], 1, 0.085, 0, 13.5, 1, '.030');
  anel(2, 250, 24, [3, 2], 3, 0.26, 12, 38, 1, '.075');
  anel(3, 230, 72, [2, 1], 3, 0.8, 35, 112, 0.95, '.20');
  // cartões: o desenho de várias lâminas em um retângulo
  {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0, -1, 0, 1, 1, 0, 1, 1, 1, 1, -1, 1, 1], 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
    const q = novo(
      g,
      170,
      { uCs: { value: 0.34 }, uR0: { value: 0 }, uR1: { value: 45 }, uNb: { value: 1 }, uDens: { value: 1 } },
      `
        float a=h2.x*3.14+position.z*1.57;
        vec2 dir=vec2(cos(a),sin(a));
        float alt=mix(.24,.42,h2.y)*vic*mix(1.,.6,faixa);
        float gj=rajada(p)*f_gve;
        vP=B+vec3(dir.x*position.x*.24,position.y*alt-.02,dir.y*position.x*.24)+vec3(.9,0.,.4)*position.y*gj*alt*.6;
        vN=normalize(vec3(-dir.y,.9,dir.x));
        vT=vec3(0.,1.,0.);
        vTom=mix(vec3(.095,.180,.030),vec3(.150,.215,.045),n1);
        vD=vec4(position.y,sombra(B+vec3(0.,.2,0.)),position.x*.5+.5+floor(h3.x*9.)*7.,-1.);
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
      `,
    );
    q.userData.anel = 4;
  }
  // conchas: a mesma superfície empilhada, cada camada guarda só os fios que ainda não acabaram
  {
    const g = new THREE.InstancedBufferGeometry(),
      n = 90,
      p = [],
      id = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) p.push(i / n - 0.5, 0, j / n - 0.5);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i;
        id.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
      }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(id);
    g.instanceCount = 26;
    const m = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: uni({ uCentro: { value: new THREE.Vector2() }, uGr: op.uGr }),
      vertexShader: '',
      fragmentShader: '',
    });
    const q = new THREE.Mesh(g, m);
    q.frustumCulled = false;
    q.layers.set(1);
    q.userData = { conchas: 1, anel: 5 };
    cena.add(q);
    mats.push(q);
  }
  // flores e pedrinhas
  {
    const g = lam(1, 1),
      p = [],
      id = [];
    const pet = 6;
    p.push(0, 0, 0, 0.012, 0, 0, 0, 1, 0);
    id.push(0, 1, 2);
    for (let i = 0; i < pet; i++) {
      const a = (i / pet) * 6.283,
        b = ((i + 1) / pet) * 6.283,
        o = p.length / 3;
      p.push(
        0,
        1,
        1,
        Math.cos(a),
        1.02,
        1 + Math.sin(a) * 0.5,
        Math.cos((a + b) / 2) * 1.25,
        1.06,
        1 + Math.sin((a + b) / 2) * 0.625,
        Math.cos(b),
        1.02,
        1 + Math.sin(b) * 0.5,
      );
      id.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(id);
    novo(
      g,
      170,
      { uCs: { value: 0.3 }, uR0: { value: 0 }, uR1: { value: 30 }, uNb: { value: 1 }, uDens: { value: 1 } },
      `
        vec2 gr=floor(p/3.4);
        vec2 hg=hc(gr);
        float man=f_gec>.5?smoothstep(.62,.75,textureLod(uR,p*.031+.11,0.).r+.12*hg.x):.10;
        if(man*.75<h3.y||f_gcm<.5){some();return;}
        float alt=mix(.24,.46,h2.x)*mix(1.,.7,faixa);
        vec3 q=position;
        float gj=rajada(p)*f_gve*f_ven;
        vec3 ap=vec3(.9,0.,.4)*(gj*.5+.05*sin(uT*3.+h.x*9.))*alt;
        if(q.z<.5){ vP=B+vec3(q.x,q.y*alt,0.)+ap*q.y*q.y; vTom=vec3(.09,.17,.03); vD=vec4(q.y*.8,1.,0.,0.); }
        else {
          float a=h.y*6.283;
          vec2 k=vec2(q.x,(q.z-1.)*2.)*.030*(.8+.5*h2.y);
          vP=B+vec3(0.,alt,0.)+ap+vec3(k.x*cos(a)-k.y*sin(a),(q.y-1.)*.3,k.x*sin(a)+k.y*cos(a));
          vec3 cr=hg.y<.36?vec3(.78,.16,.24):hg.y<.68?vec3(.90,.62,.10):vec3(.80,.78,.72);
          vTom=length(k)<.004?vec3(.75,.50,.06):cr*.72;
          vD=vec4(.9,1.,0.,0.);
        }
        vD.y=sombra(B+vec3(0.,alt,0.));
        vN=vec3(0.,1.,.2);
        vT=vec3(0.,1.,0.);
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
      `,
    ).userData.anel = 6;
  }
  {
    const g = new THREE.InstancedBufferGeometry(),
      s = new THREE.IcosahedronGeometry(1, 0);
    g.setAttribute('position', s.attributes.position);
    novo(
      g,
      150,
      { uCs: { value: 0.3 }, uR0: { value: 0 }, uR1: { value: 26 }, uNb: { value: 1 }, uDens: { value: 1 } },
      `
        if(h3.y>.13+.30*faixa*smoothstep(8.8,8.1,D)){some();return;}
        float e=.012+.045*h2.x*h2.x*h2.x+.01*h2.y;
        vec3 q=position;
        q*=vec3(1.+.4*h.x,.62,1.+.4*h.y)*e;
        float a=h2.y*6.283;
        q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;
        vP=B+q+vec3(0.,e*.2,0.);
        vN=normalize(position);
        vT=vec3(0.,1.,0.);
        vTom=mix(vec3(.30,.25,.19),vec3(.42,.38,.32),h3.x*2.);
        vD=vec4(.62+.3*step(0.,position.y),sombra(B+vec3(0.,.1,0.)),0.,0.);
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
      `,
    ).userData.anel = 7;
  }
  const FC = `
    precision highp float;
    precision highp sampler2D;
    ${GLSL}${HASH}uniform float uMolh;
    FLAGS in vec3 vP;
    in float vL;
    in float vS;
    in vec3 vNo;
    out vec4 o;
    void main(){
      float D=abs(via(vP.xz).x);
      vec2 g=vP.xz/.021;
      vec2 c=floor(g);
      vec2 h=hc(c);
      vec2 q=fract(g)-.5-(h-.5)*.6;
      float n1=texture(uR,vP.xz*.013).b,n2=texture(uR,vP.xz*.055).r;
      float alt=(.35+.65*h.x)*mix(.55,1.,smoothstep(.2,.6,n2));
      if(vL>.5/26.){ if(vL>alt) discard; if(length(q)>.50*(1.-vL/alt)+.10) discard; }
      vec3 t=mix(vec3(.10,.19,.035),vec3(.17,.23,.05),n1)*mix(.25,1.25,vL)*(.8+.4*h.y);
      float nl=max(dot(normalize(vNo),uSun),0.);
      vec3 L=t*(uSunC*vS*nl*.318*mix(.35,1.,vL)+uCeuC*.318*mix(.3,1.,vL));
      o=vec4(L,1.);
    }
  `;
  let MAX = null,
    mw = 0,
    mh = 0;
  const FR = new THREE.Frustum(),
    PM = new THREE.Matrix4(),
    ES = new THREE.Sphere(),
    DIR = new THREE.Vector3();
  // blocos de 10 por 10 plantas: entra só o que tem mato, está no anel e cabe na tela
  const blocos = (at, tam, r0, r1, cam, d0 = -1, d1 = 1e9) => {
    let n = 0;
    const A = at.array,
      px = cam.position.x,
      pz = cam.position.z,
      i0 = Math.floor((px - r1) / tam),
      i1 = Math.floor((px + r1) / tam),
      j0 = Math.floor((pz - r1) / tam),
      j1 = Math.floor((pz + r1) / tam),
      md = tam * 0.71;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5) * tam,
          z = (j + 0.5) * tam,
          d = Math.hypot(x - px, z - pz);
        if (d > r1 + md || d < r0 * 0.75 - md || d < d0 || d >= d1 || n >= 1400) continue;
        if (MAX) {
          const a = Math.max(0, Math.floor(((i * tam + 330) / 850) * mw)),
            b = Math.min(mw - 1, Math.floor((((i + 1) * tam + 330) / 850) * mw)),
            c = Math.max(0, Math.floor(((j * tam + 860) / 1160) * mh)),
            e = Math.min(mh - 1, Math.floor((((j + 1) * tam + 860) / 1160) * mh));
          let tem = 0;
          for (let q = c; q <= e && !tem; q++)
            for (let k = a; k <= b; k++)
              if (MAX[q * mw + k]) {
                tem = 1;
                break;
              }
          if (!tem) continue;
        }
        const y = op.altura(x, z);
        ES.center.set(x, y + 0.3, z);
        ES.radius = md + 1 + tam * 0.35;
        if (!FR.intersectsSphere(ES)) continue;
        A[n * 2] = i;
        A[n * 2 + 1] = j;
        n++;
      }
    at.clearUpdateRanges();
    at.addUpdateRange(0, n * 2);
    at.needsUpdate = true;
    return n;
  };
  return {
    // mapa grosso do mato, com folga de uma célula
    mascara(d, W, H) {
      const f = 4;
      mw = Math.floor(W / f);
      mh = Math.floor(H / f);
      const b = new Uint8Array(mw * mh);
      for (let y = 0; y < mh * f; y++)
        for (let x = 0; x < mw * f; x++) if (d[(y * W + x) * 4] > 60) b[Math.floor(y / f) * mw + Math.floor(x / f)] = 1;
      MAX = new Uint8Array(mw * mh);
      for (let y = 0; y < mh; y++)
        for (let x = 0; x < mw; x++)
          if (b[y * mw + x])
            for (let j = -1; j <= 1; j++)
              for (let i = -1; i <= 1; i++) {
                const X = x + i,
                  Y = y + j;
                if (X >= 0 && Y >= 0 && X < mw && Y < mh) MAX[Y * mw + X] = 1;
              }
    },
    prepara() {
      for (const q of mats) {
        const m = q.material;
        for (const k in F) m.uniforms['f_' + k] = F[k];
        if (q.userData.conchas) {
          m.vertexShader = `
            ${fl()}${GLSL}${SOMBRA}${MATO} out vec3 vP,vNo;
            out float vL,vS;
            uniform vec2 uCentro;
            void main(){
              float k=float(gl_InstanceID)/26.;
              vec2 p=position.xz*17.+floor(uCentro/.19)*.19;
              float h=mapa(p).x;
              vec2 e=vec2(.4,0.);
              vNo=normalize(vec3(mapa(p-e.xy).x-mapa(p+e.xy).x,.8,mapa(p-e.yx).x-mapa(p+e.yx).x));
              vP=vec3(p.x,h+.012,p.y)+vNo*k*.085;
              vL=k;
              vS=sombra(vP+vec3(0.,.1,0.));
              float r=length(p-uCam.xz);
              if(mato(p)<.5||r>8.4) vP.y-=2.;
              gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
            }
          `;
          m.fragmentShader = FC.replace('FLAGS', fl());
        } else {
          m.vertexShader = VS(q.userData.vs);
          m.fragmentShader =
            q.userData.anel === 4
              ? FS.replace(
                  'float t=vD.x;',
                  `
                    float t=vD.x;
                    {
                      float x=fract(vD.z)*6.;
                      float i=floor(x);
                      float hh=h11(i+floor(vD.z)*3.);
                      float xx=fract(x)-.5-(hh-.5)*.5-(t*t)*(hh-.5)*1.3;
                      if(abs(xx)>.34*(1.-t/(.55+.45*hh))) discard;
                    }
                  `,
                ).replace('L+=vD.z*c', 'L+=0.*c')
              : FS;
        }
        m.needsUpdate = true;
      }
    },
    anda(cam) {
      FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      const d = DIR;
      cam.getWorldDirection(d);
      const l = Math.hypot(d.x, d.z) || 1,
        g = op.uGr.value;
      for (const q of mats) {
        const a = q.userData.anel,
          u = q.material.uniforms;
        const lig = !!F.gvo.value && g > 0;
        const cc = !!u.uCs;
        if (cc) {
          q.userData.r1 ??= u.uR1.value;
          q.userData.r0 ??= u.uR0.value;
          const e = [1, 0.88, 0.66][U.uQual?.value | 0];
          u.uR1.value = q.userData.r1 * e;
          u.uR0.value = q.userData.r0 * e;
        }
        q.visible =
          a === 4
            ? lig && g === 1
            : a === 5
              ? lig && g === 2
              : a === 7
                ? !!F.gcm.value && g > 0
                : a === 6
                  ? lig && g > 2.5
                  : lig && g > 2.5 && (a !== 1 || g !== 3) && (F.glo.value || a === 1);
        if (a === 2 && g === 3) u.uR0.value = 0;
        const R = 6;
        if (cc) {
          if (q.visible)
            ((q.geometry.instanceCount =
              blocos(q.geometry.attributes.aT, u.uCs.value * 10, u.uR0.value, u.uR1.value, cam, q.userData.d0, q.userData.d1) *
              100),
              (q.visible = q.geometry.instanceCount > 0));
        } else u.uCentro.value.set(cam.position.x + (d.x / l) * R, cam.position.z + (d.z / l) * R);
      }
    },
  };
}
