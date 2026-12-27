// Capacete por dentro: forma da abertura.
export const CAPACETE = /* glsl */ `
  uniform float uCap,uTj;
  uniform vec2 uBal;
  float asp_(){ return px.y/px.x; }
  float abertura(vec2 p){
    float A=asp_(),ky=1.-2.*uTj,x=p.x/A;
    vec2 q=vec2(p.x,p.y+smoothstep(0.,.45,p.y)*.075*x*x);
    float bx=smoothstep(.0,-.45,p.y),nariz=bx*(.050*exp(-p.x*p.x/.55)-.030*x*x);
    vec2 b=vec2(A*.985,.900*ky);
    float R=mix(.40,.52,smoothstep(.35,-.35,p.y))*ky;
    vec2 k=abs(q)-b+R;
    return length(max(k,0.))+min(max(k.x,k.y),0.)-R+nariz;
  }
`;
// Desenho do capacete sobre a imagem c: vidro, bafo, riscos, tarja, borracha, forro e costura.
export const CAPACETE_COR = /* glsl */ `
  if(uCap>.5){
    float lon=smoothstep(-.34,0.,dc);
    vec3 fora=textureLod(tL,v0,0.).rgb;
    // vidro: fumê leve, reflexo que cresce na borda, bafo no frio da chuva
    c*=vec3(.945,.955,.965);
    c=mix(c,textureLod(tL,vec2(v0.x,1.-v0.y),0.).rgb*vec3(.80,.90,1.05),lon*lon*.13);
    float baf=smoothstep(-.52,-.02,dc)*smoothstep(.05,-.85,pc.y)*(.42+.30*sin(uT*1.55))*(.25+.75*uChuva)*smoothstep(.25,.65,texture(uR,pc*.21+vec2(0.,uT*.006)).r+.12);
    c=mix(c,fora*1.02,baf*.55);
    // riscos finos do uso, acesos só em volta do sol
    if(sp.z>.01){
      vec2 ds=(v0-sp.xy)*vec2(asp_(),1.);
      float rs=length(ds),an=atan(ds.y,ds.x);
      float ri=smoothstep(.70,.86,textureLod(uR,vec2(rs*9.+floor(an*7.)*.37,an*.21+floor(rs*22.)*.13),0.).g);
      c+=uSunC*ri*exp(-rs*5.5)*sp.z*.035*(1.-uChuva);
    }
    // tarja fumê no alto da viseira
    float tp=.900*(1.-2.*uTj)-.075*pow(pc.x/asp_(),2.)-pc.y;
    float fa=smoothstep(.150,.128,tp);
    c=mix(c,c*vec3(.10,.11,.13)+fora*.006,fa*.93);
    c+=fora*.05*smoothstep(.010,.0,abs(tp-.139))*(1.-smoothstep(-.03,0.,dc));
    // borracha de vedação e forro, iluminados pela cena que entra pelo outro lado
    c*=1.-.42*smoothstep(-.085,.0,dc);
    float cap=smoothstep(-.006,.010,dc);
    if(cap>0.){
      vec2 op=clamp(v0-nc*vec2(.42/asp_()*1.6,.42),.03,.97);
      vec3 luz=textureLod(tL,op,0.).rgb*.75+textureLod(tL,vec2(.5,.62),0.).rgb*.45;
      float bor=smoothstep(.052,.040,dc);
      float cur=(dc-.024)/.024;
      float alt=dot(nc,vec2(0.,1.));
      vec3 bo=vec3(.012,.012,.013)*(1.1-.5*cur)+vec3(.10)*pow(sat(1.-abs(cur+.30)*1.5),4.)*(.55+.45*sat(-alt));
      float df=dc-.052;
      vec2 tg=vec2(-nc.y,nc.x);
      float arc=abs(nc.x)>.5?pc.y:pc.x;
      float tr_=texture(uR,pc*2.3).r*.5+texture(uR,pc*5.7).g*.5;
      float gomo=.80+.20*cos(clamp((df-.02)/.16,0.,1.)*6.2832+3.1416);
      vec3 fo=vec3(.034,.035,.039)*(.62+.76*tr_)*gomo*(.55+.45*sat(-alt)+.25*sat(alt));
      float cos_=smoothstep(.0065,.0010,abs(df-.030))*smoothstep(.18,.36,abs(fract(arc*21.)-.5));
      fo=mix(fo,vec3(.26,.020,.018),cos_*.55);
      float vin=smoothstep(.012,.0,abs(df-.030));
      fo*=1.-.45*vin*(1.-cos_);
      fo*=exp(-df*2.2);
      vec3 ca=mix(fo*2.1,bo*1.5,bor)*(luz*4.2+uSunC*.012*(1.-uChuva));
      ca*=smoothstep(-.02,.06,df)*.35+.65+.35*bor;
      c=mix(c,ca,cap);
    }
  }
`;
