import * as THREE from 'three';
import { U } from '../nucleo/uniformes.js';
import { espectro } from '../mundo/espectro.js';
import { HF } from '../nucleo/render.js';
import { passe, roda } from '../nucleo/passe.js';
import { Q } from '../nucleo/estado.js';

const NW = 40,
  ESP = [
    espectro(113, NW, [-0.97, -0.22], 0.3, 9, 100, 4, 3),
    espectro(29.3, NW, [-0.9, -0.43], 0.062, 1.9, 9, 5, 1.6),
    espectro(6.7, NW, [-0.88, -0.47], 0.0085, 0.22, 1.9, 6, 0.8),
  ],
  LCs = [113, 29.3, 6.7],
  CH = [1.15, 1.05, 0.6];
const ondaRT = LCs.map(
  () =>
    new THREE.WebGLRenderTarget(256, 256, {
      count: 2,
      type: HF,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      generateMipmaps: true,
      depthBuffer: false,
      anisotropy: 8,
    }),
);
const mOnda = passe(
  `
    uniform vec4 WA[${NW}],WB[${NW}];
    uniform float WC[${NW}];
    void main(){
      vec3 D=vec3(0.),S=vec3(0.);
      for(int i=0;i<${NW};i++){
        vec4 a=WA[i],b=WB[i];
        float t=dot(a.xy,v)+a.z,s=sin(t),c=cos(t);
        D+=vec3(b.x*s,a.w*c,b.y*s);
        S+=vec3(b.zw*s,WC[i]*c);
      }
      o0=vec4(D,1.);
      o1=vec4(S,1.);
    }
  `,
  {},
  { outs: 'layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;' },
);
// o que não muda por texel sai pronto da CPU: só a fase anda com o tempo
const ONDAS = ESP.map((W, n) => {
  const dk = (2 * Math.PI) / LCs[n],
    ch = CH[n],
    q = W.map(w => {
      const x = w.x * dk,
        y = w.y * dk,
        k = Math.hypot(x, y);
      return {
        w,
        om: Math.sqrt(9.81 * k),
        b: new THREE.Vector4((-x / k) * w.z * ch, (-y / k) * w.z * ch, -x * w.z, -y * w.z),
        c: k * w.z * ch,
      };
    });
  return {
    q,
    WA: q.map(o => new THREE.Vector4(o.w.x * 2 * Math.PI, o.w.y * 2 * Math.PI, 0, o.w.z)),
    WB: q.map(o => o.b),
    WC: q.map(o => o.c),
  };
});
export function ondas() {
  for (let i = 0; i < 3; i++) {
    const O = ONDAS[i],
      t = U.uT.value;
    O.WA.forEach((a, n) => {
      a.z = (O.q[n].w.w - O.q[n].om * t) % (2 * Math.PI);
    });
    roda(mOnda, ondaRT[i], { WA: O.WA, WB: O.WB, WC: O.WC });
    Q.mundo.uW['uC' + i].value = ondaRT[i].textures[0];
    Q.mundo.uW['uS' + i].value = ondaRT[i].textures[1];
  }
}
