// Água na viseira: gotas paradas e filetes que o vento leva do centro para fora, limpando o caminho.
export const VISEIRA = /* glsl */ `
  uniform float uVis,uFz;
  vec3 visor(vec2 uv){
    vec2 A=vec2(px.y/px.x,1.),p=(uv-vec2(.5,.40))*A;
    float r=length(p)+1e-4,an=atan(p.y,p.x);
    vec2 dR=p/r,dT=vec2(-dR.y,dR.x);
    vec2 g=vec2(0.);
    float z=0.,limpo=0.;
    for(int k=0;k<3;k++){
      float K=float(k),N=k==0?17.:k==1?29.:43.;
      float ca=(an/6.2831853+.5)*N,id=floor(ca);
      vec3 h=h31(id*3.7+K*51.);
      float lr=log(r+.10),an_=uFz*(.22+.62*h.x*h.x);
      float u=lr*1.5-an_-.17*sin(an_*4.+h.z*6.)+h.y*9.;
      float cy=floor(u),fu=u-cy;
      vec3 q=h31(id*1.3+cy*13.1+K*7.);
      if(q.x<.42) continue;
      float w=(.0042+.0075*q.z*q.z)*(1.-.18*K)*(.55+r*1.1);
      float x=(ca-id-.5-(q.y-.5)*.5+.09*sin(lr*8.+h.z*6.+q.y*9.)+.045*sin(lr*21.+q.y*6.))*6.2831853/N*r;
      float dl=(fu-.84)*(r+.10)/1.5;
      float hd=length(vec2(x,dl*(dl>0.?1.:.45)))/w;
      float ct=smoothstep(.07,.20,r);
      float mh=smoothstep(1.5,.75,hd)*ct;
      float qb=textureLod(uR,vec2(lr*.6+q.y,id*.13+K*.3),0.).r;
      float tl=smoothstep(.05,.75,fu)*step(fu,.86)*ct;
      float mt=smoothstep(.62,.25,abs(x)/w)*tl*smoothstep(.38,.55,qb)*.75;
      g+=(dT*x+dR*dl*.6)/w*mh+dT*x/w*1.4*mt*(1.-mh);
      z=max(z,max(mh,mt*.7));
      limpo=max(limpo,smoothstep(2.6,1.2,abs(x)/w)*tl);
    }
    for(int k=0;k<2;k++){
      float e=k==0?21.:41.;
      vec2 q=uv*A*e+float(k)*7.3,c=floor(q),f=q-c-.5;
      vec3 h=h31(dot(c,vec2(7.13,157.7))+float(k)*31.);
      float vi=fract(uT*(.09+.13*h.x)+h.y);
      f-=(h.yz-.5)*.55;
      float R=(.09+.23*h.z*h.z)*smoothstep(0.,.05,vi)*smoothstep(1.,.75,vi)*step(k==0?.50:.36,h.x);
      if(R<.01) continue;
      float d=length(f*vec2(1.,.88))/R,m_=smoothstep(1.,.72,d)*(1.-limpo)*(1.-z);
      g+=f/R*m_;
      z=max(z,m_*.9);
    }
    return vec3(g,z);
  }
`;
