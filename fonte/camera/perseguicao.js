import { U } from '../nucleo/uniformes.js';
import { pista } from '../nucleo/mapa.js';
import { cam, ctl } from '../nucleo/render.js';

const seg = { r: 6.3, f: 0.9, rol: 0, lat: 0, x: -99 };
export function segue(dt, x, alt, lado) {
  const K = U.uK.value[0],
    t = U.uT.value,
    f = K.y / 38,
    novo = Math.abs(K.x - seg.x) > 12;
  seg.x = K.x;
  const A = pista(K.x - 4).t,
    B = pista(K.x + 14).t,
    cv = A.x * B.z - A.z * B.x,
    k = v => (novo ? 1 : 1 - Math.exp(-dt * v));
  seg.f += (f - seg.f) * k(2.2);
  seg.r += (6.2 + (f - 0.92) * 3.4 - seg.r) * k(2.6);
  seg.rol += (Math.max(-0.05, Math.min(0.05, cv * f * 0.16)) - seg.rol) * k(2.5);
  seg.lat += (cv * 1.3 - seg.lat) * k(1.8);
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : f * f,
    n = (a, b) => Math.sin(t * a) * 0.5 + Math.sin(t * b + 1.7) * 0.3 + Math.sin(t * (a + b) * 0.73 + 0.4) * 0.2,
    a = pista(K.x - seg.r, K.z + lado - seg.lat * 0.35, alt),
    b = pista(K.x + 9, K.z * 0.8 + seg.lat, 0.95);
  cam.position.copy(a.p);
  cam.position.y += calmo * 0.02 * n(41, 67);
  cam.position.x += calmo * 0.008 * n(29, 53);
  cam.fov = 45 + 9 * Math.min(1.1, seg.f);
  cam.lookAt(b.p);
  cam.rotateZ(seg.rol + calmo * 0.0016 * n(23, 37));
  cam.rotateX(calmo * 0.0012 * n(47, 31));
  ctl.target.copy(b.p);
  return seg.r;
}
