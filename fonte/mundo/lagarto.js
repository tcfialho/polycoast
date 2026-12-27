import * as THREE from 'three';
import { remendo } from '../nucleo/material.js';
import { altura } from '../nucleo/mapa.js';
import { U } from '../nucleo/uniformes.js';

export function criarLagarto(M) {
  const { cena } = M;
  // ---- lagarto: corpo afinado, cauda comprida e quatro patas, com a curva do corpo feita no shader
  const lag = (() => {
    const P = [],
      C = [],
      v = [],
      N = 7,
      A = [
        [-0.62, 0.006, 0.03],
        [-0.46, 0.013, 0.036],
        [-0.3, 0.024, 0.045],
        [-0.16, 0.046, 0.06],
        [-0.02, 0.064, 0.074],
        [0.12, 0.058, 0.076],
        [0.22, 0.034, 0.074],
        [0.3, 0.046, 0.08],
        [0.38, 0.034, 0.07],
        [0.45, 0.01, 0.058],
      ];
    A.forEach(([z, r, y], j) => {
      for (let i = 0; i < N; i++) {
        const q = (i / N) * 6.2832 + 0.45;
        v.push([Math.cos(q) * r * 1.25, y + Math.sin(q) * r * 0.72, z]);
      }
    });
    const cor = (y, j) => (y < 0.05 ? [0.62, 0.58, 0.26] : j % 2 ? [0.13, 0.3, 0.06] : [0.34, 0.46, 0.08]),
      t = (a, b, c, k) => {
        P.push(...a, ...b, ...c);
        for (let i = 0; i < 3; i++) C.push(...k);
      };
    for (let j = 0; j < A.length - 1; j++)
      for (let i = 0; i < N; i++) {
        const a = v[j * N + i],
          b = v[j * N + ((i + 1) % N)],
          c = v[(j + 1) * N + i],
          d = v[(j + 1) * N + ((i + 1) % N)],
          k = cor((a[1] + d[1]) / 2 - 0.02, j);
        t(a, b, c, k);
        t(b, d, c, k);
      }
    for (const [z, sx] of [
      [0.17, 1],
      [0.17, -1],
      [-0.1, 1],
      [-0.1, -1],
    ]) {
      const a = [sx * 0.06, 0.07, z - 0.022],
        b = [sx * 0.06, 0.07, z + 0.026],
        c = [sx * 0.17, 0.085, z + 0.02],
        d = [sx * 0.19, 0.0, z + 0.055],
        e = [sx * 0.15, 0.06, z - 0.01];
      t(a, b, c, [0.12, 0.19, 0.05]);
      t(a, c, e, [0.12, 0.19, 0.05]);
      t(e, c, d, [0.16, 0.22, 0.06]);
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    G.computeVertexNormals();
    const q = new THREE.Mesh(
      G,
      remendo(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55 }), {
        chave: 'lagarto',
        topoV: 'uniform float uBv;',
        vpos: `
          float pe=step(.10,abs(position.x));
          transformed.x+=sin(uT*17.-position.z*8.5)*(.018+.075*smoothstep(.1,-.6,position.z))*uBv;
          transformed.z+=pe*sin(uT*17.+sign(position.x)*1.57+step(0.,position.z)*3.14)*.075*uBv;
          transformed.y+=pe*.03*uBv*max(0.,cos(uT*17.+sign(position.x)*1.57+step(0.,position.z)*3.14));
        `,
      }),
    );
    q.castShadow = true;
    q.frustumCulled = false;
    q.scale.setScalar(2.1);
    cena.add(q);
    return q;
  })();
  let lagX = null;
  const LP = [
    [6.1, -399.6],
    [9.4, -399.4],
  ];
  const bicho = () => {
    lk = lagX = 0;
    lv = 1;
    lesp = 0.4;
    lang = null;
  };
  let lT = 0,
    lk = 0,
    lv = 1,
    lesp = 1.5,
    lang = null;
  const lDir = new THREE.Vector3();
  const andaLag = t => {
    const dt = Math.min(0.05, Math.max(0, t - lT));
    lT = t;
    const [a, b] = LP,
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let vel = 0;
    if (lesp > 0) lesp -= dt;
    else {
      const f = (lk * 3.0) % 1;
      vel = f < 0.72 ? 1 : 0.0;
      if (vel) lk += (lv * dt * 1.25) / L;
      else {
        lesp = 0.9 + 0.6 * Math.abs(Math.sin(lk * 40));
        lk += (lv * 0.3) / 3;
      }
      if (lk > 1 || lk < 0) {
        lk = Math.min(1, Math.max(0, lk));
        lv = -lv;
        lesp = 3.2;
      }
    }
    lagX ??= lk;
    const alvo = Math.max(0, Math.min(1, lk));
    const pa = lagX;
    lagX += Math.max((-dt * 1.7) / L, Math.min((dt * 1.7) / L, alvo - lagX));
    const mv = Math.abs(lagX - pa) > 1e-6 ? 1 : 0,
      px = a[0] + (b[0] - a[0]) * lagX,
      pz = a[1] + (b[1] - a[1]) * lagX,
      al = Math.atan2((b[0] - a[0]) * lv, (b[1] - a[1]) * lv);
    lang ??= al;
    let da = al - lang;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    lang += Math.max(-dt * 3.2, Math.min(dt * 3.2, da));
    const dx = Math.sin(lang),
      dz = Math.cos(lang),
      n = new THREE.Vector3(
        altura(px - 0.4, pz) - altura(px + 0.4, pz),
        0.8,
        altura(px, pz - 0.4) - altura(px, pz + 0.4),
      ).normalize(),
      fz = lDir.set(dx, 0, dz);
    fz.addScaledVector(n, -fz.dot(n)).normalize();
    lag.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(n, fz), n, fz));
    lag.position.set(px, altura(px, pz) + 0.07, pz);
    U.uBv.value += ((mv || Math.abs(da) > 0.1 ? 1 : 0) - U.uBv.value) * 0.2;
    U.uBi.value.set(px, pz, (b[0] - a[0]) / L, (b[1] - a[1]) / L);
  };
  Object.assign(M, { andaLag, bicho });
}
