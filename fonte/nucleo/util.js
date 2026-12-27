import * as THREE from 'three';

export const rng = s => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export function geo(p, c, k) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('cor', new THREE.BufferAttribute(c, 3, true));
  if (k) g.setAttribute('cls', new THREE.BufferAttribute(k, 1));
  g.computeVertexNormals();
  return g;
}
