import * as THREE from 'three';
import { rng } from '../nucleo/util.js';

// espectro: a mesma soma de ondas, desenhada em texturas que se repetem
export function espectro(L, n, vento, amp, lmin, lmax, sem, esp) {
  const R = rng(sem),
    W = [],
    c = [];
  const dk = (2 * Math.PI) / L;
  const cand = [];
  for (let i = -40; i <= 40; i++)
    for (let j = -40; j <= 40; j++) {
      const k = Math.hypot(i, j) * dk,
        l = (2 * Math.PI) / k;
      if (!k || l < lmin || l > lmax) continue;
      const cs = (i * vento[0] + j * vento[1]) / Math.hypot(i, j);
      if (cs < 0.05) continue;
      cand.push([
        i,
        j,
        k,
        (Math.pow(cs, esp) * Math.exp(-1.1 * Math.pow((2 * Math.PI) / (lmax * 0.62) / k, 2))) / Math.pow(k, 2.0),
      ]);
    }
  let tot = cand.reduce((a, b) => a + b[3], 0);
  for (let q = 0; q < n; q++) {
    let u = ((q + R()) / n) * tot,
      i = 0;
    while (u > cand[i][3] && i < cand.length - 1) {
      u -= cand[i][3];
      i++;
    }
    const [a, b, k] = cand[i];
    W.push(new THREE.Vector4(a, b, 0, R() * 6.283));
    c.push(k);
  }
  const A = amp * Math.sqrt(2 / n);
  W.forEach((w, i) => {
    w.z = A * (0.6 + 0.8 * R()) * Math.pow(c[c.length >> 1] / c[i], 0.35);
  });
  return W;
}
