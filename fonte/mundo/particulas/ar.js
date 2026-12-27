// Pólen, folhas, cinza, pluma, insetos e plâncton: o que flutua sozinho.
// ordem = ordem de desenho entre todos os arquivos desta pasta; n = quantas; code = fórmula da posição.
export const AR = [
  {
    ordem: 10,
    id: 'pol',
    n: 700,
    code: `
      float cai=24.;
      vec3 b=h31(i)*cai;
      b+=vec3(uT*.35,sin(uT*.4+i)*.3+uT*.02,uT*.2+cos(uT*.5+i));
      vec3 c=uCam+vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z)*-10.;
      P=mod(b-c,cai)+c-cai*.5;
      float hh=mapa(P.xz).x;
      float D=via(P.xz).x;
      tam=.006+.010*r.x*r.x;
      cor=vec3(1.,.95,.75);
      alfa=.85*step(hh,P.y)*smoothstep(-6.,-11.,D)*step(4.,hh)*smoothstep(12.,8.,length(P-c));
      alfa*=(1.-uNoite*.7)*(1.-uMolh);
      hg=.9;
    `,
  },
  {
    ordem: 20,
    id: 'fol',
    n: 44,
    code: `
      float cai=36.;
      vec3 b=h31(i+50.)*cai;
      b+=vec3(uT*(1.6+r.x),-uT*(.35+.3*r.y),uT*.5+sin(uT*1.1+i*3.)*1.2);
      b.y+=.5*sin(uT*1.7+i);
      P=mod(b-uCam,cai)+uCam-cai*.5;
      float hh=mapa(P.xz).x;
      P.y=hh+mod(P.y,5.5);
      giro=1.;
      tam=.045+.035*r.y;
      cor=mix(vec3(.16,.32,.05),vec3(.42,.36,.06),r.z);
      alfa=step(4.,hh)*smoothstep(18.,13.,length(P-uCam));
      duro=1.;
      hg=.2;
    `,
  },
  {
    ordem: 30,
    id: 'cin',
    n: 60,
    code: `
      float cai=30.;
      vec3 b=h31(i+90.)*cai;
      b+=vec3(uT*.7,-uT*(.25+.2*r.x),uT*.35+sin(uT*.6+i));
      P=mod(b-uCam,cai)+uCam-cai*.5;
      giro=1.;
      duro=1.;
      tam=.010+.012*r.y*r.y;
      cor=mix(vec3(.10),vec3(.45),r.z);
      float hh=mapa(P.xz).x;
      alfa=.9*step(hh,P.y)*smoothstep(15.,11.,length(P-uCam))*smoothstep(2.,5.,length(P-uCam));
      hg=.1;
    `,
  },
  {
    ordem: 40,
    id: 'cin',
    n: 90,
    nome: 'pluma',
    code: `
      float a=fract(i/90.+uT*.0035);
      vec3 q=r-.5;
      P=vec3(900.,330.,-2300.)+vec3(-1.,0.,.25)*300.*a+vec3(0.,150.*(1.-exp(-a*2.6)),0.)+q*(14.+190.*a);
      tam=12.+46.*a;
      cor=vec3(.46,.42,.41);
      alfa=.26*(1.-a)*smoothstep(0.,.05,a);
      fumo=1.;
      hg=.3;
      longe=1.;
    `,
  },
  {
    ordem: 230,
    id: 'pol',
    n: 34,
    nome: 'borboleta',
    code: `
      vec3 cai=vec3(17.,1.,17.);
      vec2 b=h31(i+400.).xz*17.;
      vec2 c=uCam.xz-vec2(viewMatrix[0].z,viewMatrix[2].z)*6.5;
      b+=vec2(sin(uT*.23+i*2.)*2.2+sin(uT*.71+i)*.7,cos(uT*.19+i*3.)*2.2+cos(uT*.83+i)*.6);
      P.xz=mod(b-c,17.)+c-8.5;
      float hh=mapa(P.xz).x;
      P.y=hh+.42+.28*sin(uT*1.3+i*4.)+.10*sin(uT*7.+i)+.25*r.y;
      float dl=length(P-uCam);
      tam=.040+.020*r.z;
      duro=2.;
      est=vec2(.22+.78*abs(sin(uT*(15.+4.*r.x)+i)),1.);
      cor=r.x<.4?vec3(.95,.55,.08):r.x<.7?vec3(.92,.90,.82):vec3(.20,.42,.85);
      alfa=step(4.,hh)*step(9.4,abs(via(P.xz).x))*smoothstep(8.4,7.2,length(P.xz-c))*smoothstep(.9,1.4,dl)*step(r.y,.62)*(1.-uNoite)*(1.-uMolh);
      hg=.2;
    `,
  },
  {
    ordem: 240,
    id: 'pol',
    n: 190,
    nome: 'mosquito',
    code: `
      float g_=floor(i/38.);
      vec3 q=h31(i+610.);
      vec2 g=g_<3.?vec2(20.+5.*g_,-513.5-2.6*g_):vec2(6.+5.*(g_-3.),-397.-4.*(g_-3.));
      float w1=1.1+2.2*q.x;
      P=vec3(g.x,mapa(g).x+1.25+.5*q.y,g.y)+vec3(sin(uT*w1+i*2.1)+.35*sin(uT*5.3+i),.55*sin(uT*w1*1.4+i*3.7)+.12*sin(uT*8.1+i*1.3),cos(uT*w1*.9+i*5.1)+.35*cos(uT*4.7+i))*(.35+.75*q.z);
      tam=.0055+.004*q.y;
      cor=vec3(1.,.93,.72)*1.5;
      hg=.88;
      alfa=.9*(1.-uNoite)*(1.-uMolh)*smoothstep(.85,.45,uSun.y)*smoothstep(24.,14.,length(P-uCam));
    `,
  },
  {
    ordem: 260,
    id: 'plc',
    n: 144,
    code: `
      float b=mod(i,6.),k=floor(i/6.)/23.;
      vec3 q=h31(b*7.+3.);
      vec3 dr=normalize(normalize(vec3(uSun.x,0.,uSun.z))*.35+vec3(uSun.z,0.,-uSun.x)*.45+vec3(0.,1.,0.));
      vec2 g=vec2(25.+3.*b+1.5*q.x,-521.+11.*fract(b*.618+.2));
      if(b<6.) P=vec3(g.x,mapa(g).x+.1,g.y)+dr*(k*11.);
      else P=lugar(246.+3.*(b-9.)+q.x,7.4+1.6*q.y,.2)+dr*(k*9.5);
      tam=1.25+.5*q.z-.45*k;
      emi=1.;
      cor=uSunC*.75*mix(.8,1.2,q.x);
      alfa=.085*step(mod(b,6.),3.5)*sin(3.1416*min(1.,k*1.15+.04))*smoothstep(.75,.25,uSun.y)*(1.-uMolh)*(1.-uNoite)*(.8+.2*sin(uT*.6+b))*smoothstep(2.,6.,length(P-uCam));
      fumo=1.;
    `,
  },
  {
    ordem: 270,
    id: 'vag',
    n: 110,
    code: `
      float s=240.+r.x*120.;
      P=lugar(s,-12.5-r.y*14.,0.);
      P+=vec3(sin(uT*.5+i)*1.2,0.,cos(uT*.4+i*1.7)*1.2);
      P.y=mapa(P.xz).x+.6+1.3*r.z+.3*sin(uT*.8+i*2.);
      tam=.05;
      cor=vec3(.65,1.,.18)*10.;
      alfa=uNoite*pow(max(0.,sin(uT*1.4+i*2.4)),6.);
      emi=1.;
    `,
  },
  {
    ordem: 280,
    id: 'ins',
    n: 120,
    code: `
      vec3 B=uBu[int(mod(i,6.))];
      vec3 q=h31(i+3.);
      float w=1.5+3.*q.x;
      P=B+vec3(sin(uT*w+i),.5*sin(uT*w*1.3+i*2.)-.2,cos(uT*w*.9+i*3.))*(.3+.8*q.y);
      tam=.012;
      cor=vec3(1.,.75,.45)*2.5;
      alfa=uNoite;
      emi=1.;
    `,
  },
];
