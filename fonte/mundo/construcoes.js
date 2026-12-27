import { rng, geo } from '../nucleo/util.js';
import { pista } from '../nucleo/mapa.js';
import * as THREE from 'three';
import { remendo } from '../nucleo/material.js';

export function criarConstrucoes(M) {
  const { cena, add, mt } = M;
  // ---- casas, arquibancada, bandeiras e alambrado, em poucos planos
  {
    const f = {
        P: [],
        C: [],
        K: [],
        tri(a, b, c, cor, k) {
          f.P.push(...a, ...b, ...c);
          for (let i = 0; i < 3; i++) {
            f.C.push(...cor.map(v => Math.round(Math.sqrt(v) * 255)));
            f.K.push(k);
          }
        },
        quad(a, b, c, d, cor, k = 27) {
          f.tri(a, b, c, cor, k);
          f.tri(a, c, d, cor, k);
        },
        caixa(M, x0, x1, y0, y1, z0, z1, cor, k = 27) {
          const p = (x, y, z) => M(x, y, z),
            A = [
              p(x0, y0, z0),
              p(x1, y0, z0),
              p(x1, y0, z1),
              p(x0, y0, z1),
              p(x0, y1, z0),
              p(x1, y1, z0),
              p(x1, y1, z1),
              p(x0, y1, z1),
            ];
          f.quad(A[4], A[7], A[6], A[5], cor, k);
          f.quad(A[0], A[4], A[5], A[1], cor, k);
          f.quad(A[1], A[5], A[6], A[2], cor, k);
          f.quad(A[2], A[6], A[7], A[3], cor, k);
          f.quad(A[3], A[7], A[4], A[0], cor, k);
        },
      },
      RC = rng(9);
    const CZP = [0.3, 0.31, 0.32],
      TEL = [
        [0.6, 0.17, 0.065],
        [0.52, 0.13, 0.05],
        [0.66, 0.22, 0.09],
      ],
      MAD = [0.2, 0.11, 0.06],
      BR = [0.8, 0.76, 0.66];
    for (const [cx, cz, ax, az, a, b, y0, y1, jy0, pr] of [
      [-11.3, -106.6, -0.411, 0.912, 6.2, 7.1, 30.2, 39.1, 35.6, [0.05, 0.33, 0.32]],
      [-50, 208, 1, 0, 6.2, 6.1, 21.2, 30.1, 26.6, [0.62, 0.16, 0.07]],
      [43.8, -273, 0.965, -0.262, 6.2, 7.0, 32.2, 41.3, 37.6, [0.05, 0.33, 0.32]],
      [30.1, -189.5, -0.399, 0.917, 6.7, 7.9, 29.8, 38.3, 35.2, [0.7, 0.36, 0.08]],
    ]) {
      const M = (u, y, v) => [cx + ax * u - az * v, y, cz + az * u + ax * v],
        A = a + 1.1,
        B = b + 1.1,
        H = y1 + 3.1,
        cume = Math.max(0, B - A * 0.92),
        n = 5;
      for (let i = 0; i < n; i++) {
        const p = q => [A * (1 - q), y1 + 0.02 + (H - y1) * q, B + (cume - B) * q],
          [a0, h0, b0] = p(i / n),
          [a1, h1, b1] = p((i + 1) / n),
          dg = 0.1,
          c = () => TEL[Math.floor(RC() * 3)];
        for (const s of [1, -1]) {
          f.quad(M(s * a0, h0, -b0), M(s * a1, h1 - dg, -b1), M(s * a1, h1 - dg, b1), M(s * a0, h0, b0), c());
          f.quad(M(-a0, h0, s * b0), M(-a1, h1 - dg, s * b1), M(a1, h1 - dg, s * b1), M(a0, h0, s * b0), c());
          if (i < n - 1) {
            f.quad(M(s * a1, h1 - dg, -b1), M(s * a1, h1, -b1), M(s * a1, h1, b1), M(s * a1, h1 - dg, b1), [0.34, 0.08, 0.03]);
            f.quad(M(-a1, h1 - dg, s * b1), M(-a1, h1, s * b1), M(a1, h1, s * b1), M(a1, h1 - dg, s * b1), [0.34, 0.08, 0.03]);
          }
        }
      }
      f.caixa(M, -A, A, y1 - 0.16, y1 + 0.04, -B, B, BR);
      f.caixa(M, a * 0.35, a * 0.35 + 1.0, H - 2.2, H + 0.9, -b * 0.3, -b * 0.3 + 1.0, [0.55, 0.24, 0.13]);
      // barrado, faixa de cor e varanda voltada para o mar
      f.caixa(M, -a - 0.06, a + 0.06, y0, jy0 - 2.3, -b - 0.06, b + 0.06, [0.46, 0.38, 0.3]);
      f.caixa(M, -a - 0.04, a + 0.04, jy0 - 0.75, jy0 - 0.45, -b - 0.04, b + 0.04, pr);
      for (const s of [1, -1]) {
        f.caixa(M, s > 0 ? a : -a - 2.2, s > 0 ? a + 2.2 : -a, jy0 - 1.75, jy0 - 1.55, -b * 0.8, b * 0.8, BR);
        for (let q = -4; q <= 4; q++)
          f.caixa(
            M,
            s * (a + 2.12) - 0.06,
            s * (a + 2.12) + 0.06,
            jy0 - 1.55,
            jy0 - 0.65,
            q * b * 0.2 - 0.05,
            q * b * 0.2 + 0.05,
            MAD,
            6,
          );
        f.caixa(M, s * (a + 2.12) - 0.08, s * (a + 2.12) + 0.08, jy0 - 0.65, jy0 - 0.52, -b * 0.8, b * 0.8, MAD, 5);
        for (const q of [-1, 1])
          f.caixa(M, s * (a + 1.95) - 0.09, s * (a + 1.95) + 0.09, y0, jy0 - 1.7, q * b * 0.74 - 0.09, q * b * 0.74 + 0.09, BR);
      }
    }
    const EM = (s, d) => {
      const p = pista(s, d),
        t = p.t;
      return (x, y, z) => [p.p.x + t.x * x - t.z * z, p.p.y + y, p.p.z + t.z * x + t.x * z];
    };
    // arquibancada na reta de chegada, com público em blocos de cor
    const PC = [
      [0.75, 0.08, 0.05],
      [0.9, 0.6, 0.06],
      [0.05, 0.38, 0.36],
      [0.82, 0.8, 0.74],
      [0.1, 0.2, 0.6],
      [0.85, 0.32, 0.05],
      [0.06, 0.06, 0.07],
    ];
    for (const [s0, cp] of [
      [327, 4],
      [345, 4],
    ]) {
      const base = -12.6;
      for (let q = 0; q < cp; q++) {
        const M = EM(s0 + q * 4.4 - 6.6, base);
        for (let i = 0; i < 6; i++) {
          f.caixa(
            M,
            -2.15,
            2.15,
            -1.4,
            0.5 + i * 0.55,
            -i * 0.95 - 0.95,
            -i * 0.95,
            i % 2 ? [0.62, 0.6, 0.55] : [0.74, 0.72, 0.66],
          );
          for (let j = 0; j < 7; j++)
            if (RC() < 0.82) {
              const x = -1.85 + j * 0.6 + RC() * 0.12,
                c = PC[Math.floor(RC() * 7)],
                z = -i * 0.95 - 0.55,
                y = 0.5 + i * 0.55;
              f.caixa(M, x - 0.17, x + 0.17, y, y + 0.52, z - 0.14, z + 0.14, c, 5);
              f.caixa(M, x - 0.1, x + 0.1, y + 0.54, y + 0.78, z - 0.1, z + 0.1, [0.52, 0.3, 0.19], 5);
            }
        }
        f.quad(
          M(-2.3, 6.3, 1.0),
          M(2.3, 6.3, 1.0),
          M(2.3, 7.1, -6.4),
          M(-2.3, 7.1, -6.4),
          q % 2 ? [0.05, 0.36, 0.35] : [0.86, 0.84, 0.76],
        );
        f.quad(M(-2.3, 6.25, 1.0), M(-2.3, 7.05, -6.4), M(2.3, 7.05, -6.4), M(2.3, 6.25, 1.0), [0.3, 0.28, 0.25]);
        for (const x of [-2.1]) f.caixa(M, x - 0.09, x + 0.09, -1, 6.9, -6.1, -5.9, [0.3, 0.31, 0.32], 6);
      }
    }
    // alambrado e mastros
    const TELA = [0.3, 0.32, 0.33];
    for (const [a, b, d] of [
      [322, 352, -9.75],
      [268, 306, 9.95],
    ])
      for (let s = a; s < b; s += 3.6) {
        const M = EM(s, d);
        f.caixa(M, -0.045, 0.045, 0.6, 4.1, -0.045, 0.045, TELA, 6);
        const N = EM(Math.min(b, s + 3.6), d),
          p0 = M(0, 0, 0),
          p1 = N(0, 0, 0),
          li = (y, e) =>
            f.quad(
              [p0[0], p0[1] + y, p0[2]],
              [p1[0], p1[1] + y, p1[2]],
              [p1[0], p1[1] + y + e, p1[2]],
              [p0[0], p0[1] + y + e, p0[2]],
              TELA,
              6,
            );
        for (let y = 1.15; y < 4.1; y += 0.48) li(y, 0.035);
      }
    // largada: xadrez no chão e posições do grid
    const chao = (s0, s1, d0, d1, h, cor) => {
        const p = (s, d) => {
          const q = pista(s, d);
          return [q.p.x, q.p.y + h, q.p.z];
        };
        f.quad(p(s0, d0), p(s0, d1), p(s1, d1), p(s1, d0), cor, 5);
      },
      BC2 = [0.74, 0.73, 0.7];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 22; j++)
        chao(312.4 + i * 0.62, 313.02 + i * 0.62, -6.6 + j * 0.6, -6 + j * 0.6, 0.034, (i + j) % 2 ? [0.03, 0.03, 0.032] : BC2);
    for (let i = 0; i < 8; i++) {
      const s = 307 - i * 5.2,
        d = i % 2 ? 2.9 : -2.9;
      chao(s, s + 0.16, d - 1.25, d + 1.25, 0.032, BC2);
      chao(s - 1.5, s, d - 1.25, d - 1.09, 0.032, BC2);
      chao(s - 1.5, s, d + 1.09, d + 1.25, 0.032, BC2);
    }
    // borracha das freadas: faixas escuras, falhadas, que engrossam até o ponto de curva
    for (const z of [318, 560, 722])
      for (const [d, fa] of [
        [-1.7, 1],
        [0.9, 0.8],
        [2.7, 0.55],
      ])
        for (const k of [-0.8, 0.8]) {
          let s = z - 4 + RC() * 6;
          while (s < z + 34) {
            const l = 2.2 + 5 * RC(),
              q = Math.min(1, (s - z + 6) / 20),
              lg = 0.065 + 0.055 * q;
            if (RC() < 0.55 + 0.4 * q * fa)
              for (let x = 0; x < l; x += 1.3) {
                const dv = d + k + 0.35 * Math.sin((s + x) * 0.05);
                chao(s + x, s + Math.min(l, x + 1.3), dv - lg, dv + lg, 0.028, [0.03, 0.03, 0.032]);
              }
            s += l + 1.2 * RC();
          }
        }
    // placas de curva, com seta de três planos, do lado de fora
    for (const [a, b] of [
      [356, 392],
      [590, 622],
      [752, 790],
    ]) {
      const u = pista(a).t,
        v = pista(b).t,
        vira = Math.sign(u.x * v.z - u.z * v.x) || 1,
        d = -vira * 9.7;
      for (let s = a; s <= b; s += 9) {
        const M = EM(s, d),
          e = -vira;
        const Q = (x, y, z) => M(z, y, x);
        /* x: através da pista */ f.caixa(M, -0.04, 0.04, -0.2, 1.0, -0.75, -0.65, CZP, 6);
        f.caixa(M, -0.04, 0.04, -0.2, 1.0, 0.65, 0.75, CZP, 6);
        f.caixa(M, -0.05, 0.05, 0.95, 2.35, -1.25, 1.25, [0.8, 0.79, 0.75], 5);
        const xf = -0.062;
        for (const o of [-0.55, 0.3]) {
          const g = vira;
          f.quad(
            M(xf, 2.2, (o - 0.05) * g),
            M(xf, 2.2, (o + 0.3) * g),
            M(xf, 1.65, (o + 0.68) * g),
            M(xf, 1.65, (o + 0.33) * g),
            [0.7, 0.03, 0.02],
            5,
          );
          f.quad(
            M(xf, 1.65, (o + 0.33) * g),
            M(xf, 1.65, (o + 0.68) * g),
            M(xf, 1.1, (o + 0.3) * g),
            M(xf, 1.1, (o - 0.05) * g),
            [0.7, 0.03, 0.02],
            5,
          );
        }
      }
    }
    // posto de fiscal, com guarda-sol e bandeira
    for (const [s, d] of [
      [300, -10.6],
      [402, -10.6],
      [640, 10.6],
    ]) {
      const M = EM(s, d);
      f.caixa(M, -1, 1, -0.8, 1.0, -0.8, 0.8, [0.82, 0.3, 0.03], 5);
      f.caixa(M, -0.16, 0.16, 1.0, 1.75, -0.14, 0.14, [0.86, 0.42, 0.03], 5);
      f.caixa(M, -0.11, 0.11, 1.77, 2.02, -0.11, 0.11, [0.5, 0.3, 0.2], 5);
      for (let i = 0; i < 6; i++) {
        const p = q => [Math.cos((q / 6) * 6.2832) * 1.6, Math.sin((q / 6) * 6.2832) * 1.6],
          A = p(i),
          B2 = p(i + 1);
        f.tri(M(0, 3.35, 0), M(B2[0], 2.75, B2[1]), M(A[0], 2.75, A[1]), i % 2 ? [0.84, 0.82, 0.76] : [0.7, 0.05, 0.03], 5);
      }
      f.caixa(M, 0.55, 0.61, 1.0, 3.3, -0.03, 0.03, CZP, 6);
    }
    const P = new Float32Array(f.P),
      B = new Map();
    for (let t = 0; t < P.length / 9; t++) {
      const k = Math.floor(P[t * 9] / 85) + ',' + Math.floor(P[t * 9 + 2] / 85);
      (B.get(k) || B.set(k, []).get(k)).push(t);
    }
    for (const L of B.values()) {
      const p = new Float32Array(L.length * 9),
        c = new Uint8Array(L.length * 9),
        k = new Uint8Array(L.length * 3);
      L.forEach((t, i) => {
        p.set(P.subarray(t * 9, t * 9 + 9), i * 9);
        c.set(f.C.slice(t * 9, t * 9 + 9), i * 9);
        k.set(f.K.slice(t * 3, t * 3 + 3), i * 3);
      });
      add(geo(p, c, k), mt);
    }
    // bandeiras ao vento, em cinco dobras planas
    const BP = [],
      BC = [],
      MP = [],
      CB = [
        [0.05, 0.1, 0.62],
        [0.05, 0.55, 0.1],
        [0.72, 0.05, 0.04],
        [0.84, 0.82, 0.78],
        [0.92, 0.66, 0.04],
      ];
    let ib = 0;
    for (const [a, b, d, ps] of [
      [322, 354, -10.6, 5.4],
      [264, 306, 10.7, 7],
      [400, 520, 10.4, 12],
      [150, 0, 0, 9],
    ])
      for (let s = a; s < b; s += ps) {
        const M = EM(s, d),
          p = M(0, 0, 0),
          cr = CB[ib++ % 5];
        MP.push(p);
        for (let i = 0; i < 5; i++) {
          const x0 = i * 0.3,
            x1 = x0 + 0.3,
            v = i % 2 ? 0.82 : 1.08;
          for (const [x, y] of [
            [x0, 5.7],
            [x1, 5.7],
            [x1, 4.8],
            [x0, 5.7],
            [x1, 4.8],
            [x0, 4.8],
          ]) {
            BP.push(p[0] + x, p[1] + y, p[2]);
            BC.push(...cr.map(q => Math.min(1, q * v)), x);
          }
        }
      }
    const gb = new THREE.BufferGeometry();
    gb.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3));
    gb.setAttribute('cb', new THREE.Float32BufferAttribute(BC, 4));
    gb.computeVertexNormals();
    const mb = add(
      gb,
      remendo(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, flatShading: true }), {
        chave: 'bandeira',
        topoV: 'attribute vec4 cb; varying vec3 vCb;',
        topo: 'varying vec3 vCb;',
        vpos: `
          vCb=cb.rgb;
          {
            float fz=uT*7.-cb.a*4.2+floor(position.x)*1.7;
            transformed.z+=cb.a*(.16*sin(fz)+.42);
            transformed.x-=cb.a*cb.a*.10;
            transformed.y+=cb.a*.06*sin(fz*.7)-cb.a*cb.a*.05;
          }
        `,
        cor: 'diffuseColor.rgb=vCb;',
      }),
    );
    mb.frustumCulled = false;
    const gm = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.035, 0.05, 5.9, 6).translate(0, 2.95, 0),
      new THREE.MeshStandardMaterial({ color: 0x9a9c9c, metalness: 0.7, roughness: 0.35 }),
      MP.length,
    );
    MP.forEach((p, i) => gm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
    gm.frustumCulled = false;
    gm.castShadow = true;
    cena.add(gm);
  }
}
