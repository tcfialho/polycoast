import * as THREE from 'three';
import { U } from '../nucleo/uniformes.js';
import { cam, sol } from '../nucleo/render.js';

export function sombraSol() {
  const d = new THREE.Vector3();
  cam.getWorldDirection(d);
  const alt = Math.max(0, cam.position.y - 10),
    raio = Math.min(210, 70 + alt * 2.4),
    c = cam.position.clone().addScaledVector(d, raio * 0.72);
  c.y = Math.max(0, Math.min(c.y, 24));
  const s = sol.shadow.camera;
  s.left = s.bottom = -raio;
  s.right = s.top = raio;
  s.near = 1;
  s.far = 760;
  const q = new THREE.Matrix4().lookAt(U.uSun.value, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)),
    iq = q.clone().invert(),
    tx = (raio * 2) / sol.shadow.mapSize.x;
  c.applyMatrix4(iq);
  c.x = Math.round(c.x / tx) * tx;
  c.y = Math.round(c.y / tx) * tx;
  c.applyMatrix4(q);
  sol.target.position.copy(c);
  sol.position.copy(c).addScaledVector(U.uSun.value, 330);
  sol.target.updateMatrixWorld();
  sol.updateMatrixWorld();
  s.updateProjectionMatrix();
  sol.castShadow = true;
}
