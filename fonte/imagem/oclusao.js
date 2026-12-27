import { passe, POS } from '../nucleo/passe.js';

export const mAO = passe(`
  ${POS} uniform float uQual;
  uniform vec2 px;
  uniform float foc;
  void main(){
    float z=textureLod(uD0,v,0.).r;
    if(z>.99999){o=vec4(1.,6e4,0.,1.);return;}
    vec3 P=pos(v),V=normalize(cameraPosition-P);
    vec3 a=pos(v+vec2(px.x,0.))-P,b=P-pos(v-vec2(px.x,0.)),c=pos(v+vec2(0.,px.y))-P,d=P-pos(v-vec2(0.,px.y));
    vec3 N=normalize(cross(dot(a,a)<dot(b,b)?a:b,dot(c,c)<dot(d,d)?c:d));
    float di=length(cameraPosition-P);
    float Rw=mix(1.1,3.6,sat(di/40.));
    float rp=min(Rw*foc/di,.16);
    float n0=ign(gl_FragCoord.xy),n1=ign(gl_FragCoord.yx+37.);
    float vis=0.;
    float NS=uQual>.5?1.:3.;
    for(int s=0;s<3;s++){
      if(float(s)>=NS) break;
      float an=(float(s)+n0)*3.14159/NS;
      vec2 dr=vec2(cos(an),sin(an));
      vec2 h=vec2(-1.);
      vec3 Dp=normalize((vec4(dr.x,dr.y,0.,0.)*viewMatrix).xyz);
      vec3 oD=Dp-dot(Dp,V)*V;
      vec3 ax=normalize(cross(Dp,V));
      vec3 pN=N-ax*dot(N,ax);
      float pl=length(pN)+1e-5;
      float sg=sign(dot(oD,pN));
      float cn=sat(dot(pN,V)/pl);
      float g=sg*acos(cn);
      for(int i=0;i<6;i++){
        float t=(float(i)+n1)/6.;
        t=t*t*rp+px.x*1.5;
        vec2 of=dr*t*vec2(px.x/px.y,1.);
        for(int k=0;k<2;k++){
          vec3 e=pos(v+(k==0?of:-of))-P;
          float l=length(e);
          float w=sat(1.6-1.6*l/Rw);
          float ch=mix(-1.,dot(e/l,V),w);
          if(k==0) h.x=max(h.x,ch);
          else h.y=max(h.y,ch);
        }
      }
      float h1=g+min(acos(clamp(h.x,-1.,1.))-g,1.5708), h0=g+max(-acos(clamp(h.y,-1.,1.))-g,-1.5708);
      vis+=pl*.25*((cn+2.*h0*sin(g)-cos(2.*h0-g))+(cn+2.*h1*sin(g)-cos(2.*h1-g)));
    }
    o=vec4(clamp(vis/NS,.03,1.),di,0.,1.);
  }
`);
export const mAOb = passe(
  `
    uniform mat4 uInvVP;
    uniform sampler2D tA;
    uniform vec2 px;
    vec3 raio(vec2 q){ vec4 p=uInvVP*vec4(q*2.-1.,1.,1.); return p.xyz/p.w-cameraPosition; }
    void main(){
      float di=textureLod(tA,v,0.).g;
      if(di>5e4){o=vec4(1.);return;}
      vec3 r0=raio(v),rx=raio(v+vec2(px.x,0.))-r0,ry=raio(v+vec2(0.,px.y))-r0,P=normalize(r0)*di;
      float w=0.,s=0.;
      for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
        vec2 a=textureLod(tA,v+vec2(x,y)*px,0.).rg;
        vec3 e=normalize(r0+rx*float(x)+ry*float(y))*a.g-P;
        float k=exp(-dot(e,e)/(.02+di*di*.0006));
        s+=k*a.r;
        w+=k;
      }
      o=vec4(s/max(w,1e-4));
    }
  `,
);
export const mAOa = passe(
  `
    uniform sampler2D tC,tA,uD0;
    void main(){
      vec3 c=texture(tC,v).rgb;
      float z=texture(uD0,v).r;
      float a=z>.99999?1.:texture(tA,v).r;
      vec3 al=sat(c/(dot(c,vec3(.33))+.05))*.6;
      vec3 m=max(vec3(a),((a*(2.04*al-.33)-4.79*al+.64)*a+2.75*al+.69)*a);
      float l=dot(c,vec3(.2126,.7152,.0722));
      float dir=smoothstep(.35,1.6,l/max(dot(uCeuC,vec3(.33))*.318,1e-3));
      o=vec4(c*mix(vec3(1.),mix(m*m,m,dir*.65),f_ao),1.);
    }
  `,
);
