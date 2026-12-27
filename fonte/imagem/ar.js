import * as THREE from 'three';
import { U } from '../nucleo/uniformes.js';
import { SOMBRA } from '../nucleo/glsl.js';
import { SOMNUV } from '../ceu/nuvens.js';
import { passe, alvo, POS } from '../nucleo/passe.js';

const CRISTA = `
  uniform sampler2D uSoA;
  float acimaDaCrista(vec3 P,float f){
    vec2 u=uvm(P.xz);
    if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))) return 1.;
    return smoothstep(-f,f*1.6,P.y-textureLod(uSoA,u,0.).r);
  }
`;
export const mCrista = passe(
  `
    void main(){
      vec2 p=v*(vec2(1.)/(uvm(vec2(1.))-uvm(vec2(0.))));
      vec2 o0=uvm(vec2(0.));
      p-=o0/(uvm(vec2(1.))-uvm(vec2(0.)));
      vec2 h=normalize(uSun.xz+1e-5);
      float tg=max(uSun.y,.004)/max(length(uSun.xz),1e-3);
      float H=-60.;
      for(int i=1;i<=72;i++){ float t=float(i)/72.; float d=14.+900.*t*t; H=max(H,mapa(p+h*d).x-d*tg); }
      o=vec4(H-9.,0.,0.,1.);
    }
  `,
);
export const rtCrista = alvo(320, 432),
  solCrista = new THREE.Vector3();
U.uSoA.value = rtCrista.texture;
export const mVol = passe(`
  ${POS}${CRISTA}${SOMBRA}${SOMNUV} uniform float uQual,uChuva;
  uniform vec3 hz;
  void main(){
    vec3 P=pos(v);
    vec3 d=P-cameraPosition;
    float L=length(d);
    d/=L;
    float M=min(L,190.);
    { float g=length(cameraPosition.xz-vec2(31.,-516.)); if(g<45.) M=min(L,70.); }
    float n=ign(gl_FragCoord.xy);
    float ct=dot(d,uSun);
    float ms=mix(.9,.42,smoothstep(.5,.05,uSun.y));
    float fa=.25*(1.-.5776)/pow(1.5776-1.52*ct,1.5)+.10;
    vec3 ac=vec3(0.);
    float tr=1.;
    float dens=mix(.0009,.0019,smoothstep(.6,.08,uSun.y))*(1.+uNoite*1.5);
    if(f_rai>.5){
      float NV=uQual>.5?14.:26.,nu=1.;
      for(int i=0;i<26;i++){
        if(float(i)>=NV) break;
        float a=(float(i)+n)/NV;
        float t=M*a*a;
        float dt=M*2.*a/NV;
        vec3 q=cameraPosition+d*t;
        float r=dens*exp(-max(q.y,0.)/16.)*(.55+.9*textureLod(uR,q.xz*.011+vec2(uT*.006,q.y*.03),0.).r);
        {
          vec2 e=(q.xz-vec2(31.,-516.))/vec2(25.,17.);
          if(dot(e,e)<7.&&q.y<27.) r+=.0042*exp(-dot(e,e)*1.2)*smoothstep(27.,17.,q.y)*(.35+1.1*textureLod(uR,q.xz*.021+vec2(uT*.010,q.y*.05),0.).b)*mix(1.,.25,smoothstep(.35,.7,uSun.y))*(1.-uNoite*.7);
        }
        float k=r*dt;
        vec3 qs=q+(vec3(fract(n*7.31+float(i)*.618),fract(n*13.7+float(i)*.382),fract(n*3.17+float(i)*.754))-.5)*.75;
        if(i%2==0) nu=nuvSom(q);
        vec3 li=uSunC*sombra(qs)*acimaDaCrista(q,3.)*mix(.55,1.,nu)*fa*1.5+uCeuC*.09*(1.-uNoite*.5);
        if(uNoite>.5&&f_cnp>.5){
          ivec2 pp=doisP(q.xz);
          for(int j=0;j<2;j++){
            vec3 e=uPo[j==0?pp.x:pp.y]-q;
            float d2=dot(e,e);
            li+=vec3(1.,.60,.28)*smoothstep(.50,.88,e.y/sqrt(d2))*34./(3.+d2)*(1.+1.9*uChuva)/(1.+pow(t/42.,2.5));
          }
        }
        ac+=tr*k*li;
        tr*=exp(-k);
      }
    }
    o=vec4(ac,tr);
  }
`);
export const mVis = passe(
  `
    ${CRISTA} uniform sampler2D uD0,tP;
    uniform vec3 sp;
    uniform float ok,dt,asp;
    void main(){
      float vis=0.,vl=0.,pt=0.;
      for(int k=0;k<24;k++){
        float t=float(k)*2.4;
        vec2 q=sp.xy+vec2(cos(t)/asp,sin(t))*.0095*sqrt(float(k)+.5);
        vis+=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.)*step(.99999,textureLod(uD0,q,0.).r)/24.;
      }
      for(int k=0;k<24;k++){
        float t=float(k)*2.4+.7;
        vec2 q=sp.xy+vec2(cos(t)/asp,sin(t))*.020*sqrt(float(k)+1.);
        vl+=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.)*step(.99999,textureLod(uD0,q,0.).r)/24.;
        float zp=textureLod(uD0,clamp(q,0.,1.),0.).r;
        pt+=step(1./((1.-zp)/.12+1./9000.),300.)/24.;
      }
      float lg=0.;
      for(int k=0;k<16;k++){
        float t=float(k)*2.4;
        vec2 q=clamp(sp.xy+vec2(cos(t)/asp,sin(t))*.0075*sqrt(float(k)+.5),0.,1.);
        float z=textureLod(uD0,q,0.).r;
        float D=1./((1.-z)/.12+1./9000.);
        lg+=step(420.,D)*step(z,.99999)/16.;
      }
      float so_=acimaDaCrista(uCam,2.5)*smoothstep(.75,.15,lg);
      vec2 n=vec2(vis,vl)*so_;
      vec3 ve=texture(tP,vec2(.5)).rgb;
      o=vec4(ok>.5?vec3(mix(ve.rg,n,1.-exp(-dt*(n.y<ve.g?5.:2.2))),mix(ve.b,pt,1.-exp(-dt*3.))):vec3(n,pt),1.);
    }
  `,
);
// luz em volta do sol, em coordenadas polares: x é o ângulo, y a distância. Nuvem, crista e vela barram a luz dali para fora
export const mPol = passe(
  `
    ${POS} uniform sampler2D tCeu,tP;
    uniform vec3 sp;
    uniform vec4 kC;
    uniform float ok,dt,asp;
    void main(){
      float S=0.,W=0.;
      float n=ign(gl_FragCoord.xy);
      for(int i=0;i<16;i++){
        float f=(float(i)+n)/16.,r=.012+v.y*1.1*f;
        for(int k=0;k<5;k++){
          float a=v.x*6.2831853+(float(k)-2.+n-.5)*.055;
          vec2 u=sp.xy+vec2(cos(a)/asp,sin(a))*r;
          vec4 p=uInvVP*vec4(u*2.-1.,1.,1.);
          vec3 d=normalize(p.xyz/p.w-cameraPosition);
          float w=(1.25-f)*smoothstep(-.004,.006,d.y);
          if(w<=0.) continue;
          float T=mix(.06,1.,smoothstep(.05,.85,textureLod(tCeu,vec2(atan(d.z,d.x)/6.2831853+kC.z,acos(clamp(d.y,.004,1.))/1.5707963),0.).a));
          if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) T*=step(.99999,textureLod(uD0,u,0.).r);
          S+=T*w;
          W+=w;
        }
      }
      vec2 r_=vec2(S,W)/80.;
      vec2 b=texture(tP,v).rg;
      o=vec4(ok>.5?mix(b,r_,1.-exp(-dt*3.5)):r_,0.,1.);
    }
  `,
);
export const mVolT = passe(
  `
    ${POS} uniform sampler2D tV,tH;
    uniform mat4 ant,cur;
    uniform float ok;
    void main(){
      vec4 c=textureLod(tV,v,0.);
      o=c;
      if(ok<.5) return;
      vec2 e=1./vec2(textureSize(tV,0));
      vec4 a=c,b=c,md=c;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) if(x!=0||y!=0){
        vec4 k=textureLod(tV,v+vec2(x,y)*e*1.5,0.);
        a=min(a,k);
        b=max(b,k);
        md+=k;
      }
      md/=9.;
      vec3 P=pos(v);
      vec4 h=ant*vec4(P,1.),n=cur*vec4(P,1.);
      vec2 u=v+h.xy/h.w*.5-n.xy/n.w*.5;
      if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))) { o=md; return; }
      vec4 f=(b-a)*.6;
      o=mix(clamp(textureLod(tH,u,0.),a-f,b+f),md,.09);
    }
  `,
);
export const visR = [0, 1].map(() => [alvo(1, 1), alvo(1, 1)]);
export const mVolA = passe(`
  ${POS}${CRISTA} uniform sampler2D tC,tV,tVis,tPol;
  uniform vec3 sp,hz;
  uniform float uChuva;
  void main(){
    vec4 q=texture(tV,v),b0=texture(tC,v);
    vec3 base=b0.rgb;
    vec3 d=pos(v)-cameraPosition;
    float L=length(d);
    d/=L;
    if(f_neb>.5&&L>1.){
      float z=min(L,5200.);
      float hy=max(cameraPosition.y,1.),dy=d.y*z;
      float o_=abs(dy)>.01?(1.-exp(-dy/420.))/(dy/420.):1.;
      float od=z*mix(.00019*mix(1.,1.8,smoothstep(.6,.1,uSun.y)),.0042,uChuva*f_nch)*exp(-hy/420.)*clamp(o_,0.,4.);
      if(L>3900.) od*=0.;
      vec3 e=exp(-od*mix(vec3(.75,1.,1.45),vec3(1.),uChuva));
      base=b0.rgb*e+hz*(1.-e);
    }
    vec3 c=base*q.a+q.rgb;
    if(f_brr>.5&&sp.z>0.&&uSun.y>.02&&uChuva<.5&&(uSun.y<.34||dot(textureLod(tVis,vec2(.5),0.).rg,vec2(1.))>.002)){
      float an=(ign(gl_FragCoord.yx+31.)-.5)*.34;
      vec2 as=vec2(1.8,1.),dd=(sp.xy-v)*as;
      dd=mat2(cos(an),sin(an),-sin(an),cos(an))*dd;
      vec2 u0=sp.xy-dd/as;
      vec2 d=dd/as/26.;
      float n=ign(gl_FragCoord.xy),s=0.,w=0.,wt=0.;
      vec2 u=u0+d*n;
      for(int i=0;i<26;i++){
        if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) { w=.10+pow((float(i)+n)/26.,3.); s+=step(.99999,textureLod(uD0,u,0.).r)*w; }
        wt+=.10+pow((float(i)+n)/26.,3.);
        u+=d;
      }
      float r=length((sp.xy-v)*vec2(1.8,1.));
      s/=wt;
      vec2 sz=vec2(textureSize(tC,0));
      float asp=sz.x/sz.y;
      vec3 vz=texture(tVis,vec2(.5)).rgb;
      float vis=vz.x,vl=vz.y;
      float nuc=smoothstep(0.,.75,vis);
      vis=max(nuc,.85*smoothstep(.0,.30,vl));
      // clarão na lente: núcleo quente que vaza sobre a silhueta, poucos feixes largos e um véu
      vec2 e=(v-sp.xy)*vec2(asp,1.);
      float rr=length(e),a=atan(e.y,e.x);
      float fe=0.;
      float lq=smoothstep(60.,110.,distance(cameraPosition.xz,vec2(31.,-516.)));
      vec3 CU[4]=vec3[4](mix(vec3(-2.62,.11,.75),vec3(-2.80,.12,.42),lq),mix(vec3(-2.02,.13,1.),vec3(-1.58,.64,1.),lq),mix(vec3(-1.12,.12,1.),vec3(-1.27,.30,0.),lq),mix(vec3(-.52,.10,.70),vec3(-.36,.12,.38),lq));
      for(int k=0;k<4;k++){
        float dk=a-CU[k].x-.03*sin(uT*.13+float(k)*2.);
        dk=abs(mod(dk+3.1416,6.2832)-3.1416)/CU[k].y;
        fe+=CU[k].z*exp(-dk*dk*mix(.55+.45*dk,k==1?dk*dk:.55+.45*dk,lq));
      }
      float cor=smoothstep(.10,.85,s);
      float arL=0.;
      for(int k=0;k<6;k++){
        float t=min(L,260.)*(float(k)+ign(gl_FragCoord.xy+float(k)*7.))/6.;
        arL+=acimaDaCrista(cameraPosition+normalize(pos(v)-cameraPosition)*t,5.)/6.;
      }
      arL=smoothstep(.25,.90,arL);
      fe*=arL;
      cor*=arL;
      vec3 qu=normalize(uSunC+1e-4)*1.7;
      float fo=max(uSunC.r,1.)*sp.z*vis*mix(1.,.30,smoothstep(.25,.6,uSun.y));
      float ab=lq*smoothstep(.34,.20,uSun.y)*(1.-smoothstep(.06,.24,vz.b)),SL=1.,Sm=1.,gz=0.,am=0.;
      if(ab>.001){
        vec2 q=texture(tPol,vec2(a/6.2831853+1.,sat(rr/1.1))).rg;
        SL=q.y>.01?q.x/q.y:0.;
        float x=0.,y=0.,mn=1.,mx=0.;
        for(int k=0;k<16;k++){
          vec2 g=textureLod(tPol,vec2((float(k)+.5)/16.,sat(rr/1.1)),0.).rg;
          x+=g.x;
          y+=g.y;
          if(g.y>.05){ float z=g.x/g.y; mn=min(mn,z); mx=max(mx,z); }
        }
        Sm=x/max(y,.01);
        am=smoothstep(.04,.26,mx-mn);
        if(q.y<.02) SL=mix(Sm,SL,q.y/.02);
        gz=smoothstep(.12,.95,(SL-mn)/max(mx-mn,.02));
        fe*=1.-ab;
      }
      c*=1.-.34*(1.-ab)*arL*(1.-sat(fe))*(1.-smoothstep(.78,.98,vl))*vis*sp.z*exp(-rr*1.7)*smoothstep(.03,.12,rr)*mix(1.,.3,smoothstep(.25,.6,uSun.y));
      c+=qu*vec3(1.,.90,.72)*fo*(.55*nuc/max(vis,.01)*exp(-rr*rr*420.)+.225*mix(.25,1.,arL)*mix(1.,.35+.65*SL,ab)*exp(-rr*9.5));
      c+=qu*fo*fe*(1.-smoothstep(.72,.96,vl))*mix(.45,1.,cor)*mix(.30,.35,lq)*exp(-rr*1.35)*smoothstep(.02,.12,rr);
      c+=qu*vec3(1.,.93,.82)*fo*arL*smoothstep(.22,.80,s)*.085*mix(1.,.25+.75*SL,ab)*exp(-rr*1.9);
      if(ab>.001){
        float fz=max(uSunC.r,1.)*sp.z,b_=smoothstep(.03,.17,rr);
        c*=1.-ab*am*sp.z*.50*(1.-gz)*exp(-rr*.55)*b_;
        c+=qu*fz*ab*(.24*am*gz+.02*SL)*exp(-rr*1.5)*b_;
      }
      c+=mix(qu,vec3(1.,.86,.92),.55)*fo*.020*exp(-rr*1.5);
    }
    o=vec4(c,b0.a);
  }
`);
