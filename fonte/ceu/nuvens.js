// Céu e chuva: atmosfera, nuvens volumétricas, pista molhada, poças, reflexo em tela e gotas.
export const NUV = /* glsl */ `
  uniform highp sampler3D uNv;
  uniform float uCob,uVent;
  float nuvDens(vec3 p,bool fino){
    // p em km
    float h=(p.y-1.5)/2.1;
    if(h<0.||h>1.) return 0.;
    vec3 w=p+vec3(uVent,0.,uVent*.4);
    float tm=textureLod(uR,w.xz*.0135,0.).b*.65+textureLod(uR,w.xz*.041,0.).r*.35;
    float cob=sat(uCob+(tm-.5)*1.25);
    vec3 q=w*vec3(.135,.19,.135);
    vec3 b=textureLod(uNv,q,0.).rgb;
    float base=f_pwo>.5?b.r:b.b;
    float forma=smoothstep(0.,.10,h)*smoothstep(1.,mix(.35,.75,cob),h);
    float d=(base*.92+.08-(1.-cob*forma));
    if(d<=0.) return 0.;
    if(fino&&f_pwo>.5){
      vec3 k=textureLod(uNv,w*vec3(.93,1.05,.93)+vec3(0.,uVent*.6,0.),0.).rgb;
      float e=mix(k.g,1.-k.g,sat(h*4.));
      d-=e*.25*(1.-d*.9);
      d-=.13*textureLod(uNv,w*3.1+vec3(k.b*.12),0.).g*(1.-d);
      d-=.05*textureLod(uNv,w*8.3,0.).g*(1.-d);
    }
    return sat(d*2.6);
  }
`;
export const SOMNUV = /* glsl */ `
  uniform float uSomN,uVent;
  float nuvSom(vec3 P){
    if(uSomN<.01) return 1.;
    vec2 q=(P.xz+uSun.xz/max(uSun.y,.2)*(1500.-P.y))*.001+vec2(uVent,uVent*.4);
    float a=texture(uR,q*1.15+.31).b*.66+texture(uR,q*3.4).r*.34;
    return mix(1.,mix(1.,.16,smoothstep(.50,.66,a)),uSomN*f_snu);
  }
`;
export const MOLHADO = /* glsl */ `
  uniform float uChuva,uMolh,uSeca;
  float linhaT(vec2 p){ return 1.8*sin(textureLod(uR,p*.0017,0.).b*9.); }
  float poca(vec2 p,float D){
    float n=textureLod(uR,p*.021,0.).b*.62+textureLod(uR,p*.083,0.).r*.30+textureLod(uR,p*.31,0.).g*.08;
    float bx=f_prl>.5?.45*smoothstep(2.2,6.2,abs(D))+.10*exp(-pow(abs(D)/.5,2.))-.10:.06;
    float l=n+bx;
    float c=mix(1.15,.60,uMolh);
    return smoothstep(c,c+.035,l);
  }
  float coberto(vec2 p){
    vec3 m1=uTb[0],m2=uTb[1],t1=uTb[2],t2=uTb[3];
    float d=min(dot(p-m1.xz,t1.xz),dot(m2.xz-p,t2.xz));
    return smoothstep(0.,16.,d);
  }
  vec2 agua2(vec2 p,float D){
    float pu=poca(p,D)*step(.05,uMolh);
    float w=smoothstep(.02,.65,uMolh);
    float ln=linhaT(p);
    float tq=(abs(D-ln)-.95)/.58;
    float tr=exp(-tq*tq);
    w*=1.-f_tri*uSeca*.86*tr;
    pu*=1.-f_tri*uSeca*.8*tr;
    float cb=coberto(p);
    return vec2(w*(1.-.75*cb),pu*(1.-cb));
  }
  vec2 aneis(vec2 p){
    vec2 g=vec2(0.);
    for(int k=0;k<3;k++){
      float e=k==0?.25:k==1?.40:.15;
      vec2 q=p/e+float(k)*17.3;
      vec2 c=floor(q);
      float r=h11(dot(c,vec2(7.13,157.3))+float(k)*3.);
      float t=fract(uT*(1.1+.5*r)+r*9.);
      vec2 o=q-c-.5-(vec2(h11(r*91.7+floor(uT*(1.1+.5*r)+r*9.)),h11(r*47.1+floor(uT*(1.1+.5*r)+r*9.)))-.5)*.5;
      float d=length(o);
      float f=(d-t*.48)*34.;
      g+=normalize(o+1e-4)*sin(f)*exp(-f*f*.10)*(1.-t)*(1.-t);
    }
    return g;
  }
`;
export const CEU = /* glsl */ `
  uniform float uChuva;
  uniform vec4 uCeuK;
  uniform float uFonte,uAnt,uFaixa;
  uniform sampler2D uVelho,uFoto;
  uniform vec4 uFotoK;
  in vec2 v;
  out vec4 o;
  vec3 fot(vec3 d){
    vec2 u=vec2(atan(d.z,d.x)/6.2831853+uFotoK.z,acos(clamp(d.y,0.,1.))/1.5707963);
    return (exp2(texture(uFoto,u).rgb*uFotoK.y)-1.)/uFotoK.x*uFotoK.w;
  }
  vec2 esf(vec3 o,vec3 d,float r){
    float b=dot(o,d),c=dot(o,o)-r*r,q=b*b-c;
    if(q<0.) return vec2(1.,-1.);
    q=sqrt(q);
    return vec2(-b-q,-b+q);
  }
  vec3 atmos(vec3 d,vec3 s,out vec3 tr){
    const float R=6371.,T=6451.;
    const vec3 bR=vec3(5.8,13.5,33.1)*1e-3,bO=vec3(.65,1.88,.085)*1e-3;
    float bM=mix(4.5e-3,9e-3,smoothstep(.4,.1,s.y));
    vec3 p0=vec3(0.,R+.02,0.);
    float L=esf(p0,d,T).y;
    float mu=dot(d,s);
    float pR=.0597*(1.+mu*mu),g=.78,pM=.1194*(1.-g*g)*(1.+mu*mu)/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
    vec3 sR=vec3(0.),sM=vec3(0.);
    vec2 od=vec2(0.);
    float oz=0.;
    const int N=22;
    for(int i=0;i<N;i++){
      float a=(float(i)+.5)/float(N);
      float t=L*a*a,dt=L*2.*a/float(N);
      vec3 p=p0+d*t;
      float h=length(p)-R;
      vec2 de=exp(-h/vec2(8.,1.25))*dt;
      od+=de;
      oz+=max(0.,1.-abs(h-25.)/15.)*dt;
      float Ls=esf(p,s,T).y;
      vec2 ol=vec2(0.);
      float ozl=0.;
      bool som=false;
      for(int j=0;j<6;j++){
        vec3 q=p+s*Ls*(float(j)+.5)/6.;
        float hq=length(q)-R;
        if(hq<-.5) som=true;
        ol+=exp(-max(hq,0.)/vec2(8.,1.25))*Ls/6.;
        ozl+=max(0.,1.-abs(hq-25.)/15.)*Ls/6.;
      }
      vec3 at=exp(-(bR*(od.x+ol.x)+bM*1.1*(od.y+ol.y)+bO*(oz+ozl)*1.));
      if(!som){ sR+=de.x*at; sM+=de.y*at; }
      sR+=de.x*exp(-bR*od.x)*.020;
    }
    tr=exp(-(bR*od.x+bM*1.1*od.y+bO*oz));
    return (sR*bR*pR+sM*bM*pM)*20.;
  }
  float Tnv=1.;
  void main(){
    ivec2 qd=ivec2(gl_FragCoord.xy)/2;
    int gx=(qd.x%8)*5+(qd.y%4)*11+(qd.x/8)*0;
    if(uFaixa>=0.&&float(gx%FAIXAS)!=uFaixa){ o=texture(uVelho,v); return; }
    float az=(v.x-uCeuK.z)*6.2831853,ze=v.y*1.5707963;
    vec3 d=vec3(sin(ze)*cos(az),max(cos(ze),.0025),sin(ze)*sin(az));
    vec3 s=normalize(uSun);
    if(f_hor<.5&&uNoite<.5) s=normalize(vec3(s.x,.95*length(s.xz)/.7,s.z));
    vec3 tr=vec3(1.);
    vec3 c;
    float noi=uNoite;
    float gr=mix(1.,.33,uChuva);
    if(uFonte<.5) c=fot(d);
    else if(f_atm>.5&&noi<.5) c=atmos(d,s,tr)*vec3(1.05,1.,.98)*1.05;
    else {
      vec3 ze1=noi>.5?vec3(.010,.014,.030):vec3(.075,.225,.66),ho=noi>.5?vec3(.030,.030,.050):vec3(.92,1.02,1.12);
      c=mix(ho,ze1,f_deg>.5?pow(d.y,.45):.55);
      if(noi<.5){
        float bx=smoothstep(.45,.05,s.y);
        c=mix(c,mix(vec3(1.25,.62,.26),vec3(.16,.22,.42),f_deg>.5?pow(d.y,.5):.55),bx);
      }
      if(noi>.5) c+=vec3(.035,.022,.018)*exp(-d.y*7.);
    }
    if(noi>.5){
      vec2 g=vec2(az*57.,ze*57.);
      vec2 k=floor(g*1.6);
      float e=h11(dot(k,vec2(1.7,113.1)));
      if(uFonte>.5&&e>.985) c+=vec3(.9,.95,1.1)*.10*smoothstep(.5,.1,length(fract(g*1.6)-.5))*fract(e*917.)*d.y;
    }
    if(uFonte>.5&&noi<.5&&uChuva<.6&&d.y>.02){
      vec2 q=d.xz/max(d.y+.10,.12)*2.2+vec2(uVent*.5,uVent*.15);
      vec2 dw=(texture(uR,q*.012).rg-.5)*3.2;
      float fi=texture(uR,vec2(q.x*.018+q.y*.030,q.y*.16-q.x*.055)+dw*.035).r*.6+texture(uR,vec2(q.x*.05+q.y*.075,q.y*.42-q.x*.15)+dw*.07).g*.4;
      float ma=smoothstep(.42,.70,texture(uR,q*.0105+.4).b);
      float ci=smoothstep(.40,.78,fi)*ma*smoothstep(.02,.22,d.y)*.44*(1.-uChuva);
      float mu=max(dot(d,s),0.);
      vec3 lc=uSunC*tr*(.085+.42*pow(mu,14.))+uCeuC*.13;
      lc*=mix(vec3(1.),vec3(1.12,.80,.72),smoothstep(.40,.08,s.y));
      c=mix(c,lc,ci);
    }
    float cob=uCob;
    vec3 LS=noi>.5?vec3(.05,.065,.10)*1.3:uSunC*(uChuva>.5?5.:1.);
    vec3 amb=noi>.5?vec3(.016,.017,.028):uCeuC*.30*mix(1.,1.25,uChuva);
    if(uFonte>.5&&f_cvo<.5){
      vec2 q=d.xz/max(d.y,.03)*1.5+vec2(uVent,uVent*.4);
      float n=texture(uR,q*.035).b*.55+texture(uR,q*.11).r*.45;
      float a=smoothstep(1.02-cob*.95,1.32-cob*.95,n+.10)*smoothstep(.0,.10,d.y);
      c=mix(c,(LS*.16+amb),a*.9);
    }
    else if(uFonte>.5){
      float t0=1.5/d.y,t1=3.6/d.y;
      if(t0<70.){
        t1=min(t1,t0+16.);
        float N=float(PASSOS);
        float dt=(t1-t0)/N;
        float t=t0+dt*fract(ign(v*vec2(2048.,1024.))+uAnt*.618);
        float T=1.;
        vec3 S=vec3(0.);
        float mu=dot(d,s);
        float hg=mix(.25*(1.-.64)/pow(1.64-1.6*mu,1.5),.25*(1.-.06)/pow(1.06+.5*mu,1.5),.45)*.318*3.14;
        float prim=-1.;
        for(int i=0;i<PASSOS;i++){
          vec3 p=d*t;
          float de=nuvDens(p,true);
          if(de>.001){
            if(prim<0.) prim=t;
            float h=(p.y-1.5)/2.1;
            float ol=0.;
            if(f_lnu>.5){ float ls=.06; vec3 q=p; for(int j=0;j<5;j++){ q+=s*ls; ol+=nuvDens(q,j<2)*ls; ls*=1.9; } }
            float ex=de*7.5;
            float be=f_lnu>.5?max(exp(-ol*10.),.55*exp(-ol*2.6)):.42;
            float po=f_lnu>.5?1.-.72*exp(-de*9.-ol*4.):1.;
            float bx=smoothstep(.50,.10,s.y)*(1.-noi);
            vec3 q1=mix(vec3(1.),mix(vec3(1.05,.55,.42),vec3(1.10,.92,.72),h),bx*(1.-uChuva));
            vec3 som=mix(vec3(.80,.92,1.18),vec3(.86,.72,1.16),bx);
            vec3 L=LS*q1*be*po*hg*(f_lnu>.5?2.75:.62)*mix(tr,vec3(1.),.65)+LS*q1*f_lnu*.030*exp(-ol*.9)*(1.-uChuva)+amb*som*mix(mix(.30,.10,uChuva),mix(1.10,.85,uChuva),h*h*.6+h*.4);
            float st=exp(-ex*dt);
            S+=T*(1.-st)*L;
            T*=st;
            if(T<.01) break;
          }
          t+=dt;
        }
        float di=prim<0.?0.:prim;
        float ae=1.-exp(-di*mix(.035,.09,uChuva));
        vec3 hz=c;
        S=mix(S,hz*(1.-T),ae);
        c=c*T+S;
        Tnv=T;
      }
      c=mix(c,amb*1.6,uChuva*.42*exp(-d.y*7.));
    }
    if(uChuva>.01&&uFonte>.5){
      vec2 q=d.xz/max(d.y+.05,.06)*1.1+vec2(uVent*2.2,uVent*.9);
      vec2 dw=(textureLod(uR,q*.013,0.).rg-.5)*.9;
      float n=textureLod(uR,(q+dw)*.030,0.).b*.62+textureLod(uR,(q+dw)*.081+.37,0.).b*.26+textureLod(uR,(q+dw*.6)*.19,0.).r*.12;
      float k=smoothstep(.34,.64,n);
      c=mix(c,vec3(dot(c,vec3(.35,.45,.2)))*vec3(.94,.98,1.06),.85*uChuva);
      c*=mix(vec3(1.),mix(vec3(.30,.31,.34),vec3(1.25),k*k),uChuva*smoothstep(.0,.13,d.y));
    }
    if(uChuva>.01){
      float n=texture(uR,vec2(cos(v.x*6.2831853),sin(v.x*6.2831853))*.23+vec2(uVent*.35,.4)).b;
      float f=texture(uR,vec2(v.x*48.+d.y*1.6,d.y*.25)).g;
      float aq=az+.42-.10*sin(uVent*9.);
      aq=mod(aq+3.1416,6.2832)-3.1416;
      float bq=az-2.2;
      bq=mod(bq+3.1416,6.2832)-3.1416;
      float cu=f_crt*uChuva*max(max(smoothstep(.30,.12,abs(aq)+.10*(f-.5)),.8*smoothstep(.36,.16,abs(bq)+.10*(f-.5))),.5*smoothstep(.60,.80,n))*smoothstep(.46,.03,d.y);
      c=mix(c,amb*mix(.62,.95,f),cu*.78);
    }
    vec3 e=log2(1.+max(c,0.)*uCeuK.x/uCeuK.w)/uCeuK.y;
    o=vec4(e,Tnv);
  }
`;
