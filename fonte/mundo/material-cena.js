import * as THREE from 'three';
import { BAIA } from './ondas-praia.js';
import { remendo } from '../nucleo/material.js';

// o material da cena: uma cor por face, e as técnicas por cima
const MEDIA =
  'const vec3 MD[11]=vec3[11](vec3(.24,.15,.09),vec3(.23,.17,.11),vec3(.08,.06,.03),vec3(.09,.05,.01),vec3(.32,.24,.11),vec3(.10,.10,.09),vec3(.27,.24,.20),vec3(.32,.09,.03),vec3(.08,.06,.03),vec3(.23,.13,.08),vec3(.20,.17,.14));';
const CENA = /* glsl */ `
  varying vec3 vCor;
  varying float vK;
  uniform vec3 uHo,uHx,uHn;
  ${MEDIA} ${BAIA} vec3 rel(float l,vec3 c){ return clamp(c/MD[int(l)],.25,2.6); }
  // POM com sombra própria, usado nos tijolos do hotel
  vec3 tijolo(float cam,float E,float H,inout vec3 Nw,vec3 P,vec3 Ng,out float oc){
    H*=2.1;
    vec3 V=normalize(cameraPosition-P);
    vec3 A=normalize(cross(vec3(0,1,0),Ng));
    vec3 B=cross(A,Ng);
    vec2 uv=vec2(dot(P,A),dot(P,B))/E, gx=vec2(dot(dPx,A),dot(dPx,B))/E, gy=vec2(dot(dPy,A),dot(dPy,B))/E;
    vec3 v=vec3(dot(V,A),dot(V,B),max(dot(V,Ng),.12));
    float di=length(cameraPosition-P);
    oc=1.;
    if(f_pom>.5&&di<50.){
      float ns=mix(34.,10.,sat(v.z));
      vec2 st=-v.xy/v.z*H/E/ns;
      float l=1.,dl=1./ns,h=textureGrad(uN,vec3(uv,cam),gx,gy).b,ph=h;
      for(int i=0;i<34;i++){ if(l<=h) break; ph=h; uv+=st; l-=dl; h=textureGrad(uN,vec3(uv,cam),gx,gy).b; }
      float a=h-l,b=ph-l-dl;
      uv-=st*sat(a/(a-b+1e-4));
      vec3 L=vec3(dot(uSun,A),dot(uSun,B),dot(uSun,Ng));
      float h0=textureGrad(uN,vec3(uv,cam),gx,gy).b;
      if(L.z>.02){
        vec2 sl=L.xy/L.z*H/E;
        for(int i=1;i<9;i++){
          float k=float(i)/8.*(1.-h0);
          oc=min(oc,1.-6.*(textureGrad(uN,vec3(uv+sl*k,cam),gx,gy).b-h0-k-.03));
        }
        oc=mix(.30,1.,sat(oc));
      }
      oc*=mix(.26,1.,smoothstep(0.,.5,h0));
    }
    vec3 n=textureGrad(uN,vec3(uv,cam),gx,gy).rgb;
    Nw=normalize(Ng+((n.r*2.-1.)*A-(n.g*2.-1.)*B)*1.75*f_nrm);
    return textureGrad(uD,vec3(uv,cam),gx,gy).rgb;
  }
  // sala atrás do vidro: raio contra uma caixa
  vec3 sala(vec3 l,vec3 v,out float acesa){
    const float BW=4.6,FH=3.2;
    float i=clamp(floor((l.x+11.5)/BW),0.,4.),f=clamp(floor(l.y/FH),0.,2.);
    float k=i+f*7.;
    vec3 r=h31(k+11.);
    vec3 p=vec3(l.x-(-11.5+BW*(i+.5)),l.y-f*FH,0.);
    vec3 d=vec3(v.x,v.y,max(v.z,.02));
    const float X=2.0,Y=2.95,Z=3.6;
    float tx=((d.x>0.?X:-X)-p.x)/(abs(d.x)<1e-4?1e-4:d.x),ty=((d.y>0.?Y:.05)-p.y)/(abs(d.y)<1e-4?1e-4:d.y),tz=Z/d.z,t=min(min(tx,ty),tz);
    vec3 h=p+d*t;
    int q=int(mod(k,5.));
    vec3 pal=q==0?vec3(.10,.42,.40):q==1?vec3(.80,.55,.30):q==2?vec3(.62,.24,.12):q==3?vec3(.30,.45,.52):vec3(.78,.68,.50);
    vec3 c=pal*.72;
    if(t==ty) c=d.y>0.?vec3(.80,.78,.72):vec3(.40,.22,.11)*(.85+.25*step(.5,fract(h.x*1.6)));
    else if(t==tz){
      c=pal;
      vec2 a=vec2(h.x-(r.z-.5)*1.5,h.y-1.75);
      if(abs(a.x)<.55&&abs(a.y)<.40) c=vec3(.90,.86,.76);
      if(abs(a.x)<.46&&abs(a.y)<.31) c=a.y>a.x*.6?vec3(.86,.34,.10):vec3(.09,.2,.2);
    }
    float tm=2.9/d.z;
    vec3 m=p+d*tm;
    if(tm<t&&abs(m.x-.3)<1.15&&m.y<.95){
      c=(r.x<.4?vec3(.80,.26,.08):r.x<.7?vec3(.05,.34,.33):vec3(.86,.80,.68))*(m.y>.5?1.:.74);
      t=tm;
      h=m;
    }
    tm=1.8/d.z;
    m=p+d*tm;
    if(tm<t&&abs(m.x)<.01+.33*clamp((2.62-m.y)/.34,0.,1.)&&m.y>2.28&&m.y<2.62){ c=vec3(1.25,.95,.45); t=tm; h=m; }
    float cur=mod(k,5.)==3.?1.25:.62;
    tm=.2/d.z;
    m=p+d*tm;
    float at=.06+.94*exp(-h.z/3.);
    if(tm<t&&abs(m.x)>1.37-cur){ c=vec3(.88,.84,.74)*(.80+.20*sin(m.x*46.)); at=1.; }
    at*=mix(.5,1.,smoothstep(0.,.5,h.y));
    acesa=step(.45,r.y);
    return c*at;
  }
`;
const COR = /* glsl */ `
  vec3 c=vCor*vCor;
  float k=floor(vK+.5);
  vec3 nn=vec3(0.);
  float n1=texture(uR,P.xz*.031).r,n2=texture(uR,P.xz*.23).g,n3=texture(uR,P.xz*.0062).b;
  float di=length(cameraPosition-P);
  float ft=smoothstep(170.,60.,di)*f_tex;
  vec2 vv=via(P.xz);
  rgh=.85;
  mtl=0.;
  float env_=1.;
#define TEX(l,q,f,b){ Tx t=q; c*=mix(vec3(1.),rel(l,t.c),(f)*ft); nn+=t.n*(b); }
  if(k<.5){
    bool ar=c.r>.30&&c.r>c.g*1.2, gr=c.g>c.r;
    float mo=smoothstep(.62,.80,n1+.25*Ng.y-.12)*f_msk;
    if(ar){ float pr=smoothstep(.86,.72,Ng.y)*smoothstep(.6,1.6,P.y); c=mix(c,vec3(.20,.145,.10),pr); }
    if(ar) TEX(1.,plano(1.,P,3.1),.55,.55) else if(gr){
      TEX(4.,plano(4.,P,2.6),.55,.7) c*=mix(vec3(1.),vec3(1.22,1.05,.70),f_msk*smoothstep(.45,.7,n3)*.6);
    }
    else { TEX(0.,tri3(0.,P,Ng,4.6),.60,.75) c=mix(c,vec3(.085,.125,.035),mo*.55*smoothstep(.45,.8,Ng.y)*step(3.,P.y)); }
    if(gr||ar){}
    {
      float mt_=mato(P.xz)*(1.-step(.5,float(ar)));
      if(gr){
        c*=mix(1.,.74+.62*n1,f_ccn);
        c=mix(c,vec3(.150,.135,.055),f_ccn*smoothstep(.50,.72,texture(uR,P.xz*.0085+.37).b*.7+.3*n2)*.55);
        c=mix(c,c*vec3(.66,.84,.44),mt_);
        c=mix(c,vec3(.105,.080,.050),f_cmt*smoothstep(.66,.40,texture(uR,mat2(.83,.56,-.56,.83)*P.xz*.037).b*.55+texture(uR,mat2(.6,.8,-.8,.6)*P.xz*.113).r*.35+.15*n2)*.60);
      }
      c*=1.-f_gsc*.60*mt_*float(gr)*smoothstep(90.,20.,di);
    }
    float ms=f_msk*baia(P.xz);
    float lam=max(ms*smoothstep(.55+.35*n1,.10,P.y),f_msk*(1.-baia(P.xz))*smoothstep(1.7,.4,P.y+.8*(n1-.5)))*step(-.6,P.y+.8);
    c*=mix(1.,.58,lam*step(0.,P.y+.4));
    rgh=mix(rgh,.36,lam);
  }
  else if(k<1.5){
    TEX(5.,plano(5.,P,3.6),.65,.6) rgh=mix(.62,.80,n2);
    float D=vv.x;
    float ln=1.8*sin(texture(uR,P.xz*.0017).b*9.);
    c*=1.-f_dec*.38*(exp(-pow((abs(D-ln)-.80)/.33,2.))+.5*exp(-pow((abs(D+1.1+ln*.4)-.80)/.28,2.)))*smoothstep(.25,.6,n1+.2*n2);
    float ae=f_msk*smoothstep(.70,.98,smoothstep(3.9,6.6,abs(D))*.72+.55*n1+.25*n2-.12);
    c=mix(c,vec3(.40,.31,.20),ae*.75);
    rgh=mix(rgh,.95,ae);
  }
  else if(k<2.5){ if(f_dec<.5) discard; c*=.62+.45*smoothstep(.25,.6,n2+.3*n1); rgh=.6; }
  else if(k<3.5){
    c*=mix(1.,.72+.42*n2,f_msk);
    c=mix(c,vec3(.05),f_dec*.45*smoothstep(.55,.8,texture(uR,vec2(P.x+P.z,P.x-P.z)*vec2(.05,.4)).g));
    rgh=.45;
    TEX(6.,plano(6.,P,1.3),.25,.35)
  }
  else if(k<4.5){
    TEX(1.,plano(1.,P,2.7),.6,.6) float m=f_msk*smoothstep(.55,.72,n1+.15*n2);
    c=mix(c,vec3(.10,.13,.04),m*.55);
    float ve=mato(P.xz);
    if(ve>.3){
      if(f_cpm>.5&&di<26.){
        vec3 V=normalize(cameraPosition-P);
        vec2 st=-V.xz/max(V.y,.18)*.075/14./1.3;
        vec2 uv=P.xz/1.3;
        vec2 gx=dPx.xz/1.3,gy=dPy.xz/1.3;
        float l=1.,h=textureGrad(uN,vec3(uv,2.),gx,gy).b;
        for(int i=0;i<14;i++){ if(l<=h) break; uv+=st; l-=1./14.; h=textureGrad(uN,vec3(uv,2.),gx,gy).b; }
        Tx t2=Tx(vec3(0.),vec3(0.),0.);
        le(2.,uv,gx,gy,vec3(1,0,0),vec3(0,0,1),1.,t2);
        c=mix(c,t2.c*vec3(2.5,2.15,1.75)*mix(.35,1.25,h),.95);
        nn+=t2.n*1.3;
      }
      float bg=smoothstep(8.2,8.9,abs(vv.x));
      vec3 te=c*vec3(.72,.62,.52);
      vec3 gm=vec3(.085,.125,.032)*(.7+.6*n2);
      c=mix(te,mix(c*.8,gm,f_cmt*smoothstep(.40,.56,n1*.45+n2*.55+.34*bg-.17)),f_cmt>.5?1.:.5);
      c*=mix(1.,.72+.6*n1,f_ccn);
      c*=1.-f_gsc*.55*smoothstep(8.3,9.7,abs(vv.x));
    }
  }
  if(k<1.5||(k>3.5&&k<4.5)){
    float fz=smoothstep(3.6,7.,abs(vv.x))*f_cdc;
    vec2 g=floor(P.xz/.42);
    vec2 hh=vec2(h11(dot(g,vec2(3.1,71.7))),h11(dot(g,vec2(17.3,5.9))));
    float hq=h11(dot(g,vec2(9.7,23.1)));
    vec2 q=(P.xz/.42-g-.5)-(hh-.5)*.5;
    float a=hq*6.283;
    q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
    float fo=smoothstep(.03,.0,abs(q.x)-.085*(1.-pow(abs(q.y)/.30,2.)))*step(abs(q.y),.30)*step(hq,fz*(k<.5?.22:.85)*smoothstep(.40,.62,n2*.6+n1*.4));
    c=mix(c,mix(vec3(.24,.17,.05),vec3(.11,.15,.03),hh.x)*(.7+.5*step(0.,q.x)),fo*(1.-smoothstep(25.,60.,di)));
    if(k<1.5&&k>.5){
      float tr=abs(texture(uR,P.xz*.045+.2).r-.5+.09*(n2-.5));
      c*=1.-f_cdc*.55*smoothstep(.0065,.0015,tr)*smoothstep(.45,.62,n1);
    }
  }
  else if(k<5.5){
    c*=mix(1.,.74+.40*n2,f_msk);
    c=mix(c,vec3(.035),f_dec*.35*smoothstep(.62,.85,texture(uR,vec2((P.x+P.z)*.06,P.y*.9)).g));
    rgh=.42;
  }
  else if(k<6.5){ rgh=.32; mtl=.9; }
  else if(k<7.5){ TEX(6.,tri3(6.,P,Ng,3.),.7,.7) c*=1.-f_dec*.4*smoothstep(.5,.8,texture(uR,vec2((P.x+P.z)*.3,P.y*.04)).g); }
  else if(k<8.5) rgh=.4;
  else if(k<9.5){
    rgh=.08;
    float a=step(.45,h11(floor(P.x*.4)+floor(P.y*.33)*7.+floor(P.z*.4)*3.));
    emi=vec3(1.,.62,.28)*a*uNoite*f_gls*.55;
  }
  else if(k<10.5) emi=vec3(1.,.66,.34)*(uNoite*14.+.25);
  else if(k<12.5){
    vec3 q=abs(Ng.x)>abs(Ng.z)?vec3(P.z,0.,P.y):vec3(P.x,0.,abs(Ng.y)>.6?P.z:P.y);
    TEX(10.,tri3(10.,P,Ng,1.6),.7,.8) float lam=f_msk*smoothstep(1.0,.2,P.y+.4*(n2-.5));
    c*=mix(1.,.45,lam);
    c=mix(c,vec3(.05,.07,.02),lam*.4*n2);
    rgh=mix(.8,.3,lam);
  }
  else if(k<20.5&&k>12.5){
    vec3 q=P-uHo;
    vec3 l=vec3(dot(q,uHx),q.y,dot(q,uHn));
    rgh=.85;
    if(k<13.5||(k>19.5)){
      c=vec3(.88,.82,.69);
      float lado=step(19.5,k);
      if(lado>.5&&l.y<3.2&&l.y>-1.&&abs(Ng.y)<.5){ float oc; vec3 b=tijolo(9.,2.1,.075,Nw,P,Ng,oc); c=b*vec3(2.3,1.55,1.35)*oc; }
      else {
        TEX(6.,tri3(6.,P,Ng,2.4),.6,.7) float e=(texture(uR,vec2(l.x,l.y)*.29).g-.5)*.10;
        float w=lado>.5?0.:f_msk*smoothstep(0.,.05,min(l.y+e-3.5,6.1-l.y-e));
        c=mix(c,vec3(.05,.36,.34),w);
        float es=0.;
        for(int f=1;f<4;f++){ float dy=float(f)*3.2-.12-l.y; es+=step(0.,dy)*exp(-dy*1.2); }
        c*=1.-f_dec*.34*sat(es)*smoothstep(.5,.8,texture(uR,vec2((l.x+l.z)*.45,l.y*.04)).g);
      }
    }
    else if(k<14.5){ if(abs(Ng.y)<.5){ float oc; vec3 b=tijolo(9.,2.1,.075,Nw,P,Ng,oc); c=b*vec3(2.3,1.55,1.35)*oc; } }
    else if(k<15.5){
      rgh=mix(.9,.035,f_gls);
      vec3 v=normalize(P-cameraPosition);
      vec3 lv=vec3(dot(v,uHx),v.y,-dot(v,uHn));
      lv.z=abs(lv.z);
      c=vec3(.004);
      if(f_int>.5){ float ac; vec3 s=sala(l,lv,ac); ac*=uNoite*f_gls; emi=s*mix(uCeuC*.42+uSunC*.04,vec3(1.,.62,.30)*.62,ac); }
      else emi=vec3(.03,.13,.15)*uCeuC*.35;
      float Fz=.05+.95*pow(1.-sat(dot(-v,Ng)),5.);
      emi*=1.-Fz;
      env_=1.5;
    }
    else if(k>18.5&&k<19.5){ TEX(7.,plano(6.,P,1.1),.35,.4) c*=mix(1.,.75+.45*n2,f_msk); }
    else rgh=k<16.5?.4:.7;
  }
  else if(k<21.5&&k>20.5) rgh=.6;
  else if(k>25.9&&k<26.5) rgh=.5;
  else if(k<22.5&&k>20.5){ rgh=.28; mtl=.9; }
  else if(k<23.5&&k>20.5){ rgh=.4; emi=vec3(1.,.02,.01)*(.6+uNoite*.6); }
  else if(k>27.5&&k<28.5){ rgh=.5; emi=c*mix(3.2,1.1,uNoite); c*=.2; }
  else if(k>26.5){ TEX(6.,tri3(6.,P,Ng,4.),.6,.6) }
  if(uMolh>.01&&k<12.5&&!(k>8.5&&k<10.5)){
    bool pi=k<1.5&&k>.5;
    vec2 w=vec2(uMolh,0.);
    if(pi) w=agua2(P.xz,vv.x);
    else if(k<3.5&&k>1.5) w=vec2(uMolh,0.);
    float cima=smoothstep(.2,.7,Ng.y);
    float we=w.x*f_asm*mix(.6,1.,cima);
    c*=mix(1.,pi?.27:.58,we);
    if(pi) c*=1.+1.2*f_tri*uSeca*smoothstep(.25,.8,smoothstep(.02,.65,uMolh)-w.x)*(1.-coberto(P.xz));
    rgh=mix(rgh,pi?mix(.27,.44,n2):.42,we);
    if(pi){
      float pu=w.y*f_poc;
      c*=mix(1.,.62,pu);
      rgh=mix(rgh,.035,pu);
      nn*=1.-.75*pu-.35*we;
      float pt=smoothstep(40.,12.,di);
      if(f_ane*uChuva*pt>.01) nn.xz+=uChuva*aneis(P.xz)*pt*mix(.20,.42,pu)*we;
      nn.xz+=f_ane*pu*.05*(texture(uR,P.xz*.9+uT*vec2(.21,.07)).rg-.5)*pt;
    }
  }
  diffuseColor.rgb=c;
  if(dot(nn,nn)>0.) Nw=normalize(Ng+nn*f_nrm);
`;
export const matCena = (chave, op = {}, extra = {}) =>
  remendo(new (op.fisico ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ side: THREE.DoubleSide, ...op.mat }), {
    chave,
    topoV: `attribute vec3 cor; attribute float cls; varying vec3 vCor; varying float vK; ${extra.topoV || ''}`,
    vpos: `vCor=cor; vK=${extra.k || 'cls'};` + (extra.vpos || ''),
    topo: CENA + (extra.topoF || ''),
    cor: COR + (extra.cor || ''),
    rug: 'roughnessFactor=rgh;',
    nor: 'if(dot(Nw,normalize(cameraPosition-vW))<0.&&dot(Ng,normalize(cameraPosition-vW))<0.) Nw=-Nw; normal=vis(Nw);',
    emi: 'metalnessFactor=mtl; totalEmissiveRadiance+=emi;',
    luz: extra.luz || '',
    u: extra.u || {},
  });
