import * as THREE from 'three';

export function criarPecas(M) {
  const mCor = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }),
    mBarco = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, flatShading: true });
  const solda = (g, mat) => {
    const L = g.children.filter(o => o.isMesh);
    if (!L.length) return;
    const P = [],
      N = [],
      C = [];
    for (const o of L) {
      o.updateMatrix();
      const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix),
        c = o.material.color;
      for (const v of q.attributes.position.array) P.push(v);
      for (const v of q.attributes.normal.array) N.push(v);
      for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b);
      g.remove(o);
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    const q = new THREE.Mesh(G, mat);
    q.castShadow = true;
    g.add(q);
  };
  Object.assign(M, { mBarco, solda });
}
