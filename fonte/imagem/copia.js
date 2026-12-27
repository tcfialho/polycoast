import * as THREE from 'three';
import { R } from '../nucleo/render.js';
import { passe } from '../nucleo/passe.js';
import { Q } from '../nucleo/estado.js';

export const mCopia = passe(
  'uniform sampler2D tC,uD0; void main(){ o=vec4(texture(tC,v).rgb,1.); gl_FragDepth=texture(uD0,v).r; }',
  {},
  { mat: { depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth } },
);
let copiaOk = 0;
export function copiaGL(cor) {
  if (!copiaOk) while (R.getContext().getError());
  const g = R.getContext(),
    p = R.properties,
    w = Q.T.w,
    h = Q.T.h;
  R.state.bindFramebuffer(g.DRAW_FRAMEBUFFER, p.get(Q.T.A).__webglFramebuffer);
  for (const [rt, bit] of [
    [cor, g.COLOR_BUFFER_BIT],
    [Q.T.S, g.DEPTH_BUFFER_BIT],
  ]) {
    R.state.bindFramebuffer(g.READ_FRAMEBUFFER, p.get(rt).__webglFramebuffer);
    g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, bit, g.NEAREST);
  }
  R.state.bindFramebuffer(g.READ_FRAMEBUFFER, p.get(Q.T.A).__webglFramebuffer);
  if (!copiaOk) {
    copiaOk = 1;
    if (g.getError()) Q.copiaRuim = true;
  }
}
