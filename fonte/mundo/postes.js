import { NL, pista, O, T } from '../nucleo/mapa.js';
import { U } from '../nucleo/uniformes.js';
import * as THREE from 'three';

export function criarPostes(M) {
  const { mundo } = M;
  // ---- luzes dos postes: as quatro mais próximas da câmera
  const bulbos = [];
  for (let s = 8; s < NL * 2 - 6; s += 26)
    if (!(s > mundo.tun[0] - 4 && s < mundo.tun[1] + 4)) bulbos.push(pista(s, -8.6, 7.6).p);
  bulbos.length = Math.min(bulbos.length, 40);
  bulbos.forEach((b, i) => U.uPo.value[i].copy(b));
  {
    const A = 284,
      B = 387,
      q = new Uint8Array(A * B * 4);
    for (let j = 0; j < B; j++)
      for (let i = 0; i < A; i++) {
        const x = O[0] + ((i + 0.5) / A) * T[0],
          z = O[1] + ((j + 0.5) / B) * T[1];
        let a = 0,
          b = 0,
          da = 1e9,
          db = 1e9;
        for (let n = 0; n < bulbos.length; n++) {
          const d = (bulbos[n].x - x) ** 2 + (bulbos[n].z - z) ** 2;
          if (d < da) {
            b = a;
            db = da;
            a = n;
            da = d;
          } else if (d < db) {
            b = n;
            db = d;
          }
        }
        q[(j * A + i) * 4] = a;
        q[(j * A + i) * 4 + 1] = b;
      }
    U.uLI.value = new THREE.DataTexture(q, A, B);
    U.uLI.value.needsUpdate = true;
    const p = s => pista(s).p,
      V4 = U.uTb.value;
    V4[0].copy(p(150));
    V4[1].copy(p(232));
    V4[2].copy(p(156)).sub(V4[0]).normalize();
    V4[3].copy(V4[1]).sub(p(226)).normalize();
  }
  // os insetos usam os seis postes mais próximos da câmera
  const LB = bulbos.map(b => ({ d: 0, b })),
    ordenaPostes = cam => {
      for (const o of LB) o.d = o.b.distanceToSquared(cam.position);
      LB.sort((a, b) => a.d - b.d);
      M.uBu.value.forEach((v, i) => v.copy(LB[i].b));
    };
  Object.assign(M, { ordenaPostes });
}
