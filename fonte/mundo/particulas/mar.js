// O que a onda joga para cima: jatos na pedra, névoa e gotas da arrebentação.
// ordem = ordem de desenho entre todos os arquivos desta pasta; n = quantas; code = fórmula da posição.
export const MAR = [
  {
    ordem: 100,
    id: 'imp',
    n: 2600,
    code: `
      int j=int(mod(i,6.));
      vec4 J=uJ[j];
      float per=6.8;
      float ct=(uT+J.w*per)/per;
      float k=floor(ct);
      float t=(fract(ct))*per;
      vec3 q=h31(i+k*17.);
      float an=q.x*6.283;
      float forca=.65+.6*h11(k+float(j));
      vec3 v0=vec3(cos(an)*2.4*q.y-1.0,(3.6+5.6*q.z*q.z)*forca,sin(an)*2.4*q.y);
      t-=q.y*.35;
      P=J.xyz+v0*t+vec3(-.9*t*t*.3,-4.9*t*t,0.);
      tam=.014+.055*q.x*q.x*q.x;
      cor=vec3(.92,.96,1.);
      alfa=.9*step(0.,t)*step(-.1,P.y)*smoothstep(3.,1.,t);
      hg=.92;
      risco=v0+vec3(0.,-9.8*t,0.);
    `,
  },
  {
    ordem: 110,
    id: 'mar',
    n: 150,
    code: `
      int j=int(mod(i,6.));
      vec4 J=uJ[j];
      float per=6.8;
      float ct=(uT+J.w*per)/per;
      float k=floor(ct);
      float t=fract(ct)*per-r.x*.5;
      vec3 q=h31(i+k*31.);
      P=J.xyz+vec3((q.x-.5)*3.-.75*t*t*.25-t*.6,min(2.9*q.y*(1.-exp(-2.4*t)),4.)-.12*t*t*.3,(q.z-.5)*3.);
      tam=.42+.45*t;
      cor=vec3(.90,.94,.97);
      alfa=.30*smoothstep(0.,.25,t)*smoothstep(4.6,.6,t);
      fumo=1.;
      hg=.72;
    `,
  },
  {
    ordem: 120,
    id: 'got',
    n: 2200,
    code: `
      float s=398.+r.x*118.;
      float per=8.6;
      float o=uOrla[int(clamp((s-398.)/118.*47.,0.,47.))];
      float n_=floor(r.y*3.);
      vec3 A=lugar(s,o+24.,0.);
      float nz=mix(1.1,.75,uMar)*textureLod(uR,A.xz*.0055,0.).b;
      float x=fract(uT/per+nz+n_*.333+0.);
      float d0=21.*(1.-x)+4.;
      float ph=0.;
      vec3 B=lugar(s,o+d0,0.);
      float fz=faseMar(B.xz,d0);
      d0+=(floor(fz)+.5-fz)*21.;
      B=lugar(s,o+d0,0.);
      vec4 w=surf(B.xz);
      float t=fract(r.z*7.3+uT*1.1)*1.1;
      vec3 v0=vec3(-2.4+1.5*r.y,1.+3.2*r.z*r.z,(r.x-.5)*1.5);
      vec2 j=joga(B.xz,w);
      P=vec3(B.x+j.x,w.x,B.z+j.y)+v0*t+vec3(1.6*t*t,-4.9*t*t,0.);
      tam=.012+.055*r.y*r.y*r.y;
      cor=vec3(.92,.96,1.);
      alfa=.85*uMar*smoothstep(.7,1.5,w.x)*smoothstep(8.,14.,d0)*smoothstep(34.,26.,d0)*step(0.,P.y)*smoothstep(1.1,.5,t);
      hg=.9;
      risco=v0+vec3(3.2*t,-9.8*t,0.);
    `,
  },
  {
    ordem: 130,
    id: 'got',
    n: 170,
    code: `
      float s=398.+r.x*118.;
      float o=uOrla[int(clamp((s-398.)/118.*47.,0.,47.))];
      float x=fract(uT/8.6+r.y);
      float d0=23.*(1.-x)+4.;
      vec3 B=lugar(s,o+d0,0.);
      float fz=faseMar(B.xz,d0);
      d0+=(floor(fz)+.5-fz)*21.;
      B=lugar(s,o+d0,0.);
      vec4 w=surf(B.xz);
      float t=fract(r.z*5.1+uT*.35);
      P=vec3(B.x,w.x*.8,B.z)+vec3(2.6*t,.35+1.1*t*r.y,(r.x-.5)*2.);
      tam=.35+.9*t;
      cor=vec3(.90,.94,.97);
      alfa=.22*uMar*smoothstep(.7,1.6,w.x)*smoothstep(8.,14.,d0)*smoothstep(34.,24.,d0)*(1.-t)*smoothstep(0.,.1,t);
      fumo=1.;
      hg=.75;
    `,
  },
];
