import { passe, POS } from '../nucleo/passe.js';
import { CAPACETE, CAPACETE_COR } from './capacete.js';
import { VISEIRA } from './viseira.js';
import { TOM, COR_FINAL } from './cor.js';

export const mFim = passe(`
  ${POS} uniform sampler2D tC,tB,tE,tL,tLc;
  uniform float tarja,uCorte,uCalor,coberta;
  uniform vec2 px;
  uniform float efix,uChuva,uMolh,uNit;
  uniform vec3 sp;
  vec3 gota(vec2 uv,float e){
    vec2 a=vec2(px.y/px.x,1.);
    vec2 q=uv*a*e;
    float cx=floor(q.x);
    float r0=h11(cx*3.7+e);
    q.y+=uT*.06*r0*step(.55,r0)+r0*7.;
    vec2 c=floor(q);
    float r=h11(dot(c,vec2(13.1,71.7))+e);
    vec2 f=fract(q)-.5;
    vec2 of=(vec2(h11(r*77.),h11(r*31.))-.5)*.55;
    float vida=fract(uT*.09*(.5+r)+r*7.);
    f-=of;
    f.y*=mix(1.,.72,r);
    float an=atan(f.y,f.x);
    float R=(.045+.105*r*r)*(1.+.07*sin(an*2.+r*40.)+.05*sin(an*3.+r*90.))*smoothstep(1.,.75,vida)*smoothstep(0.,.03,vida)*step(.70,h11(r*19.))+1e-4;
    float d=length(f);
    return vec3(f/max(R,.01)*smoothstep(R,R*.75,d),smoothstep(R,R*.8,d));
  }
  ${CAPACETE}${VISEIRA}${TOM} vec3 le(vec2 q){ return textureLod(tC,q,0.).rgb; }
  void main(){
    vec2 v0=v;
    vec2 k=v-.5;
    float r2=dot(k,k);
    vec2 v=v0;
    float ga=0.,dc=-1.;
    vec2 pc=vec2(0.),nc=vec2(0.);
    if(uCap>.5){
      pc=(k*2.)*vec2(asp_(),1.)+uBal;
      dc=abertura(pc);
      if(dc>-.5){
        vec2 e=vec2(.006,0.);
        nc=normalize(vec2(abertura(pc+e)-abertura(pc-e),abertura(pc+e.yx)-abertura(pc-e.yx))+1e-6);
        float t=smoothstep(-.42,.02,dc);
        v-=nc/vec2(asp_(),1.)*t*t*.016;
      }
    }
    vec2 v1=v;
    if(f_cal>.5&&uCalor>.01){
      vec3 q=pos(v)-cameraPosition;
      float l=length(q);
      float D=via(q.xz+cameraPosition.xz).x;
      if(l>22.&&l<400.){
        float hr=mapa(q.xz+cameraPosition.xz).x;
        float h=q.y+cameraPosition.y-hr;
        float a=smoothstep(22.,70.,l)*exp(-max(h,0.)*1.1)*step(abs(D),9.);
        float nz=texture(uR,vec2(v.x*3.,v.y*13.-uT*.55)).r-.5,n2=texture(uR,vec2(v.x*7.,v.y*24.-uT*.9)).g-.5;
        v+=vec2(nz*.0042,(nz+n2)*.0022)*a*uCalor;
      }
    }
    if(f_glt>.5&&uChuva>.05){
      vec3 g;
      float fk=.125;
      if(uVis>.01){ g=visor(v0); fk=.060; }
      else { vec3 g1=gota(v0,4.6),g2=gota(v0+.37,11.); g=g1.z>g2.z?g1:g2; }
      ga=g.z*uChuva;
      v=clamp(v1-g.xy*vec2(px.x/px.y,1.)*fk*uChuva,.002,.998);
    }
    vec3 c=le(v);
    if(f_abe>.5){ vec2 a=k*r2*.0042; c.r=le(v+a).r; c.b=le(v-a).b; }
    if(f_nit>.5){
      vec3 n=le(v+vec2(0.,px.y)),s=le(v-vec2(0.,px.y)),e=le(v+vec2(px.x,0.)),w=le(v-vec2(px.x,0.));
      vec3 mn=min(c,min(min(n,s),min(e,w))),mx=max(c,max(max(n,s),max(e,w)));
      vec3 a=sqrt(sat(min(mn,2.*c-mx+mn)/max(mx,1e-4)));
      vec3 q=-a*uNit;
      c=max((c+q*(n+s+e+w))/(1.+4.*q),0.);
      c=min(c,mx*1.4);
    }
    vec3 lc3=textureLod(tLc,v,0.).rgb;
    if(ga>.01){ c=mix(c,textureLod(tL,v,0.).rgb*.35+c*.65,ga*.5); c*=1.+.45*ga*smoothstep(-.4,.5,(v0-v).y*9.); }
    c=mix(c,texture(tB,v).rgb/6.,f_hal*mix(.085,.13,max(uChuva,uNoite*.6)));
    if(f_suj>.5){
      vec2 a=vec2(px.y/px.x,1.),ur=v0*a*vec2(.5,3.)*mat2(.8,.6,-.6,.8),ux=dFdx(ur),uy=dFdy(ur);
      vec3 lz=max(texture(tB,v0).rgb/6.*.6+textureLod(tL,v0,0.).rgb*.4-.9,0.);
      if(lz.r+lz.g+lz.b>0.){
        float dj=0.;
        for(int i=0;i<3;i++){
          float e=i==0?3.2:i==1?7.:15.;
          vec2 q=v0*a*e+float(i)*3.7;
          vec2 g=floor(q);
          float r_=h11(dot(g,vec2(5.3,31.7))+float(i));
          vec2 of=(vec2(h11(r_*51.),h11(r_*87.))-.5)*.6;
          float R=.12+.30*r_;
          float d=length(fract(q)-.5-of)/R;
          dj+=step(.45,h11(r_*13.))*smoothstep(1.,.72,d)*(.35+.65*smoothstep(.55,.98,d))*(i==0?.45:.7);
        }
        float ris=smoothstep(.62,.8,textureGrad(uR,ur,ux,uy).r)*.35;
        c+=lz*(dj+ris)*.11;
      }
    }
    if(f_fla>.5&&sp.z>.01){
      vec2 s=sp.xy-.5;
      vec2 as=vec2(px.y/px.x,1.);
      float vi=lc3.b*sp.z*(1.-uChuva);
      if(vi>0.){
        vec3 fl=vec3(0.);
        for(int i=0;i<6;i++){
          float t=float(i);
          float m=-.45-.38*t+.9*step(4.5,t);
          vec2 g=s*m;
          float ra=.020+.022*mod(t*1.7,3.);
          float d=length((k-g)*as)/ra;
          vec3 tt=i==0?vec3(.9,.5,.2):i==1?vec3(.3,.7,.5):i==2?vec3(.3,.5,.9):i==3?vec3(.9,.7,.3):vec3(.5,.4,.9);
          fl+=tt*(smoothstep(1.,.86,d)*.35+smoothstep(.12,.0,abs(d-.95))*.4)*.10;
        }
        vec2 q=(k-s)*as;
        float rr=length(q);
        fl*=1.1;
        c+=fl*uSunC*vi*mix(1.5,.9,smoothstep(.2,.5,uSun.y));
      }
    }
    if(f_rtl>.5&&uChuva>.02){
      vec2 a=vec2(px.y/px.x,1.);
      float l=0.;
      for(int i=0;i<3;i++){
        float e=float(i);
        vec2 q=mat2(.985,.17,-.17,.985)*(v0*a)*vec2(38.+26.*e,1.6+.7*e)+vec2(e*7.3,uT*(5.5-1.1*e)+0.);
        float cx=floor(q.x);
        q.y+=h11(cx+e*31.)*9.;
        float h_=h11(cx*1.7+floor(q.y)*13.1+e);
        float y=fract(q.y);
        l+=step(.80,h_)*smoothstep(.5,.0,abs(fract(q.x)-.5)*4.)*smoothstep(0.,.25,y)*smoothstep(.55,.3,y)*(1.-.28*e);
      }
      c+=l*textureLod(tL,v0,0.).rgb*mix(.20,.45,uNoite)*uChuva*(1.-coberta);
    }
    ${CAPACETE_COR}${COR_FINAL} s+=(ig0(gl_FragCoord.xy)-.5)/255.;
    if(tarja>0.) s=sat(s)*smoothstep(tarja-.0005,tarja+.0005,min(v0.y,1.-v0.y));
    o=vec4(sat(s),1.);
  }
`);
export const mFoto = passe('uniform sampler2D tC; void main(){ o=texture(tC,v); }');
export const mTela = passe(
  `
    uniform sampler2D tA,tB,tC;
    uniform float modo,corte,tr,tipo,tarja,asp;
    void main(){
      vec3 a=texture(tA,v).rgb,b=texture(tB,v).rgb;
      vec3 c=b;
      if(modo>1.5) c=sat(abs(b-a)*4.);
      else if(modo>.5) c=v.x<corte?a:b;
      if(modo>.5&&modo<1.5&&tipo>9.) c+=vec3(1.,.82,.62)*exp(-abs(v.x-corte)*260.)*.55;
      if(tr>0.){
        vec2 k=v-.5;
        float w;
        vec3 p;
        if(mod(tipo,10.)<.5){ w=tr; p=texture(tC,.5+k*(1.-.05*(1.-tr))).rgb; }
        else if(mod(tipo,10.)<1.5){ float x=v.x+(v.y-.5)*.35; w=smoothstep(-.02,.02,x-mix(1.22,-.22,tr)); p=texture(tC,v).rgb; }
        else {
          p=vec3(0.);
          for(int i=0;i<8;i++) p+=texture(tC,.5+k*(1.-(1.-tr)*.30*float(i)/8.)).rgb/8.;
          w=tr*tr;
          vec3 q=vec3(0.);
          for(int i=0;i<8;i++) q+=texture(tB,.5+k*(1.-tr*.22*float(i)/8.)).rgb/8.;
          c=mix(c,q,tr);
        }
        c=mix(c,p,sat(w));
      }
      c*=smoothstep(tarja-.0005,tarja+.0005,min(v.y,1.-v.y));
      o=vec4(c,1.);
    }
  `,
);
