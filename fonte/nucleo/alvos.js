import * as THREE from 'three';
import { alvo } from './passe.js';
import { Q } from './estado.js';

// alvos
export function alvos(w, h, W, H) {
  if (Q.T && Q.T.W === W && Q.T.H === H) {
    ['S', 'B', 'A', 'ao', 'ao2', 'ref', 'vol', 'vh', 't0', 't1'].forEach(k => [].concat(Q.T[k]).forEach(q => q.dispose()));
  } else {
    if (Q.T)
      Object.values(Q.T)
        .flat()
        .forEach(t => t.dispose && t.dispose());
    Q.T = null;
  }
  const dt = () => {
    const d = new THREE.DepthTexture(w, h, THREE.FloatType);
    d.minFilter = d.magFilter = THREE.NearestFilter;
    return d;
  };
  const nb = 6,
    bl = [];
  if (!Q.T) for (let i = 0, a = W >> 1, b = H >> 1; i < nb; i++, a >>= 1, b >>= 1) bl.push(alvo(a, b));
  const fixos = Q.T || {
    hist: [0, 0, 0, 0].map(() => alvo(W, H)),
    dof: alvo(W / 2, H / 2),
    m1: alvo(W, H),
    loc: alvo(W >> 2, H >> 2),
    bl,
    up: bl.map(b => alvo(b.width, b.height)),
    fim: [alvo(W, H, { type: THREE.UnsignedByteType }), alvo(W, H, { type: THREE.UnsignedByteType })],
  };
  if (!Q.T) Q.histOk = [false, false];
  Q.T = {
    ...fixos,
    w,
    h,
    W,
    H,
    S: alvo(w, h, { depthBuffer: true, depthTexture: dt() }),
    B: alvo(w, h),
    A: alvo(w, h, { depthBuffer: true, depthTexture: dt() }),
    ao: alvo(w / 2, h / 2, { format: THREE.RGFormat }),
    ao2: alvo(w / 2, h / 2, { format: THREE.RedFormat }),
    ref: alvo(w / 2, h / 2, { depthBuffer: true }),
    vol: alvo(w / 2, h / 2),
    vh: [0, 1, 2, 3].map(() => alvo(w / 2, h / 2)),
    t0: alvo(w, h),
    t1: alvo(w, h),
  };
  Q.refOk = 0;
  Q.volOk = [0, 0];
}

export const expo = [0, 1].map(() => [alvo(1, 1), alvo(1, 1)]);
