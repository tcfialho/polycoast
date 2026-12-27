import * as THREE from 'three';

// objetos de pista: pilhas de pneus, cones, placas de freada e fardos
export function objetos(cena, add, geo, mt, pista, altura) {
  const g = { p: [], c: [], k: [] },
    V = new THREE.Vector3(),
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    S = new THREE.Vector3(1, 1, 1);
  const por = (gm, cor, cls, x, y, z, ry = 0, rx = 0, sc = 1) => {
    gm = gm.index ? gm.toNonIndexed() : gm;
    const a = gm.attributes.position;
    M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), S.set(sc, sc, sc));
    for (let i = 0; i < a.count; i++) {
      V.fromBufferAttribute(a, i).applyMatrix4(M);
      g.p.push(V.x, V.y, V.z);
      const c = typeof cor === 'function' ? cor(a, i - (i % 3)) : cor;
      g.c.push(...c.map(v => Math.round(Math.sqrt(v) * 255)));
      g.k.push(cls);
    }
  };
  const pneu = new THREE.TorusGeometry(0.225, 0.105, 7, 14).rotateX(Math.PI / 2).scale(1, 0.95, 1),
    cone = new THREE.ConeGeometry(0.15, 0.5, 12, 5).translate(0, 0.28, 0),
    base = new THREE.BoxGeometry(0.38, 0.04, 0.38).translate(0, 0.02, 0),
    faixaC = (a, i) => {
      const y = (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3;
      return y > 0.22 && y < 0.36 ? [0.82, 0.8, 0.75] : [0.85, 0.22, 0.02];
    };
  const ps = (s, d) => pista(s, d).p;
  let h = 1;
  const R = () => (h = (h * 16807) % 2147483647) / 2147483647;
  for (const [s0, s1, d] of [
    [318, 352, 9.35],
    [246, 262, -9.35],
    [404, 436, -9.35],
    [462, 492, 9.35],
    [560, 600, 9.35],
  ])
    for (let s = s0; s < s1; s += 0.68) {
      const p = ps(s, d),
        c = Math.floor((s - s0) / 1.36) % 2 ? [0.8, 0.78, 0.72] : [0.62, 0.03, 0.02];
      for (let k = 0; k < 4; k++)
        por(
          pneu,
          k === 3 || k === 1 ? c : [0.02, 0.02, 0.022],
          21,
          p.x + (R() - 0.5) * 0.04,
          p.y + 0.1 + k * 0.195,
          p.z + (R() - 0.5) * 0.04,
          R() * 6,
        );
    }
  for (let i = 0; i < 7; i++) {
    const p = ps(268 + i * 2.4, 8.55 + 0.1 * Math.sin(i * 3));
    por(cone, faixaC, 26.4, p.x, p.y - 0.02, p.z, R() * 6);
    por(base, [0.03, 0.03, 0.03], 21, p.x, p.y - 0.03, p.z, R() * 0.3);
  }
  for (const [s, n] of [
    [296, 3],
    [306, 2],
    [316, 1],
  ]) {
    const a = pista(s, 9.55),
      ry = Math.atan2(-a.t.x, -a.t.z);
    for (let k = 0; k < n; k++)
      por(
        new THREE.BoxGeometry(0.12, 0.62, 0.03),
        [0.75, 0.12, 0.02],
        5,
        a.p.x + a.t.z * -(k - 1) * 0.2,
        a.p.y + 1.65,
        a.p.z + a.t.x * (k - 1) * 0.2,
        ry,
        0,
      );
    por(
      new THREE.BoxGeometry(0.85, 0.85, 0.03),
      [0.85, 0.83, 0.78],
      5,
      a.p.x + a.t.x * 0.03,
      a.p.y + 1.65,
      a.p.z + a.t.z * 0.03,
      ry,
    );
    for (const q of [-0.3, 0.3])
      por(new THREE.BoxGeometry(0.05, 1.3, 0.05), [0.4, 0.4, 0.4], 6, a.p.x - a.t.z * q, a.p.y + 0.62, a.p.z + a.t.x * q, ry);
  }
  for (let i = 0; i < 9; i++) {
    const p = ps(372 + i * 1.12, 9.2);
    por(
      new THREE.BoxGeometry(1.0, 0.48, 0.5, 2, 1, 1),
      [0.52, 0.36, 0.12],
      17,
      p.x,
      p.y + 0.22,
      p.z,
      Math.atan2(-pista(372 + i, 0).t.z, pista(372 + i, 0).t.x) + (R() - 0.5) * 0.1,
    );
  }
  return add(geo(new Float32Array(g.p), new Uint8Array(g.c), new Uint8Array(g.k)), mt);
}
