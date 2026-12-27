import * as THREE from 'three';
import { SOMNUV, MOLHADO } from '../ceu/nuvens.js';
import { MATO } from '../mundo/grama.js';
import { U, F } from './uniformes.js';
import { GLSL } from './glsl.js';

const LUZDIR =
  THREE.ShaderChunk.lights_fragment_begin.replace(
    'getDirectionalLightInfo( directionalLight, directLight );',
    'getDirectionalLightInfo( directionalLight, directLight ); directLight.color*=nuvSom(vW);',
  ) +
  `
    if(uLamp>.01){
      ivec2 pp=doisP(vW.xz);
      for(int j=0;j<2;j++){
        vec3 e=uPo[j==0?pp.x:pp.y]-vW;
        float q=dot(e,e);
        if(q<1156.){
          float l=sqrt(q),k=1.-pow(l/34.,4.);
          IncidentLight lp;
          lp.direction=normalize((viewMatrix*vec4(e,0.)).xyz);
          lp.color=vec3(1.,.434,.162)*uLamp*k*k/pow(l,1.7);
          lp.visible=true;
          RE_Direct(lp,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
        }
      }
    }
  `;
export function remendo(
  m,
  { vert = '', vpos = '', topo = '', topoV = '', cor = '', rug = '', nor = '', emi = '', luz = '', chave = '', u = {} },
) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, u);
    for (const k in F) s.uniforms['f_' + k] = F[k];
    const fl = Object.keys(F)
      .map(k => `uniform float f_${k};`)
      .join('');
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW,vNw; ${GLSL}${fl}\n${topoV}`)
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nmat4 IM=mat4(1.);\n#ifdef USE_INSTANCING\nIM=instanceMatrix;\n#endif\n' +
          vpos +
          '\nvW=(modelMatrix*IM*vec4(transformed,1.)).xyz; vNw=mat3(modelMatrix)*mat3(IM)*objectNormal;',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `
#include <common>
          varying vec3 vW,vNw;
          ${GLSL}${fl}${SOMNUV}${MOLHADO}${MATO} uniform mediump sampler2DArray uD,uN;
          vec3 dPx,dPy;
          struct Tx{vec3 c;vec3 n;float h;};
          void le(float l,vec2 uv,vec2 gx,vec2 gy,vec3 A,vec3 B,float w,inout Tx t){
            vec3 c=textureGrad(uD,vec3(uv,l),gx,gy).rgb;
            vec3 n=textureGrad(uN,vec3(uv,l),gx,gy).rgb;
            t.c+=w*c;
            t.n+=w*((n.r*2.-1.)*A-(n.g*2.-1.)*B);
            t.h+=w*n.b;
          }
          Tx plano(float l,vec3 P,float e){
            Tx t=Tx(vec3(0.),vec3(0.),0.);
            float q=smoothstep(.40,.60,textureLod(uR,P.xz*.021,0.).b+.3*(textureLod(uR,P.xz*.13,0.).r-.5));
            vec2 a=P.xz/e;
            if(q<.99) le(l,a,dPx.xz/e,dPy.xz/e,vec3(1,0,0),vec3(0,0,1),1.-q,t);
            if(q>.01){
              mat2 R=mat2(.8,.6,-.6,.8);
              le(l,R*a*.87+.31,R*dPx.xz/e*.87,R*dPy.xz/e*.87,vec3(.8,0,-.6),vec3(.6,0,.8),q,t);
            }
            return t;
          }
          Tx tri3(float l,vec3 P,vec3 N,float e){
            Tx t=Tx(vec3(0.),vec3(0.),0.);
            vec3 w=pow(abs(N),vec3(5.));
            w/=w.x+w.y+w.z;
            vec3 s=sign(N);
            if(w.x>.03) le(l,vec2(P.z,-P.y)/e,vec2(dPx.z,-dPx.y)/e,vec2(dPy.z,-dPy.y)/e,vec3(0,0,1),vec3(0,-1,0),w.x,t);
            if(w.y>.03) le(l,P.xz/e,dPx.xz/e,dPy.xz/e,vec3(1,0,0),vec3(0,0,1),w.y,t);
            if(w.z>.03) le(l,vec2(P.x,-P.y)/e,vec2(dPx.x,-dPx.y)/e,vec2(dPy.x,-dPy.y)/e,vec3(1,0,0),vec3(0,-1,0),w.z,t);
            return t;
          }
          vec3 vis(vec3 n){return normalize((viewMatrix*vec4(n,0.)).xyz);}
          ${topo}
        `,
      )
      .replace(
        '#include <map_fragment>',
        '#include <map_fragment>\nvec3 P=vW; dPx=dFdx(P); dPy=dFdy(P); vec3 Ng=normalize(vNw)*(gl_FrontFacing?1.:-1.); vec3 Nw=Ng; float rgh=roughness,mtl=metalness; vec3 emi=vec3(0.);\n' +
          cor,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + rug)
      .replace('#include <normal_fragment_maps>', nor)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + emi)
      .replace(
        '#include <opaque_fragment>',
        'outgoingLight=clamp(outgoingLight,vec3(0.),vec3(400.));\n#include <opaque_fragment>',
      )
      .replace('#include <lights_fragment_begin>', LUZDIR)
      .replace('#include <lights_fragment_end>', luz + '\n#include <lights_fragment_end>')
      .replace(
        '#include <aomap_fragment>',
        '#include <aomap_fragment>\n{ vec3 m1=uTb[0],m2=uTb[1],t1=uTb[2],t2=uTb[3]; float d1=dot(vW-m1,t1),d2=dot(m2-vW,t2); if(d1>-6.&&d2>-6.&&abs(via(vW.xz).x)<13.&&vW.y<max(m1.y,m2.y)+10.5){ vec3 nT=normalize(vNw); float ce=min(d1,d2); float f=mix(1.,.045,smoothstep(-5.,26.,ce)*.55+.45*smoothstep(-3.,7.,ce)); reflectedLight.indirectDiffuse*=f; reflectedLight.indirectSpecular*=f;\n#ifdef USE_CLEARCOAT\n clearcoatSpecularIndirect*=f;\n#endif\n float ld=mod(d2,8.)-4.; float lz=.35+.65*exp(-ld*ld*.10); lz*=mix(.55,1.,sat((vW.y-m2.y)*.12+.5)); reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.70,.40)*lz*mix(.17,.035,uNoite)*smoothstep(-4.,8.,ce); } }',
      );
  };
  m.customProgramCacheKey = () => chave;
  return m;
}
