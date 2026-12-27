import { passe, POS } from '../nucleo/passe.js';
import { CAR } from './antisserrilhado.js';

export const mDof = passe(
  `
    ${POS} uniform sampler2D tC;
    uniform vec2 px;
    uniform float uQual,foco,abre;
    float coc(vec2 q){ float d=length(pos(q)-cameraPosition); return clamp(abre*(d-foco)/max(d,.01),-1.,1.); }
    void main(){
      float c0=coc(v);
      vec3 s=textureLod(tC,v,0.).rgb;
      float w=1.,cm=abs(c0);
      float an=ig0(gl_FragCoord.xy)*6.283;
      {
        float mc=abs(c0);
        for(int i=0;i<6;i++){
          float a=float(i)*1.047+.4;
          mc=max(mc,abs(coc(v+vec2(cos(a),sin(a)*px.y/px.x)*(i%2==0?.0145:.007))));
        }
        if(mc<.05){ o=vec4(s,0.); return; }
      }
      float ND=44.-15.*uQual;
      for(int i=1;i<44;i++){
        if(float(i)>=ND) break;
        float r=sqrt(float(i)/ND);
        float a=float(i)*2.39996+an;
        vec2 q=v+vec2(cos(a),sin(a)*px.y/px.x)*r*.0155;
        float c=coc(q);
        float al=abs(c);
        if(c>c0) al=min(al,abs(c0)*1.3);
        float k=smoothstep(r-.12,r+.05,al);
        vec3 t=min(textureLod(tC,q,0.).rgb,vec3(30.));
        s+=t*k;
        w+=k;
        cm=max(cm,k*al);
      }
      o=vec4(s/w,smoothstep(.05,.22,max(abs(c0),cm*step(c0,.0))));
    }
  `,
);
export const mMot = passe(
  `
    ${POS}${CAR} uniform sampler2D tC,tD;
    uniform mat4 ant,cur;
    uniform float forca;
    void main(){
      vec4 d=texture(tD,v);
      vec3 c=mix(texture(tC,v).rgb,d.rgb,d.a*f_dof);
      vec3 P=pos(v);
      vec4 h=ant*vec4(antes(P),1.);
      vec4 a0=cur*vec4(P,1.);
      vec2 ve=(a0.xy/a0.w-h.xy/h.w)*.5*forca*f_mot;
      float l=length(ve);
      ve*=min(1.,.045/max(l,1e-5));
      if(l>.0008){
        float n=ig0(gl_FragCoord.xy)-.5;
        vec3 s=c;
        float w=1.,N=clamp(ceil(length(ve*vec2(textureSize(tC,0)))/1.5),5.,12.);
        for(int i=0;i<12;i++){
          if(float(i)>=N) break;
          vec2 q=v+ve*((float(i)+n+.5)/N-.5);
          vec4 e=textureLod(tD,q,0.);
          s+=mix(textureLod(tC,q,0.).rgb,e.rgb,e.a*f_dof);
          w++;
        }
        c=s/w;
      }
      o=vec4(c,1.);
    }
  `,
);
