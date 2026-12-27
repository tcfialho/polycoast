// O que o carro levanta ou solta: poeira, pedrisco, freada, estouro do escapamento, folhas do túnel, confete.
// ordem = ordem de desenho entre todos os arquivos desta pasta; n = quantas; code = fórmula da posição.
export const PISTA = [
  {
    ordem: 50,
    id: 'est',
    n: 330,
    code: `
      vec4 K=uK[int(mod(i,3.))];
      float n_=floor(i/3.);
      float vd=1.10;
      float a=fract(n_/110.+uT/vd);
      float vg=floor(n_/110.+uT/vd);
      vec3 q=h31(i+vg*7.3);
      float s=K.x-K.y*a*vd*.78-1.9;
      float w=mod(n_,2.)<1.?-.80:.80;
      P=lugar(s-1.2*q.z,K.z+(q.x-.5)*(1.7+2.2*a)+.25*sin(s*.9+q.y*6.)*a,.04+a*(.10+.60*q.y*q.y));
      tam=.34+1.15*a*(1.-.35*a);
      P.y+=tam*.42;
      cor=mix(vec3(.86,.70,.48),vec3(.76,.68,.57),q.z);
      float mz=fract(s/173.+.31*float(int(mod(i,3.))));
      float su=smoothstep(0.,.025,mz)*smoothstep(.135,.085,mz);
      float f=K.y/38.;
      alfa=.30*su*f*(1.-a)*sqrt(1.-a)*smoothstep(0.,.16,a)*K.w*step(2.,s)*(1.-uMolh)*(.6+.4*q.x);
      { float ce=min(dot(P-uTb[0],uTb[2]),dot(uTb[1]-P,uTb[3])); alfa*=1.-.7*step(0.,ce)*step(abs(via(P.xz).x),13.); }
      fumo=1.;
      hg=.45;
    `,
  },
  {
    ordem: 60,
    id: 'est',
    n: 210,
    nome: 'pedrisco',
    code: `
      vec4 K=uK[int(mod(i,3.))];
      float per=.55+.35*r.x;
      float ct=uT/per+r.y*9.;
      vec3 q=h31(i+600.+floor(ct)*3.7);
      float te=fract(ct)*per;
      float s=K.x-1.7-K.y*te*.62;
      vec3 v0=vec3((q.x-.5)*2.2,1.1+2.4*q.y*q.y,0.);
      float h=.04+v0.y*te-4.9*te*te;
      if(h<.02) h=.02+(.02-h)*.22;
      P=lugar(s,K.z+(q.z<.5?-.80:.80)+v0.x*te,h);
      vec3 t=normalize(eixo(s+2.)-eixo(s-2.));
      tam=.0045+.0075*q.x*q.x;
      cor=mix(vec3(.30,.25,.20),vec3(.62,.50,.34),q.y);
      alfa=.9*step(.45,h11(i+floor(ct)*1.9))*K.w*(K.y/38.)*step(4.,s)*(1.-uMolh)*smoothstep(per,per*.7,te)*smoothstep(1.2,3.,length(P-uCam));
      risco=t*K.y*.10+vec3(0.,(v0.y-9.8*te)*.4,0.);
      duro=-1.;
      hg=.2;
    `,
  },
  // grãos parados no ar: quem corre é a câmera, e o obturador estica cada um
  {
    ordem: 70,
    id: 'est',
    n: 260,
    nome: 'graos',
    code: `
      vec3 cai=vec3(28.,1.,28.);
      vec3 b=h31(i+400.)*cai+vec3(uT*.7,0.,uT*.3);
      vec3 c=uCam+vec3(viewMatrix[0].z,0.,viewMatrix[2].z)*-11.;
      P=mod(b-c,cai)+c-cai*.5;
      float hh=mapa(P.xz).x;
      P.y=max(hh,uCam.y-2.2)+.06+2.3*r.y*r.y;
      float dl=length(P-uCam),ve=length(uVc);
      tam=.0022+.0034*r.x*r.x;
      cor=vec3(1.,.90,.72)*1.25;
      alfa=.60*smoothstep(9.,30.,ve)*smoothstep(1.3,3.2,dl)*smoothstep(14.,9.,length((P-c).xz))*(1.-uMolh)*(1.-.7*uNoite)*(.35+.65*smoothstep(.40,.62,textureLod(uR,P.xz*.017,0.).b));
      risco=uVc*.85;
      duro=-1.;
      hg=.75;
    `,
  },
  // roda dianteira travada na freada forte: nasce no contato do pneu, é arrastada pelo carro e se abre devagar
  {
    ordem: 80,
    id: 'est',
    n: 360,
    nome: 'freada',
    code: `
      float c_=mod(i,3.);
      vec4 K=uK[int(c_)];
      float z=floor(mod(i,9.)/3.);
      float z0=z<1.?318.:z<2.?560.:722.;
      float trava=c_<1.?step(.5,z):step(.55,h11(c_*3.1+z*7.+2.));
      float s0=z0+3.+17.*r.x;
      float te=(K.x+1.5-s0)/29.;
      float D=c_<1.?-1.2+1.6*sin(s0*.021):c_<2.?1.9*sin(s0*.017+1.):1.4*sin(s0*.019+2.6);
      float lado=h11(c_*5.+z*3.+1.)<.5?-.80:.80;
      float vd=.8+1.1*r.z;
      float a=te/vd;
      vec3 q=h31(i+70.);
      float corpo=smoothstep(0.,.22,r.x)*smoothstep(1.,.55,r.x);
      float ab_=1.-exp(-a*2.4);
      P=lugar(s0+4.2*(1.-exp(-te*2.6))*(.35+.65*q.x),D+lado+(q.y-.5)*1.1*ab_+.5*a*a,0.);
      tam=.10+.95*ab_*(.6+.4*q.z);
      P.y+=tam*.55+.55*a*q.z;
      cor=mix(vec3(.80,.81,.84),vec3(.92,.92,.93),q.y);
      alfa=.28*corpo*trava*step(0.,te)*smoothstep(0.,.07,te)*pow(max(1.-a,0.),1.7)*step(a,1.)*K.w*(1.-uMolh);
      fumo=1.;
      hg=.4;
    `,
  },
  // estouro do escapamento: dois ou três pipocos na troca de marcha, com fogo na boca do cano e brasas para trás
  {
    ordem: 90,
    id: 'fai',
    n: 620,
    code: `
      float c_=mod(i,2.);
      vec4 K=uK[int(c_)];
      float per=2.6;
      float tc=uT/per+c_*.47;
      float ev=floor(tc),te0=fract(tc)*per;
      float np=2.+step(.45,h11(ev*3.7+c_));
      float idx=floor(i/2.);
      vec3 q=h31(i*1.37+ev*19.);
      vec3 t=normalize(eixo(K.x)-eixo(K.x-4.));
      vec3 lt=vec3(-t.z,0.,t.x);
      emi=1.;
      duro=-1.;
      float on=K.w*step(.22,h11(ev*1.9+c_*5.));
      if(idx<12.){
        float pp=floor(idx/4.),j=mod(idx,4.);
        float te=te0-pp*(.105+.03*h11(ev+pp));
        float fo=(pp<.5?1.:.55+.45*h11(ev*2.+pp*7.));
        float v=step(pp,np-.5)*step(0.,te)*smoothstep(.085,.035,te);
        float L=(j<.5?.62:j<1.5?.38:j<2.5?.16:.0)*fo*(.55+.45*smoothstep(0.,.03,te));
        P=lugar(K.x-2.32,K.z,.445)-t*L*.5;
        tam=(j<.5?.085:j<1.5?.048:j<2.5?.040:.24)*fo;
        cor=j<.5?vec3(1.,.30,.05)*16.:j<1.5?vec3(1.,.72,.34)*34.:j<2.5?vec3(.20,.42,1.)*12.:vec3(1.,.42,.12)*3.;
        cor*=mix(1.,.30,uNoite);
        alfa=v*on*(j>2.5?.30:.85);
        risco=j>2.5?vec3(0.):-t*L/.018;
        if(j>2.5) duro=0.;
      }
      else {
        float pp=floor(q.x*3.);
        float te=te0-pp*.115-.025*q.y;
        float vida=.22+.60*q.y*q.y;
        float a=te/vida;
        float s0=K.x-2.35-K.y*max(te,0.)*(1.-0.);
        vec3 O=lugar(K.x-2.35,K.z,.445)-t*K.y*max(te,0.);
        float jt=3.+13.*h11(i*7.7+ev);
        vec3 v0=t*(K.y*.90-jt)+lt*(q.z-.5)*(2.6+.62*jt)+vec3(0.,-.6+4.2*h11(i*3.1+ev),0.);
        float dr=(1.-exp(-te*1.1))/1.1;
        P=O+v0*dr+vec3(0.,-4.9*te*te,0.);
        float ch=eixo(K.x-3.).y+.02;
        if(P.y<ch) P.y=ch+(ch-P.y)*.35;
        tam=.0030+.0042*q.z*q.z;
        cor=mix(vec3(1.,.62,.22),vec3(1.,.13,.01),sat(a*1.2))*58.*(1.-a)*mix(1.,.16,uNoite);
        alfa=step(pp,np-.5)*step(0.,te)*step(a,1.)*on*(1.-.5*uMolh)*smoothstep(.9,2.6,length(P-uCam));
        risco=(v0*exp(-te*1.1)-t*K.y*.92)*(.55+.5*q.y)+vec3(0.,-9.8*te,0.);
      }
    `,
  },
  {
    ordem: 210,
    id: 'boc',
    n: 620,
    code: `
      float s=222.+44.*fract(r.x+uT*.022*(.5+r.y));
      float te=99.;
      for(int j=0;j<3;j++){ float a=(uK[j].x-s)/38.; if(uK[j].w>.5&&a>0.) te=min(te,a); }
      float em=exp(-te*.9)*step(te,20.);
      vec3 q=h31(i+500.);
      float d=(q.x-.5)*13.+sin(uT*.5+i)*.35+em*sin(te*6.+i)*1.1;
      P=lugar(s+em*3.*te,d,.15+4.6*q.y+.35*sin(uT*.37+i*2.)+em*.8*sin(te*4.+i*3.));
      tam=.007+.013*q.z*q.z;
      cor=vec3(1.,.93,.78)*1.9;
      hg=.82;
      alfa=(.75+.25*em)*(1.-uMolh)*(1.-uNoite*.8)*smoothstep(222.,226.,s)*smoothstep(266.,254.,s);
    `,
  },
  {
    ordem: 220,
    id: 'red',
    n: 250,
    code: `
      float s0=236.+66.*r.x;
      if(i>=110.) s0=r.x*96.+96.*floor((uK[0].x+44.-r.x*96.)/96.);
      float te=99.;
      for(int j=0;j<3;j++){ float a=(uK[j].x-s0)/38.; if(uK[j].w>.5&&a>.02) te=min(te,a); }
      float v=te<3.2?1.:0.;
      float sg=r.y<.5?-1.:1.;
      float k=1.-exp(-te*1.7);
      float y=v*max(0.,(2.1+1.7*r.z)*te-1.25*te*te);
      float g=te*(5.+3.*r.z)+i;
      P=lugar(s0+v*k*9.*(.5+r.z),sg*(7.2+1.6*r.z)-sg*v*k*(1.2+3.*r.y)+v*.55*cos(g)*k,.04+y);
      P+=v*vec3(sin(g*1.3),0.,cos(g))*.30*k;
      giro=v;
      duro=1.;
      tam=.040+.045*r.y;
      cor=r.z<.55?vec3(.46,.33,.09):r.z<.85?vec3(.20,.27,.06):vec3(.62,.60,.54);
      alfa=(1.-uMolh)*(i<110.?1.:step(2.,s0)*(1.-step(140.,s0)*step(s0,234.)));
      hg=.2;
    `,
  },
  {
    ordem: 250,
    id: 'fol',
    n: 3800,
    nome: 'confete',
    code: `
      float s0=311.+120.*r.x*r.x;
      float lado=r.y<.5?-1.:1.;
      float te=uFesta+1.1-.9*h11(i*2.3+7.);
      vec3 q=h31(i+900.);
      vec3 t=normalize(eixo(s0+2.)-eixo(s0-2.));
      vec3 lt=vec3(-t.z,0.,t.x)*-lado;
      if(te>0.&&uFesta>-1.2){
        float dr=(1.-exp(-te*1.9))/1.9;
        vec3 v0=lt*(3.+13.*q.x)+vec3(0.,8.+9.*q.y,0.)+t*(q.z-.2)*9.;
        P=lugar(s0,lado*7.6,.9)+v0*dr+vec3(.35*sin(uT*2.7+i),-1.35*max(te-.35,0.)*(.7+.6*q.z),.35*cos(uT*2.3+i*2.));
        P.y=max(P.y,eixo(s0).y+.03);
        giro=1.;
        duro=3.;
        if(r.z<.55){
          P=lugar(s0,(q.x-.5)*13.,2.2+5.4*q.y-.9*max(te,0.)*(.7+.6*q.z))+vec3(.4*sin(uT*2.7+i),0.,.4*cos(uT*2.3+i*2.));
          P.y=max(P.y,eixo(s0).y+.03);
        }
        tam=.13+.09*q.z;
        float h_=mod(i,5.);
        cor=h_<1.?vec3(.95,.16,.10):h_<2.?vec3(1.,.72,.08):h_<3.?vec3(.05,.58,.52):h_<4.?vec3(.96,.94,.90):vec3(.16,.34,.86);
        cor*=cor;
        cor*=1.5;
        alfa=smoothstep(6.8,5.,te);
        hg=.2;
      }
      else alfa=0.;
    `,
  },
];
