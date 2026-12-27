import * as THREE from 'three';

export function criarVeleiros(M) {
  const { cena, mBarco, solda } = M;
  // ---- veleiros na enseada
  const barcos = [
    [205, -262, 0.35, 1.5],
    [262, -205, -0.5, 1.1],
    [330, -300, 0.2, 1.9],
  ].map(([x, z, ry, vb], i) => {
    const g = new THREE.Group(),
      pe = (p, c) => {
        const G = new THREE.BufferGeometry();
        G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        G.computeVertexNormals();
        const q = new THREE.Mesh(
          G,
          new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.8, flatShading: true }),
        );
        q.castShadow = true;
        g.add(q);
      };
    const a = [3.6, 1.0, 0],
      b = [-2.8, 0.9, 1.05],
      c = [-2.8, 0.9, -1.05],
      d = [1.2, 0.9, 1.15],
      e = [1.2, 0.9, -1.15],
      q = [2.6, -0.4, 0],
      r = [-2.6, -0.4, 0];
    pe(
      [
        ...a,
        ...d,
        ...q,
        ...d,
        ...b,
        ...r,
        ...d,
        ...r,
        ...q,
        ...a,
        ...q,
        ...e,
        ...e,
        ...q,
        ...r,
        ...e,
        ...r,
        ...c,
        ...b,
        ...c,
        ...r,
      ],
      0xf2efe6,
    );
    pe([...a, ...e, ...d, ...d, ...e, ...c, ...d, ...c, ...b], 0xa9743f);
    pe([0.5, 1.5, 0, -2.7, 1.6, 0.55, 0.45, 8.6, 0], i === 1 ? 0xe07a2c : 0xf4f1e8);
    pe([0.8, 1.4, 0, 3.4, 1.2, 0.1, 0.75, 7.2, 0, 0.45, 1, 0.05, 0.6, 1, -0.05, 0.5, 9, 0], i === 1 ? 0xf4f1e8 : 0x1d7a74);
    solda(g, mBarco);
    cena.add(g);
    return { g, x, z, ry, vb, i };
  });
  const andaBarco = t =>
    barcos.forEach(o => {
      const k = 34 * Math.sin((t * o.vb) / 34 + o.i * 2.1);
      o.g.position.set(o.x + Math.cos(o.ry) * k, 0.15 + 0.28 * Math.sin(t * 0.9 + o.i * 2), o.z - Math.sin(o.ry) * k);
      o.g.rotation.set(
        0.1 + 0.06 * Math.sin(t * 0.8 + o.i),
        o.ry + (Math.cos((t * o.vb) / 34 + o.i * 2.1) < 0 ? Math.PI : 0),
        0.05 * Math.sin(t * 1.1 + o.i * 3),
        'YXZ',
      );
    });
  Object.assign(M, { andaBarco });
}
