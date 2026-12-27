import * as THREE from 'three';
import { U } from '../nucleo/uniformes.js';
import { pista } from '../nucleo/mapa.js';
import { cam, ctl } from '../nucleo/render.js';
import { E, Q } from '../nucleo/estado.js';

// olhos do piloto: cockpit aberto, com a pista livre por cima do painel. A cabeça busca a curva
export const olho = { bal: new THREE.Vector2(), cv: 0, f: 1, a: 0, q: 0, agua: 0 };
export function noVolante() {
  const o = Q.mundo.carros[0],
    K = U.uK.value[0],
    q = U.uT.value,
    A = pista(K.x + 4).t,
    B = pista(K.x + 30).t,
    cv = Math.max(-0.6, Math.min(0.6, A.x * B.z - A.z * B.x)),
    f = K.y / 38;
  o.updateMatrixWorld();
  if (Math.abs(cv - olho.cv) > 0.7) olho.cv = cv;
  const dq = Math.max(0, Math.min(0.05, q - olho.q));
  olho.q = q;
  const g = Math.max(-1, Math.min(1, (olho.f - f) * 2.2));
  olho.cv += (cv - olho.cv) * (1 - Math.exp(-dq * 3.5));
  olho.f += (f - olho.f) * (1 - Math.exp(-dq * 4));
  olho.a += (g - olho.a) * (1 - Math.exp(-dq * 6));
  olho.agua += dq * (0.22 + 0.85 * olho.f * olho.f);
  Q.mundo.volante.dentro(1);
  E.dentro = 1;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1;
  olho.bal.set(
    0.03 * olho.cv + calmo * 0.0016 * Math.sin(q * 31 + 1),
    -0.022 * olho.a + calmo * f * (0.003 * Math.sin(q * 37) + 0.0018 * Math.sin(q * 61)),
  );
  cam.position
    .set(
      -0.035 * olho.cv + calmo * 0.0022 * Math.sin(q * 27),
      OLHO[0] + calmo * 0.003 * Math.sin(q * 33) * f,
      OLHO[1] - 0.03 * Math.max(0, olho.a),
    )
    .applyMatrix4(o.matrixWorld);
  const b = new THREE.Vector3(olho.cv * 1.5, OLHO[2], -3.0).applyMatrix4(o.matrixWorld);
  cam.fov = cam.aspect < 1.3 ? 78 : 64;
  cam.lookAt(b);
  cam.rotateZ(-0.05 * olho.cv);
  cam.rotateX(-0.016 * olho.a);
  ctl.target.copy(b);
  return 3;
}
const OLHO = [0.87, 0.165, 0.46];
