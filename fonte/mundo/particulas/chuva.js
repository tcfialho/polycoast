// Gotas caindo, impacto no chão e na lataria, água levantada pelos pneus.
// ordem = ordem de desenho entre todos os arquivos desta pasta; n = quantas; code = fórmula da posição.
export const CHUVA = [
  {
    ordem: 140,
    id: 'chu',
    n: 8000,
    code: `
      vec3 cai=vec3(26.,18.,26.);
      vec3 vq=vec3(-2.6,-9.2+1.4*r.x,1.1);
      vec3 b=h31(i+3.)*cai+vq*uT;
      vec3 c=uCam+vec3(viewMatrix[0].z,viewMatrix[1].z*0.,viewMatrix[2].z)*-10.;
      P=mod(b-c,cai)+c-cai*.5;
      float dl=length(P-uCam);
      tam=(.0022+.0016*r.y)*mix(1.,1.2,uNoite);
      { vec3 m2=uTb[1],t2=uTb[3]; float dd=dot(m2-P,t2); if(dd>-2.&&dd<90.&&abs(via(P.xz).x)<12.) tam=0.; }
      cor=vec3(.80,.88,1.)*mix(3.4,13.,uNoite);
      hg=.35;
      alfa=uChuva*.62*smoothstep(1.6,4.6,dl)*smoothstep(13.,9.,length((P-c).xz))*step(max(mapa(P.xz).x,0.),P.y);
      risco=vq*(2.0+.8*r.z)-uVc*(.75+.5*r.z);
      luzp=1.;
      duro=-1.;
    `,
  },
  {
    ordem: 150,
    id: 'chu',
    n: 5200,
    nome: 'longe',
    code: `
      vec3 cai=vec3(74.,30.,74.);
      vec3 vq=vec3(-2.6,-9.6+1.4*r.x,1.1);
      vec3 b=h31(i+7003.)*cai+vq*uT;
      vec3 c=uCam+vec3(viewMatrix[0].z,0.,viewMatrix[2].z)*-34.+vec3(0.,6.,0.);
      P=mod(b-c,cai)+c-cai*.5;
      float dl=length(P-uCam);
      tam=.006+.003*r.y;
      { vec3 m2=uTb[1],t2=uTb[3]; float dd=dot(m2-P,t2); if(dd>-2.&&dd<90.&&abs(via(P.xz).x)<12.) tam=0.; }
      cor=vec3(.80,.88,1.)*mix(3.4,12.,uNoite);
      hg=.35;
      alfa=uChuva*.40*smoothstep(8.,13.,dl)*smoothstep(37.,28.,length((P-c).xz))*step(max(mapa(P.xz).x,0.),P.y);
      risco=vq*3.6-uVc*1.6;
      luzp=1.;
      duro=-1.;
    `,
  },
  // cada gota que bate vira uma coroa d'água inteira numa só figura: lâmina fina, borda e gotículas saem do shader
  {
    ordem: 160,
    id: 'rsp',
    n: 2000,
    code: `
      float per=.24+.08*r.y;
      float ct=uT/per+r.x*9.;
      vec3 q2=h31(i+floor(ct)*3.1);
      float t=fract(ct);
      float rr=1.4+12.*pow(q2.x,1.45);
      float an=(q2.y-.5)*2.1;
      vec2 fr=normalize(-vec2(viewMatrix[0].z,viewMatrix[2].z));
      vec2 dr=vec2(fr.x*cos(an)-fr.y*sin(an),fr.x*sin(an)+fr.y*cos(an));
      P=vec3(uCam.x+dr.x*rr,0.,uCam.z+dr.y*rr);
      float hh=mapa(P.xz).x;
      float mar_=step(hh,0.);
      tam=mix(.020,.048,q2.z*q2.z);
      est=vec2(1.,.80);
      P.y=max(hh,0.)+.02+tam*est.y*.72;
      duro=4.;
      idade=t;
      cor=vec3(.86,.93,1.)*mix(1.5,3.4,uNoite);
      hg=.4;
      { vec3 m2=uTb[1],t2=uTb[3]; float dd=dot(m2-P,t2); if(dd>0.&&dd<88.&&abs(via(P.xz).x)<12.) tam=0.; }
      alfa=uChuva*.80*smoothstep(13.5,9.,rr)*smoothstep(.7,1.6,rr)*(1.-.5*mar_);
      luzp=1.;
    `,
  },
  {
    ordem: 170,
    id: 'rsp',
    n: 2600,
    nome: 'impacto',
    code: `
      float per=.20;
      float ct=uT/per+r.x*9.;
      vec3 q2=h31(i+9001.+floor(ct)*2.7);
      float t=fract(ct);
      float rr=8.+44.*q2.x*sqrt(q2.x);
      float an=(q2.y-.5)*1.8;
      vec2 fr=normalize(-vec2(viewMatrix[0].z,viewMatrix[2].z));
      vec2 dr=vec2(fr.x*cos(an)-fr.y*sin(an),fr.x*sin(an)+fr.y*cos(an));
      P=vec3(uCam.x+dr.x*rr,0.,uCam.z+dr.y*rr);
      float hh=mapa(P.xz).x;
      float mar_=step(hh,0.);
      tam=.045+.03*q2.z;
      est=vec2(1.,.75);
      P.y=max(hh,0.)+.02+tam*est.y*.72;
      duro=4.;
      idade=t;
      cor=vec3(.86,.93,1.)*mix(1.35,2.4,uNoite);
      hg=.4;
      { vec3 m2=uTb[1],t2=uTb[3]; float dd=dot(m2-P,t2); if(dd>0.&&dd<88.&&abs(via(P.xz).x)<12.) tam=0.; }
      alfa=uChuva*.42*smoothstep(52.,32.,rr)*smoothstep(8.,11.,rr)*(1.-.6*mar_);
      luzp=1.;
    `,
  },
  {
    ordem: 180,
    id: 'rsp',
    n: 420,
    nome: 'carro',
    code: `
      int c_=int(mod(i,3.));
      vec4 K=uK[c_];
      float per=.22;
      float ct=uT/per+r.x*7.;
      vec3 q=h31(i+floor(ct)*5.3);
      float t=fract(ct)*per;
      float s=K.x+1.9-4.1*q.x;
      float la=(q.y-.5)*mix(1.5,.7,step(.55,q.x));
      P=lugar(s,K.z+la,.02+mix(.62,.86,step(abs(q.x-.55),.2)));
      vec3 v0=vec3((q.z-.5)*1.3,1.3+.9*r.y,(r.z-.5)*1.3);
      P+=v0*t+vec3(0.,-4.9*t*t,0.);
      tam=.0032;
      cor=vec3(.9,.95,1.)*mix(1.7,4.,uNoite);
      hg=.4;
      alfa=uChuva*.6*smoothstep(1.4,3.2,length(P-uCam))*K.w*smoothstep(26.,14.,length(P-uCam));
      { vec3 m2=uTb[1],t2=uTb[3]; float dd=dot(m2-P,t2); if(dd>0.&&dd<88.) alfa=0.; }
      risco=v0+vec3(0.,-9.8*t,0.);
      luzp=1.;
    `,
  },
  {
    ordem: 190,
    id: 'spr',
    n: 330,
    code: `
      vec4 K=uK[int(mod(i,3.))];
      float n_=floor(i/3.);
      float vd=.78;
      float a=fract(n_/110.+uT/vd);
      float s=K.x-K.y*a*vd*.85-1.6;
      float w=mod(n_,2.)<1.?-.80:.80;
      vec3 A=lugar(s,K.z+w,0.);
      float pu=agua2(A.xz,K.z+w).y;
      P=lugar(s,K.z+w*(1.+a*.9)+(r.x-.5)*.6*a,.14+.95*a*(1.-.35*a)*(.5+r.y));
      tam=.20+.85*a;
      cor=vec3(.88,.93,1.);
      alfa=uMolh*smoothstep(.1,.7,uMolh)*(.27+.24*pu)*(1.-a)*(1.-a)*smoothstep(0.,.05,a)*K.w*step(2.,s)*(1.-.6*uSeca);
      fumo=1.;
      hg=.6;
      luzp=1.;
    `,
  },
  {
    ordem: 200,
    id: 'spr',
    n: 1500,
    code: `
      vec4 K=uK[int(mod(i,3.))];
      float n_=floor(i/3.);
      float vd=.75;
      float a=fract(n_*.6180+uT/vd);
      float te=a*vd;
      float s=K.x-K.y*te-1.6;
      float w=mod(n_,2.)<1.?-1.:1.;
      vec3 t=normalize(eixo(s+2.)-eixo(s-2.));
      vec3 lat=vec3(-t.z,0.,t.x);
      vec3 A=lugar(s,K.z+w*.8,0.);
      float pu=agua2(A.xz,K.z+w*.8).y;
      vec3 v0=t*K.y*(.30+.35*r.x)+lat*w*(.6+4.6*pu*r.y)+vec3(0.,1.4+3.2*r.z*(1.+.6*pu),0.);
      P=lugar(s,K.z+w*.8,.05)+v0*te+vec3(0.,-4.9*te*te,0.);
      tam=.007+.02*r.y*r.y*r.y;
      cor=vec3(.85,.92,1.)*1.3;
      hg=.75;
      alfa=uMolh*(.35+.6*pu)*K.w*step(eixo(s).y,P.y)*(1.-a)*(1.-.6*uSeca);
      risco=v0*.8+vec3(0.,-9.8*te,0.);
      luzp=1.;
    `,
  },
];
