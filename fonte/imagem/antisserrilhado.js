import { passe, POS } from '../nucleo/passe.js';

export const CAR = `
  uniform vec4 uCp[3];
  uniform vec3 uCd[3];
  vec3 antes(vec3 P){
    for(int i=0;i<3;i++){ vec3 d=P-uCp[i].xyz; if(uCp[i].w>.5&&length(d.xz)<2.9&&d.y>.05&&d.y<1.4) return P-uCd[i]; }
    return P;
  }
`;
export const mTAA = passe(`
  ${POS}${CAR} uniform sampler2D tC,tH;
  uniform mat4 ant,cur;
  uniform vec2 px,pi,jit;
  uniform float ok;
  vec3 Y(vec3 c){
    c=c/(1.+max(c.r,max(c.g,c.b)));
    return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));
  }
  vec3 iY(vec3 c){vec3 r=vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);return r/max(1.-max(r.r,max(r.g,r.b)),1e-3);}
  vec3 cr(vec2 u){
    vec2 s=1./px,p=u*s,c=floor(p-.5)+.5,f=p-c;
    vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2;
    vec2 a=(c-1.)*px,b=(c+2.)*px,m=(c+w2/w12)*px;
    vec4 r=vec4(texture(tH,vec2(m.x,a.y)).rgb,1.)*w12.x*w0.y+vec4(texture(tH,vec2(a.x,m.y)).rgb,1.)*w0.x*w12.y+vec4(texture(tH,m).rgb,1.)*w12.x*w12.y+vec4(texture(tH,vec2(b.x,m.y)).rgb,1.)*w3.x*w12.y+vec4(texture(tH,vec2(m.x,b.y)).rgb,1.)*w12.x*w3.y;
    return max(r.rgb/r.a,0.);
  }
  void main(){
    if(f_taa<.5||ok<.5){o=vec4(textureLod(tC,v+jit*pi,0.).rgb,1.);return;}
    vec2 p=(v+jit*pi)/pi,qc=floor(p)+.5;
    vec2 dd=(qc-p);
    float zm=1.;
    vec2 bq=qc*pi;
    vec3 m1=vec3(0.),m2=vec3(0.),mn=vec3(9.),mx=vec3(-9.),c=vec3(0.);
    float wc=0.,rea=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 g=vec2(x,y),q=(qc+g)*pi;
      vec4 k4=textureLod(tC,q,0.);
      if(any(isnan(k4))||any(isinf(k4))) k4=vec4(0.,0.,0.,1.);
      vec3 k=Y(k4.rgb);
      vec2 e=dd+g;
      float w=exp(-2.6*dot(e,e));
      c+=k*w;
      wc+=w;
      rea+=(1.-k4.a)*w;
      m1+=k;
      m2+=k*k;
      mn=min(mn,k);
      mx=max(mx,k);
      float z=textureLod(uD0,q,0.).r;
      if(z<zm){zm=z;bq=q;}
    }
    c/=wc;
    rea=sat(rea/wc*1.3);
    m1/=9.;
    vec3 sg=sqrt(max(m2/9.-m1*m1,0.));
    vec3 P=pos(bq);
    vec4 h=ant*vec4(antes(P),1.),a0=cur*vec4(P,1.);
    vec2 mv=h.xy/h.w*.5-a0.xy/a0.w*.5;
    vec2 u=v+mv;
    if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))){o=vec4(iY(c),1.);return;}
    float vl=length(mv/px),pr=sat(vl*.25);
    vec3 hi=Y(cr(u));
    if(any(isnan(hi))) hi=c;
    float gm=mix(2.4,1.25,pr);
    vec3 a=max(mn-(1.-pr)*sg*.8,m1-gm*sg),b=min(mx+(1.-pr)*sg*.8,m1+gm*sg);
    vec3 ce=(a+b)*.5,ex=(b-a)*.5+1e-4,df=hi-ce;
    vec3 r=abs(df/ex);
    float k=max(r.x,max(r.y,r.z));
    if(k>1.)hi=ce+df/k;
    float cf=exp(-2.*dot(dd,dd));
    o=vec4(iY(mix(hi,c,mix(mix(.055*mix(.5,1.35,cf),.15,sat(vl*.08)),.82,rea))),1.);
  }
`);
