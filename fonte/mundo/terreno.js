import { matCena } from './material-cena.js';
import { geo, rng } from '../nucleo/util.js';
import { bytes } from '../nucleo/mapa.js';

export function criarTerreno(M) {
  const { fixo, mundo, add } = M;
  // ---- partes fixas. Varandas, grades, telhas e mureta vazada são a geometria seletiva
  const mt = matCena('cena'),
    vols = [],
    TP = [],
    TC = [];
  const VOL = new Set([17, 18, 19]);
  for (const b of fixo.blocos) {
    const q = b.p,
      c = b.c,
      k = b.k,
      n = q.length / 3,
      p = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) p[i] = (q[i] / 65535) * b.e + b.o[i % 3];
    const sep = [[], []];
    const hx = mundo.hotel.o;
    for (let t = 0; t < n; t += 3) {
      if (k[t] === 0) {
        for (let i = 0; i < 9; i++) TP.push(p[t * 3 + i]);
        TC.push(c[t * 3], c[t * 3 + 1], c[t * 3 + 2]);
        continue;
      }
      const dh = Math.hypot(p[t * 3] - hx[0], p[t * 3 + 2] - hx[2]);
      sep[dh < 24 && (VOL.has(k[t]) || k[t] === 6) && p[t * 3 + 1] > 9 ? 1 : 0].push(t);
    }
    sep.forEach((L, j) => {
      if (!L.length) return;
      const P = new Float32Array(L.length * 9),
        C = new Uint8Array(L.length * 9),
        K = new Uint8Array(L.length * 3);
      L.forEach((t, i) => {
        P.set(p.subarray(t * 3, t * 3 + 9), i * 9);
        C.set(c.subarray(t * 3, t * 3 + 9), i * 9);
        K.set(k.subarray(t, t + 3), i * 3);
      });
      const o = add(geo(P, C, K), mt);
      if (j) vols.push(o);
    });
  }
  {
    // terreno facetado: cada triângulo guarda a sua cor e a sua inclinação, em ladrilhos de 85 m
    const B = new Map(),
      R2 = rng(41);
    for (let t = 0; t < TC.length / 3; t++) {
      const o = t * 9,
        k = Math.floor((TP[o] + TP[o + 3] + TP[o + 6]) / 255) * 1000 + Math.floor((TP[o + 2] + TP[o + 5] + TP[o + 8]) / 255);
      let L = B.get(k);
      if (!L) B.set(k, (L = []));
      L.push(t);
    }
    for (const L of B.values()) {
      const P = new Float32Array(L.length * 9),
        C = new Uint8Array(L.length * 9);
      L.forEach((t, i) => {
        const o = t * 9,
          ux = TP[o + 3] - TP[o],
          uy = TP[o + 4] - TP[o + 1],
          uz = TP[o + 5] - TP[o + 2],
          vx = TP[o + 6] - TP[o],
          vy = TP[o + 7] - TP[o + 1],
          vz = TP[o + 8] - TP[o + 2],
          ny = Math.abs(uz * vx - ux * vz) / (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) || 1),
          r = (TC[t * 3] / 255) ** 2,
          g = (TC[t * 3 + 1] / 255) ** 2,
          b = (TC[t * 3 + 2] / 255) ** 2,
          y = (TP[o + 1] + TP[o + 4] + TP[o + 7]) / 3,
          e = 0.9 + 0.2 * R2();
        let q;
        if (r > 0.3 && r > g * 1.2) q = [r * 1.06, g * 1.02, b * 0.92];
        else if (g > r) {
          const k = Math.floor(R2() * 3);
          q = k === 0 ? [r * 0.72, g * 0.98, b * 0.55] : k === 1 ? [r * 0.95, g * 1.12, b * 0.6] : [r * 1.22, g * 1.12, b * 0.62];
        } else {
          const k = ny > 0.72 ? 2 : ny > 0.45 ? 1 : 0;
          q = k === 2 ? [r * 1.12, g * 1.04, b * 0.92] : k === 1 ? [r * 1.02, g * 0.92, b * 0.8] : [r * 0.86, g * 0.74, b * 0.66];
          if (y > 60) q = q.map((v, j) => v * [0.94, 0.97, 1.06][j]);
        }
        for (let j = 0; j < 9; j++) {
          P[i * 9 + j] = TP[o + j];
          C[i * 9 + j] = Math.min(255, Math.sqrt(q[j % 3] * e) * 255);
        }
      });
      add(geo(P, C, new Uint8Array(L.length * 3)), mt);
    }
  }
  {
    const p = new Float32Array(bytes(mundo.longe.p).buffer),
      c = bytes(mundo.longe.c);
    const o = add(geo(p, c, new Uint8Array(p.length / 3)), mt, { sombra: false });
    o.frustumCulled = false;
  }
  Object.assign(M, { vols, mt });
}
