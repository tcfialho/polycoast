export const BAIA = 'float baia(vec2 q){ return smoothstep(84.,60.,length((q-vec2(134.,-166.))*vec2(.80,1.0))); }';
// ondas da praia: altura, fase, força e distância da margem. uMar vai de calmo (0) a praia de ondas grandes (1)
export const SURF = /* glsl */ `
  ${BAIA} uniform float uMar;
  float abrigo(vec2 q){
    vec2 a=vec2(120.6,-212.),d=vec2(.985,-.17);
    vec2 p=q-a;
    float t=clamp(dot(p,d),-6.,34.);
    return mix(1.,mix(.17,1.,smoothstep(10.,46.,length(p-d*t))),uMar);
  }
  float faseMar(vec2 q,float d){ return d/mix(9.5,21.,uMar)+uT/mix(6.8,8.6,uMar)+mix(1.1,.75,uMar)*textureLod(uR,q*.0055,0.).b; }
  vec4 surf(vec2 q){
    vec2 m=mapa(q);
    float d=-m.y;
    float B=baia(q);
    if(d>64.||B<.01) return vec4(0.,0.,0.,d);
    float ph=faseMar(q,d);
    float f=fract(ph),k=floor(ph);
    float env=smoothstep(mix(30.,62.,uMar),mix(13.,32.,uMar),d)*smoothstep(-3.,mix(5.,11.,uMar),d)*B*abrigo(q);
    float ing=smoothstep(42.,24.,d);
    float w=f<.5?pow(f*2.,mix(2.2,mix(2.,5.,ing),uMar)):pow((1.-f)*2.,1.4);
    float a=mix(.30+.26*textureLod(uR,q*.011+k*.37,0.).b,(1.25+1.9*textureLod(uR,q*.0065+k*.37,0.).b)*mix(.55,1.,smoothstep(10.,26.,d)),uMar);
    return vec4(w*a*env+.08*sin(ph*6.283-1.)*smoothstep(12.,0.,d)*B,f,env,d);
  }
  // a crista avança mais que a base e se debruça
  vec2 joga(vec2 q,vec4 s){
    vec2 e=vec2(2.,0.);
    vec2 g=vec2(mapa(q+e.xy).y-mapa(q-e.xy).y,mapa(q+e.yx).y-mapa(q-e.yx).y);
    g/=max(length(g),1e-3);
    float c=smoothstep(.55,1.,s.y<.5?pow(s.y*2.,3.):pow((1.-s.y)*2.,2.));
    return g*uMar*c*s.x*.62*smoothstep(44.,26.,s.w);
  }
`;
