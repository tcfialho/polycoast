import { passe } from '../nucleo/passe.js';

export const mDes = passe(
  `
    uniform sampler2D tC;
    uniform vec2 px;
    uniform float lim;
    void main(){
      vec3 s=vec3(0.);
      float w=0.;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec3 c=min(textureLod(tC,v+vec2(x,y)*px*1.2,0.).rgb,vec3(120.));
        float k=(2.-abs(float(x)))*(2.-abs(float(y)));
        if(lim>0.) k/=1.+max(c.r,max(c.g,c.b))*.6;
        s+=c*k;
        w+=k;
      }
      o=vec4(s/w,1.);
    }
  `,
);
export const mSob = passe(
  `
    uniform sampler2D tC,tB;
    uniform vec2 px;
    void main(){
      vec2 a=px*.7071,b=vec2(a.x,-a.y);
      vec3 s=textureLod(tB,v+a,0.).rgb+textureLod(tB,v-a,0.).rgb+textureLod(tB,v+b,0.).rgb+textureLod(tB,v-b,0.).rgb;
      o=vec4(texture(tC,v).rgb+s*.23,1.);
    }
  `,
);
export const mExp = passe(
  `
    uniform sampler2D tC,tE;
    uniform float ok,dt,mi,ma;
    void main(){
      float s=0.,w=0.;
      for(int y=0;y<9;y++)for(int x=0;x<16;x++){
        vec2 q=(vec2(x,y)+.5)/vec2(16.,9.);
        float k=exp(-3.*dot(q-.5,q-.5));
        s+=k*log(clamp(dot(textureLod(tC,q,0.).rgb,vec3(.2126,.7152,.0722)),1e-4,2.6));
        w+=k;
      }
      float e=clamp(.33/exp(s/w),mi,ma);
      float a=texture(tE,vec2(.5)).r;
      o=vec4(ok>.5?mix(a,e,1.-exp(-dt*1.2)):e);
    }
  `,
);
export const mLoc = passe(
  `
    uniform sampler2D tC,tL,tM;
    uniform vec2 px;
    uniform vec3 sp;
    void main(){
      float l=0.,lm=0.,vi=0.;
      if(f_exl>.5){
        vec3 tl=vec3(0.);
        vec2 tt=1./vec2(textureSize(tL,0));
        for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) tl+=textureLod(tL,v+vec2(x,y)*tt*1.2,0.).rgb*(2.-abs(float(x)))*(2.-abs(float(y)))/16.;
        l=dot(min(tl,vec3(2.5)),vec3(.2126,.7152,.0722));
        vec2 tm=1./vec2(textureSize(tM,0));
        for(int i=0;i<8;i++){
          float g=float(i)*.785;
          lm+=dot(min(textureLod(tM,v+vec2(cos(g),sin(g))*tm*(i%2==0?2.4:1.1),0.).rgb,vec3(6.)),vec3(.2126,.7152,.0722));
        }
        lm/=8.;
      }
      if(f_fla>.5&&sp.z>.01){
        vec2 as=vec2(px.y/px.x,1.);
        for(int i=0;i<9;i++){
          vec2 u=sp.xy+vec2(cos(float(i)*.7),sin(float(i)*.7))*.012/as;
          vi+=step(18.,dot(textureLod(tC,clamp(u,.001,.999),0.).rgb,vec3(.33)));
        }
        vi/=9.;
      }
      o=vec4(l,lm,vi,1.);
    }
  `,
);
