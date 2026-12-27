import * as THREE from 'three';
import { U } from '../nucleo/uniformes.js';
import { altura } from '../nucleo/mapa.js';

export function criarMacaco(M) {
  const { cena } = M;
  // ---- macaquinho: sobe o tronco aos puxões, para, olha em volta e desce
  const mac = (() => {
    const g = new THREE.Group(),
      DOR = [0.2, 0.105, 0.042],
      BAR = [0.52, 0.33, 0.15],
      ESC = [0.05, 0.028, 0.016],
      CRE = [0.66, 0.47, 0.29],
      PEL = [0.16, 0.085, 0.055],
      NEG = [0.008, 0.006, 0.005],
      mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true });
    const novo = () => {
      const P = [],
        C = [],
        o = {
          t(a, b, c, k) {
            P.push(...a, ...b, ...c);
            for (let i = 0; i < 3; i++) C.push(...k);
          },
          // anéis [x,y,z,rx,rz] ligados em sequência, com tampas; cor por face
          anel(A, n, cor, gira = 0) {
            const V = A.map(([x, y, z, rx, rz = rx]) =>
                Array.from({ length: n }, (_, i) => {
                  const q = ((i + 0.5) / n) * 6.2832 + gira;
                  return [x + Math.cos(q) * rx, y, z + Math.sin(q) * rz];
                }),
              ),
              c = (j, i) => {
                const q = ((i + 1) / n) * 6.2832 + gira;
                return cor(j / (A.length - 1), Math.sin(q), Math.cos(q));
              };
            for (let j = 0; j < A.length - 1; j++)
              for (let i = 0; i < n; i++) {
                const a = V[j][i],
                  b = V[j][(i + 1) % n],
                  d = V[j + 1][i],
                  e = V[j + 1][(i + 1) % n],
                  k = c(j, i);
                o.t(a, d, b, k);
                o.t(b, d, e, k);
              }
            for (const [j, s] of [
              [0, 1],
              [A.length - 1, -1],
            ]) {
              const m = A[j].slice(0, 3);
              for (let i = 0; i < n; i++) {
                const a = V[j][i],
                  b = V[j][(i + 1) % n];
                s > 0 ? o.t(m, a, b, c(j, i)) : o.t(m, b, a, c(j, i));
              }
            }
            return o;
          },
          bola(r, sx, sy, sz, x, y, z, k, d = 1) {
            const q = new THREE.IcosahedronGeometry(r, d).attributes.position;
            for (let i = 0; i < q.count; i += 3) {
              const v = [0, 1, 2].map(j => [q.getX(i + j) * sx + x, q.getY(i + j) * sy + y, q.getZ(i + j) * sz + z]);
              o.t(
                v[0],
                v[1],
                v[2],
                typeof k === 'function'
                  ? k(
                      (v[0][0] + v[1][0] + v[2][0]) / 3 - x,
                      (v[0][1] + v[1][1] + v[2][1]) / 3 - y,
                      (v[0][2] + v[1][2] + v[2][2]) / 3 - z,
                    )
                  : k,
              );
            }
            return o;
          },
          malha(pai) {
            const G = new THREE.BufferGeometry();
            G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
            G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
            G.computeVertexNormals();
            const q = new THREE.Mesh(G, mt);
            q.castShadow = q.receiveShadow = true;
            pai.add(q);
            return q;
          },
        };
      return o;
    };
    novo()
      .anel(
        [
          [0, -0.25, 0.012, 0.03, 0.026],
          [0, -0.222, 0.004, 0.062, 0.052],
          [0, -0.175, -0.016, 0.084, 0.076],
          [0, -0.12, -0.03, 0.088, 0.082],
          [0, -0.055, -0.036, 0.08, 0.074],
          [0, 0.015, -0.032, 0.078, 0.07],
          [0, 0.08, -0.018, 0.088, 0.074],
          [0, 0.135, -0.002, 0.086, 0.068],
          [0, 0.18, 0.012, 0.062, 0.054],
          [0, 0.215, 0.022, 0.044, 0.044],
          [0, 0.245, 0.028, 0.04, 0.042],
        ],
        11,
        (h, z, x) => {
          const m = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
            k = Math.max(0, Math.min(1, z * 0.8 + 0.3));
          return m(m(m(ESC, DOR, 0.55), BAR, k), BAR, Math.max(0, h - 0.5) * 1.5);
        },
      )
      .malha(g);
    const cab = new THREE.Group();
    cab.position.set(0, 0.275, 0.03);
    g.add(cab);
    {
      const o = novo();
      o.bola(
        0.092,
        0.98,
        0.98,
        1.04,
        0,
        0.035,
        -0.004,
        (x, y, z) => (y > 0.028 && z < 0.062 ? ESC : z < -0.03 ? ESC : z > 0.035 ? CRE : BAR),
        2,
      );
      o.bola(0.052, 1.16, 0.92, 0.8, 0, 0.022, 0.066, CRE, 1);
      o.bola(0.036, 1.05, 0.74, 1.02, 0, -0.004, 0.098, PEL, 1);
      o.bola(0.04, 1.0, 0.5, 0.9, 0, 0.115, -0.006, NEG, 1);
      for (const k of [-1, 1]) {
        o.bola(0.03, 0.42, 1, 0.8, k * 0.094, 0.04, 0.004, CRE, 1);
        o.bola(0.0125, 1, 1.1, 0.7, k * 0.028, 0.042, 0.107, NEG, 1);
        o.bola(0.024, 1.1, 0.34, 0.6, k * 0.028, 0.064, 0.096, ESC, 0);
        o.bola(0.004, 1, 1, 1, k * 0.028 + 0.004, 0.047, 0.116, [0.9, 0.9, 0.9], 0);
      }
      o.bola(0.009, 1.7, 0.7, 0.8, 0, 0.012, 0.133, NEG, 0);
      o.malha(cab);
    }
    const osso = (r0, r1, r2, L, k, n = 7) =>
        novo()
          .anel(
            [
              [0, 0.012, 0, r0 * 0.7],
              [0, -0.02, 0, r0],
              [0, -L * 0.4, -0.004, r1],
              [0, -L * 0.85, 0, r2],
              [0, -L - 0.01, 0, r2 * 0.8],
            ],
            n,
            (h, z) => k(h, z),
          )
          .malha(g),
      mao = pe => {
        const o = novo(),
          c = PEL;
        o.bola(pe ? 0.03 : 0.026, 0.95, pe ? 1.35 : 1.1, 0.55, 0, 0, 0, c, 1);
        for (let i = 0; i < 4; i++) {
          const x = (i - 1.5) * 0.0135,
            y0 = pe ? 0.03 : 0.022;
          o.t([x - 0.006, y0, -0.008], [x + 0.006, y0, -0.008], [x * 1.35, y0 + 0.045 - Math.abs(i - 1.5) * 0.006, 0.02], ESC);
          o.t(
            [x + 0.006, y0, -0.008],
            [x + 0.006, y0 - 0.004, 0.008],
            [x * 1.35, y0 + 0.045 - Math.abs(i - 1.5) * 0.006, 0.02],
            c,
          );
          o.t(
            [x - 0.006, y0 - 0.004, 0.008],
            [x - 0.006, y0, -0.008],
            [x * 1.35, y0 + 0.045 - Math.abs(i - 1.5) * 0.006, 0.02],
            c,
          );
        }
        return o.malha(g);
      };
    const MEI = [0.115, 0.062, 0.03],
      kb = h => (h < 0.5 ? BAR : DOR),
      kp = h => (h < 0.8 ? DOR : MEI),
      M = [];
    for (const [pe, s, of] of [
      [0, -1, 0],
      [0, 1, 0.5],
      [1, -1, 0.5],
      [1, 1, 0],
    ])
      M.push({
        pe,
        s,
        of,
        L1: pe ? 0.165 : 0.16,
        L2: pe ? 0.165 : 0.165,
        r: new THREE.Vector3(s * (pe ? 0.07 : 0.088), pe ? -0.165 : 0.14, pe ? -0.01 : 0.012),
        a: pe ? osso(0.06, 0.056, 0.034, 0.165, kp, 8) : osso(0.046, 0.04, 0.027, 0.16, kb, 8),
        b: pe
          ? osso(0.035, 0.034, 0.018, 0.165, h => (h < 0.6 ? MEI : ESC))
          : osso(0.028, 0.03, 0.018, 0.165, h => (h < 0.6 ? MEI : ESC)),
        m: mao(pe),
      });
    const cv = new THREE.CatmullRomCurve3(
        [
          [0, 0, 0],
          [0, -0.09, -0.085],
          [0.02, -0.24, -0.135],
          [0.045, -0.4, -0.115],
          [0.06, -0.53, -0.045],
          [0.055, -0.6, 0.04],
          [0.03, -0.575, 0.105],
          [0.015, -0.515, 0.1],
          [0.02, -0.49, 0.06],
        ].map(q => new THREE.Vector3(...q)),
      ),
      rabo = new THREE.Group();
    {
      const o = novo(),
        n = 26,
        fr = cv.computeFrenetFrames(n),
        an = (j, i) => {
          const u = j / n,
            p = cv.getPointAt(u),
            r = 0.027 * (1 - u * 0.55),
            q = (i / 6) * 6.2832;
          return p
            .addScaledVector(fr.normals[j], Math.cos(q) * r)
            .addScaledVector(fr.binormals[j], Math.sin(q) * r)
            .toArray();
        };
      for (let j = 0; j < n; j++)
        for (let i = 0; i < 6; i++) {
          const k = j < 5 ? DOR : ESC;
          o.t(an(j, i), an(j, i + 1), an(j + 1, i), k);
          o.t(an(j, i + 1), an(j + 1, i + 1), an(j + 1, i), k);
        }
      o.malha(rabo);
    }
    rabo.position.set(0, -0.205, -0.055);
    g.add(rabo);
    mt.side = THREE.DoubleSide;
    g.scale.setScalar(1.42);
    cena.add(g);
    return { g, cab, M, rabo };
  })();
  let macT = 0,
    macPerto = true;
  const macaco = () => {
    macT = U.uT.value;
  };
  const MB = [23, -512, 1.25],
    my = altura(MB[0], MB[1]) - 0.15;
  const mA = new THREE.Vector3(),
    mB = new THREE.Vector3(),
    mP = new THREE.Vector3(),
    mD = new THREE.Vector3(),
    BX = new THREE.Vector3(0, -1, 0),
    mCa = new THREE.Vector3();
  // o corpo sobe sem parar; cada mão fica presa ao tronco 60% do passo e só então busca o próximo apoio
  const andaMac = t => {
    const c = (((t - macT) % 27) + 27) % 27,
      H0 = 2.15,
      H1 = 5.1,
      S = mac.g.scale.x,
      PA = 0.3,
      su = x => x * x * (3 - 2 * x),
      sobe = x => {
        x = Math.max(0, Math.min(1, x));
        const k = x * 9;
        return (k + 0.11 * Math.sin(k * 6.2832)) / 9;
      };
    let h,
      olha = 0;
    if (c < 9.5) h = H0 + (H1 - H0) * sobe(c / 9.5);
    else if (c < 14) {
      h = H1;
      olha = su(Math.min(1, (c - 9.5) / 0.7, (14 - c) / 0.7));
    } else if (c < 23) h = H1 - (H1 - H0) * sobe((c - 14) / 9);
    else {
      h = H0;
      olha = su(Math.min(1, (c - 23) / 0.7, (27 - c) / 0.7));
    }
    const an = 1.86 + 0.1 * Math.sin(h * 0.9),
      nx = Math.cos(an),
      nz = Math.sin(an),
      raio = 0.235 - 0.012 * h,
      ex = MB[0] + 0.0144 * h * h,
      inc = 0.0288 * h,
      fa = h / S / PA,
      bal = Math.sin(fa * 6.2832),
      ra = raio / S,
      dl = ra + 0.15,
      d = dl * S;
    mac.g.position.set(ex + nx * d, my + h + 0.012 * Math.sin(t * 2.1) * olha, MB[1] + nz * d);
    mac.g.rotation.set(0, Math.atan2(-nx, -nz), 0, 'YXZ');
    mac.g.rotateX(0.1);
    mac.g.rotateZ(-inc * nz * 0.8 + 0.045 * bal * (1 - olha));
    for (const o of mac.M) {
      const q = fa + o.of,
        n = Math.floor(q),
        f = q - n,
        x = f < 0.6 ? -f : su((f - 0.6) / 0.4) - f,
        solta = f < 0.6 ? 0 : Math.sin(((f - 0.6) / 0.4) * 3.1416),
        fi = o.pe ? 0.62 : 0.82,
        r2 = ra + 0.012 + 0.055 * solta;
      mB.set(o.s * Math.sin(fi) * r2, (o.pe ? -0.235 : 0.33) + PA * (x + 0.3) * 0.82, dl - Math.cos(fi) * r2);
      mD.copy(mB).sub(o.r);
      let L = mD.length();
      const mx = (o.L1 + o.L2) * 0.985;
      if (L > mx) {
        mD.multiplyScalar(mx / L);
        mB.copy(o.r).add(mD);
        L = mx;
      }
      mD.divideScalar(L);
      const ca = (o.L1 * o.L1 + L * L - o.L2 * o.L2) / (2 * L);
      mP.set(o.s * (o.pe ? 1.25 : 0.9), o.pe ? 0.55 : -0.75, o.pe ? -0.25 : -0.55);
      mP.addScaledVector(mD, -mP.dot(mD)).normalize();
      mA.copy(o.r)
        .addScaledVector(mD, ca)
        .addScaledVector(mP, Math.sqrt(Math.max(0, o.L1 * o.L1 - ca * ca)));
      o.a.position.copy(o.r);
      o.a.quaternion.setFromUnitVectors(BX, mD.copy(mA).sub(o.r).normalize());
      o.b.position.copy(mA);
      o.b.quaternion.setFromUnitVectors(BX, mD.copy(mB).sub(mA).normalize());
      o.m.position.copy(mB);
      o.m.rotation.set(o.pe ? 0.25 : 0.1, o.s * -fi * 0.9, 0, 'YXZ');
    }
    mac.g.updateMatrixWorld();
    mCa.copy(U.uCam.value);
    mac.g.worldToLocal(mCa).sub(mac.cab.position);
    const yc = Math.atan2(mCa.x, mCa.z),
      vz = Math.floor(c / 1.7) % 3,
      lado = Math.max(-1.75, Math.min(1.75, yc + (vz - 1) * 0.5)),
      kc = 0.5 + 0.5 * Math.sin(c * 1.3);
    mac.cab.rotation.set(
      -0.62 * (1 - olha) + (-0.1 + 0.12 * kc) * olha,
      0.3 * Math.sin(t * 0.7) * (1 - olha) + lado * olha,
      0.14 * Math.sin(t * 1.1) * olha,
      'YXZ',
    );
    mac.rabo.rotation.set(
      0.1 * Math.sin(t * 1.7) - 0.12 * olha,
      0.4 * Math.sin(t * 1.15),
      0.16 * Math.sin(t * 1.4 + 1) + 0.1 * bal,
    );
  };
  const macacoAnda = t => {
      if (macPerto) andaMac(t);
    },
    macacoVe = cam => {
      macPerto = (mac.g.position.distanceTo(cam.position) * 2.14) / cam.projectionMatrix.elements[5] < 110;
      mac.g.visible = macPerto;
    };
  Object.assign(M, { macaco, macacoAnda, macacoVe });
}
