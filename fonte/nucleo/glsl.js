import { O, T } from './mapa.js';

export const GLSL = /* glsl */ `
  uniform float uT,uNoite,uFrame;
  uniform vec3 uSun,uSunC,uCeuC,uCam;
  uniform sampler2D uM,uR,uP,uLin,uLI;
  uniform vec3 uTb[4],uPo[40];
  uniform float uLamp;
#define sat(x) clamp(x,0.,1.)
  vec2 uvm(vec2 p){return (p-vec2(${O[0]}.,${O[1]}.))/vec2(${T[0]}.,${T[1]}.);}
  vec2 mapa(vec2 p){
    vec2 u=uvm(p);
    vec2 m=textureLod(uM,clamp(u,.001,.999),0.).rg;
    vec2 q=max(abs(u-.5)-.5,0.);
    return mix(m,vec2(-14.,-170.),step(1e-5,q.x+q.y));
  }
  // os dois postes mais próximos de cada ponto do mapa
  ivec2 doisP(vec2 p){ return ivec2(textureLod(uLI,clamp(uvm(p),.001,.999),0.).rg*255.+.5); }
  vec2 via(vec2 p){ vec3 t=textureLod(uP,uvm(p),0.).rgb*255.; return vec2((t.b-128.)/4.,0.); }
  vec3 eixo(float s){ return textureLod(uLin,vec2((s*.5+.5)/float(textureSize(uLin,0).x),.5),0.).xyz; }
  vec3 lugar(float s,float d,float h){ vec3 a=eixo(s),t=normalize(eixo(s+2.)-eixo(s-2.)); return a+vec3(-t.z*d,h,t.x*d); }
  float ign(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(uFrame,64.),vec2(.06711056,.00583715))));}
  float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
  vec3 h31(float p){vec3 q=fract(vec3(p)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
`;
export const SOMBRA = /* glsl */ `
  uniform highp sampler2DShadow uSM;
  uniform mat4 uSMx;
  float sombra(vec3 P){
    vec4 c=uSMx*vec4(P,1.);
    c.xyz/=c.w;
    if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.) return 1.;
    return texture(uSM,vec3(c.xy,c.z-.0006));
  }
`;
