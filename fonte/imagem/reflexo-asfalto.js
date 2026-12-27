import { MOLHADO } from '../ceu/nuvens.js';
import { passe, POS } from '../nucleo/passe.js';

export const mSSR = passe(
  `
    ${POS}${MOLHADO} uniform sampler2D tC;
    uniform mat4 vpA;
    uniform vec2 px;
    void main(){
      vec3 c=texture(tC,v).rgb;
      o=vec4(c,1.);
      float z=texture(uD0,v).r;
      if(z>.99999) return;
      vec3 P=pos(v);
      float D=via(P.xz).x;
      if(abs(D)>8.2) return;
      float hr=mapa(P.xz).x+.05;
      if(abs(P.y-hr)>.16) return;
      vec3 V=normalize(P-cameraPosition);
      float di=length(P-cameraPosition);
      vec2 w=agua2(P.xz,D);
      if(w.x<.03) return;
      w.y*=f_poc;
      float n0=ign(gl_FragCoord.xy),n1=ign(gl_FragCoord.yx+19.);
      float rg=mix(.075,.004,w.y);
      float a=n1*6.283,q=sqrt(-log(max(1.-n0*.96,.02)))*rg;
      vec2 rn=vec2(cos(a),sin(a))*q;
      float pt=smoothstep(45.,14.,di);
      if(f_ane*uChuva*pt>.01) rn+=uChuva*aneis(P.xz)*pt*.058*mix(.5,1.,w.y);
      vec3 N=normalize(vec3(rn.x,1.,rn.y));
      vec3 R=reflect(V,N);
      if(R.y<.004) R.y=.004;
      float F=.03+.97*pow(1.-sat(-dot(V,N)),mix(5.,3.6,uNoite));
      F*=mix(.85,1.,w.y);
      float t=.12*(1.+di*.05),h=0.;
      vec2 hu=vec2(0.);
      vec3 X=P+vec3(0.,.02,0.);
      float dt=t*(.6+n0);
      float s=dt;
      vec4 kX=vpA*vec4(X,1.),kR=vpA*vec4(R,0.);
      vec2 zw=vec2(uInvVP[2][3],uInvVP[3][3]);
      for(int i=0;i<34;i++){
        vec4 k=kX+kR*s;
        if(k.w<=0.) break;
        vec2 u=k.xy/k.w*.5+.5;
        if(u.x<0.||u.x>1.||u.y>1.||u.y<0.) break;
        float zs=textureLod(uD0,u,0.).r;
        float df=(k.w-1./((zs*2.-1.)*zw.x+zw.y))*length(X+R*s-cameraPosition)/k.w;
        if(df>0.&&zs<.99999){
          if(df<dt*1.6+.25){
            float lo=s-dt,hi=s;
            for(int j=0;j<4;j++){
              float m=(lo+hi)*.5;
              vec4 km=kX+kR*m;
              vec2 um=km.xy/km.w*.5+.5;
              if(km.w*((textureLod(uD0,um,0.).r*2.-1.)*zw.x+zw.y)>1.){hi=m;u=um;}
              else lo=m;
            }
            hu=u;
            h=1.;
          }
          break;
        }
        dt*=1.17;
        s+=dt;
      }
      vec2 b=abs(hu*2.-1.);
      h*=smoothstep(1.,.82,max(b.x,b.y));
      if(h>0.){
        vec3 r=textureLod(tC,hu,0.).rgb;
        r*=min(1.,(2.+7.*w.x)/max(max(r.r,max(r.g,r.b)),1e-4)*mix(1.,2.5,w.y));
        c=mix(c,c*(1.-F)*.75+r*F,h*mix(.62*w.x,1.,w.y));
      }
      o=vec4(c,1.);
    }
  `,
);
