import * as THREE from 'three';
import { geo } from '../nucleo/util.js';

export function criarMarcos(M) {
  const { cena, add, mt } = M;
  // ---- marcos: roda-gigante sobre a água e balões
  const marcos = (() => {
    const forma = () => {
      const f = {
        P: [],
        C: [],
        K: [],
        tri(a, b, c, cor, k) {
          f.P.push(...a, ...b, ...c);
          for (let i = 0; i < 3; i++) {
            f.C.push(...cor.map(v => Math.round(Math.sqrt(Math.min(1, v)) * 255)));
            f.K.push(k);
          }
        },
        quad(a, b, c, d, cor, k = 5) {
          f.tri(a, b, c, cor, k);
          f.tri(a, c, d, cor, k);
        },
        barra(a, b, l, cor, k = 5) {
          const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize(),
            u = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0),
            s = new THREE.Vector3()
              .crossVectors(d, u)
              .normalize()
              .multiplyScalar(l / 2),
            v = new THREE.Vector3()
              .crossVectors(s, d)
              .normalize()
              .multiplyScalar(l / 2),
            r = p =>
              [
                [1, 1],
                [-1, 1],
                [-1, -1],
                [1, -1],
              ].map(([i, j]) => [p[0] + s.x * i + v.x * j, p[1] + s.y * i + v.y * j, p[2] + s.z * i + v.z * j]),
            A = r(a),
            B = r(b);
          for (let i = 0; i < 4; i++) f.quad(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], cor, k);
        },
        malha(pai) {
          return add(geo(new Float32Array(f.P), new Uint8Array(f.C), new Uint8Array(f.K)), mt, { pai });
        },
      };
      return f;
    };
    const COR5 = [
        [0.7, 0.035, 0.025],
        [0.9, 0.5, 0.02],
        [0.02, 0.33, 0.32],
        [0.05, 0.12, 0.6],
        [0.82, 0.22, 0.02],
        [0.86, 0.84, 0.78],
      ],
      BR = [0.82, 0.82, 0.8],
      CZ = [0.3, 0.32, 0.34];
    // roda
    const G = new THREE.Group(),
      base = forma(),
      X = 196,
      Z = -352,
      RR = 25,
      HC = 33;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832,
        b = ((i + 1) / 12) * 6.2832,
        r = 17,
        p = (q, y, e = r) => [Math.cos(q) * e, y, Math.sin(q) * e];
      base.tri([0, 2.6, 0], p(b, 2.6), p(a, 2.6), [0.62, 0.52, 0.4], 5);
      base.quad(p(a, 2.6), p(b, 2.6), p(b, 1.5), p(a, 1.5), i % 2 ? COR5[0] : BR);
      base.barra(p(a, 1.6, 15), p(a, -9, 15), 0.9, CZ);
      base.barra(p(a, 2.6, 16.6), p(a, 3.7, 16.6), 0.14, BR);
      base.barra(p(a, 3.6, 16.6), p(b, 3.6, 16.6), 0.12, BR);
    }
    for (const s of [1, -1]) for (const q of [1, -1]) base.barra([q * 10.5, 2.6, s * 4.6], [0, HC, s * 2.2], 1.05, BR);
    base.barra([0, HC, -2.8], [0, HC, 2.8], 2.0, COR5[0]);
    for (const [x, z, c] of [
      [-10, 8, 0],
      [10, 8, 2],
      [-9, -9, 1],
    ]) {
      for (let i = 0; i < 4; i++) {
        const p = [
            [-2, -2],
            [2, -2],
            [2, 2],
            [-2, 2],
          ],
          a = p[i],
          b = p[(i + 1) % 4];
        base.quad([x + a[0], 2.6, z + a[1]], [x + a[0], 5, z + a[1]], [x + b[0], 5, z + b[1]], [x + b[0], 2.6, z + b[1]], BR);
        base.tri(
          [x + a[0] * 1.35, 4.9, z + a[1] * 1.35],
          [x, 7.6, z],
          [x + b[0] * 1.35, 4.9, z + b[1] * 1.35],
          i % 2 ? BR : COR5[c],
          5,
        );
      }
    }
    base.malha(G);
    const roda = new THREE.Group(),
      ro = forma(),
      N = 20;
    for (const s of [1.7, -1.7])
      for (let i = 0; i < N; i++) {
        const a = (i / N) * 6.2832,
          b = ((i + 1) / N) * 6.2832,
          p = (q, r) => [Math.cos(q) * r, Math.sin(q) * r, s];
        ro.barra(p(a, RR), p(b, RR), 0.74, i % 4 < 2 ? COR5[0] : BR);
        ro.barra(p(a, RR * 0.72), p(b, RR * 0.72), 0.2, CZ);
        if (i % 2 === 0) ro.barra([0, 0, s * 0.7], p(a, RR), 0.36, BR);
        ro.barra(p(a, RR * 0.72), p(b, RR), 0.14, CZ);
        const q = p(a, RR + 0.1);
        for (const e of [-0.16])
          ro.quad(
            [q[0] - 0.3, q[1] - 0.3, s * 1.14],
            [q[0] + 0.3, q[1] - 0.3, s * 1.14],
            [q[0] + 0.3, q[1] + 0.3, s * 1.14],
            [q[0] - 0.3, q[1] + 0.3, s * 1.14],
            COR5[i % 5],
            28,
          );
      }
    for (let i = 0; i < N; i += 2) {
      const a = (i / N) * 6.2832;
      ro.barra([Math.cos(a) * RR, Math.sin(a) * RR, -1.7], [Math.cos(a) * RR, Math.sin(a) * RR, 1.7], 0.22, CZ);
    }
    ro.malha(roda);
    roda.position.set(0, HC, 0);
    G.add(roda);
    const cabs = [];
    for (let i = 0; i < N; i += 2) {
      const c = forma(),
        k = COR5[(i / 2) % 5],
        n = 8,
        r = (y, e) => Array.from({ length: n }, (_, j) => [Math.cos((j / n) * 6.2832) * e, y, Math.sin((j / n) * 6.2832) * e]),
        L = [
          [-3.9, 1.1],
          [-3.5, 1.75],
          [-2.3, 1.9],
          [-1.0, 1.75],
          [-0.25, 0.6],
        ].map(([y, e]) => r(y, e));
      for (let u = 0; u < 4; u++)
        for (let j = 0; j < n; j++)
          c.quad(L[u][j], L[u + 1][j], L[u + 1][(j + 1) % n], L[u][(j + 1) % n], u === 2 ? [0.1, 0.2, 0.26] : k, u === 2 ? 9 : 5);
      const g = new THREE.Group();
      c.malha(g);
      G.add(g);
      cabs.push([g, (i / N) * 6.2832]);
    }
    G.position.set(X, 0, Z);
    G.rotation.y = -0.42;
    cena.add(G);
    // balões
    const bal = [
      [120, 96, -470, 0],
      [262, 74, -470, 2],
      [60, 128, -250, 3],
      [318, 112, -330, 1],
    ].map(([x, y, z, c], q) => {
      const f = forma(),
        n = 14,
        pf = [
          [-9.2, 1.0],
          [-7.2, 2.6],
          [-3.6, 5.6],
          [0.4, 7.2],
          [3.8, 6.6],
          [6.4, 4.2],
          [7.6, 0],
        ];
      for (let u = 0; u < pf.length - 1; u++)
        for (let j = 0; j < n; j++) {
          const p = (k, i) => [Math.cos((i / n) * 6.2832) * pf[k][1], pf[k][0], Math.sin((i / n) * 6.2832) * pf[k][1]],
            cr = u === 2 ? BR : j % 2 ? COR5[c] : COR5[(c + 1 + q) % 6];
          f.quad(p(u, j), p(u + 1, j), p(u + 1, j + 1), p(u, j + 1), cr);
        }
      for (let i = 0; i < 4; i++) {
        const a = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ][i],
          b = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ][(i + 1) % 4];
        f.quad([a[0], -13.6, a[1]], [a[0], -12.1, a[1]], [b[0], -12.1, b[1]], [b[0], -13.6, b[1]], [0.36, 0.21, 0.1]);
        f.barra([a[0], -12.1, a[1]], [a[0] * 0.8, -9.2, a[1] * 0.8], 0.07, CZ);
      }
      const g = new THREE.Group();
      f.malha(g);
      cena.add(g);
      return { g, x, y, z, q };
    });
    return t => {
      roda.rotation.z = t * 0.085;
      for (const [g, a] of cabs) {
        const q = a + t * 0.085;
        g.position.set(Math.cos(q) * RR, HC + Math.sin(q) * RR, 0);
        g.rotation.z = 0.06 * Math.sin(t * 0.9 + a * 3);
      }
      for (const b of bal) {
        b.g.position.set(
          b.x + 26 * Math.sin(t * 0.021 + b.q * 2),
          b.y + 5 * Math.sin(t * 0.09 + b.q),
          b.z + 20 * Math.cos(t * 0.017 + b.q),
        );
        b.g.rotation.y = t * 0.05 + b.q;
      }
    };
  })();
  Object.assign(M, { marcos });
}
