// Curva AgX.
export const TOM = /* glsl */ `
  vec3 agx(vec3 c){
    c=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859)*c;
    c=sat((log2(max(c,1e-9))+12.47393)/16.5);
    vec3 x2=c*c,x4=x2*x2;
    c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
    float l=dot(c,vec3(.2126,.7152,.0722));
    c=max(vec3(0.),l+1.18*(pow(max(c,0.),vec3(1.22))-l));
    c=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405)*c;
    return pow(max(c,0.),vec3(2.2));
  }
`;
// Exposição, contraste local, vinheta, curva, gradação de cor e grão.
export const COR_FINAL = /* glsl */ `
  float ex=mix(efix,texture(tE,vec2(.5)).r,f_exa)*mix(1.,.72,uChuva*(1.-uNoite));
  c*=ex;
  if(f_exl>.5){
    float l=lc3.r*ex;
    c*=clamp(pow(.22/max(l,1e-3),.22),.60,2.1);
    float lm=lc3.g*ex;
    float lc=dot(c,vec3(.2126,.7152,.0722));
    float rz=log2((lc+.02)/(lm*clamp(pow(.22/max(l,1e-3),.22),.60,2.1)+.02));
    c*=exp2(clamp(rz,-1.3,1.3)*.30);
  }
  c*=uCorte;
  c*=1.-f_vin*smoothstep(.10,.80,r2*1.4)*.42;
  c=f_ton>.5?agx(c*1.30):sat(c*.95);
  vec3 s=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
  if(f_gra>.5){
    float l=dot(s,vec3(.2126,.7152,.0722));
    s+=mix(vec3(-.012,.004,.018),vec3(.018,.004,-.016),smoothstep(.15,.8,l))*(1.-abs(l*2.-1.)*.5);
    s=l+(s-l)*1.17;
    s=mix(s,s*s*(3.-2.*s),mix(.44,.70,uNoite*(1.-.3*uChuva)));
    s=max(s-mix(.008,.014,uNoite*(1.-uChuva)),0.)*1.02;
  }
  if(f_gro>.5){
    float l=dot(s,vec3(.33));
    vec3 g=h31(dot(floor(gl_FragCoord.xy),vec2(1.,811.))+floor(uT*18.)*17.7)-.5;
    float a=mix(.030,.012,sqrt(sat(l)))*(1.+uNoite*.5);
    s+=(g*.45+g.x*.55)*a;
  }
`;
