import * as THREE from 'three';
import { U } from '../nucleo/uniformes.js';
import { pista, altura } from '../nucleo/mapa.js';
import { CAMS } from '../tecnicas.js';
import { $, cam, ctl } from '../nucleo/render.js';
import { E, Q } from '../nucleo/estado.js';
import { noVolante } from './cockpit.js';
import { segue } from './perseguicao.js';
import { tec } from '../interface/teclado.js';

export function ponto(p) {
  if (p[0] === '@') return new THREE.Vector3(...p.slice(1).split(',').map(Number));
  if (typeof p === 'string') {
    const [x, y, z] = p.slice(1).split(',').map(Number);
    return Q.mundo.noHotel(x, y, z);
  }
  const [a, d, h] = p,
    q = pista(a, d, typeof h === 'number' ? h : 0).p;
  if (typeof h === 'string') q.y = +h.slice(1);
  return q;
}
export const lente = mm => (2 * Math.atan(18 / mm / Math.max(cam.aspect, 1.2)) * 180) / Math.PI;
export function vaiPara(k, dur = 1.6) {
  E.cam = k;
  $('#capacete').hidden = k !== 'volante';
  document.querySelectorAll('[data-cam]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cam === k));
  const c = CAMS[k];
  Q.abre = { grid: 0.55, muro: 0.12, janela: 0.2, poste: 0.3 }[k] || 0.028;
  if (k === 'carro' || k === 'saida' || k === 'volante') {
    if (k === 'saida') {
      Q.mundo.salta(U.uT.value, 172);
      if (Q.exOk) Q.exOk[0] = Q.exOk[1] = 0;
    }
    E.voo = null;
    ctl.enabled = false;
    cam.fov = lente(c[3]);
    return;
  }
  ctl.enabled = true;
  const a = ponto(c[1]),
    b = ponto(c[2]);
  if (dur <= 0) {
    cam.position.copy(a);
    ctl.target.copy(b);
    cam.fov = lente(c[3]);
    ctl.update();
    Q.histOk = [false, false];
    E.voo = null;
    Q.foco = Q.focoAlvo = Q.abre < 0.1 ? Math.min(13, a.distanceTo(b)) : a.distanceTo(b);
    return;
  }
  E.voo = { t: 0, dur, a0: cam.position.clone(), b0: ctl.target.clone(), f0: cam.fov, a, b, f1: lente(c[3]) };
}
export function tunel() {
  const p = cam.position;
  let m = 1e9,
    k = 0;
  for (let s = 150; s <= 232; s += 6) {
    const q = pista(s, 0, 1).p,
      d = q.distanceToSquared(p);
    if (d < m) {
      m = d;
      k = s;
    }
  }
  return m < 60 ? Math.min(1, (232 - k) / 14 + 0.2) : 0;
}
export function andaCam(dt) {
  E.dentro = 0;
  Q.mundo.volante.dentro(0);
  if (E.show) {
    E.show.camera(dt);
    return;
  }
  if (E.cam === 'saida') {
    const s = U.uK.value[0].x;
    if (s > 352 || s < 150) Q.mundo.salta(U.uT.value, 172);
    const k = U.uK.value[0].x;
    E.corteV = Math.min(1, (k - 172) / 7, (352 - k) / 9);
    if (E.corteV < 0) E.corteV = 0;
  } else E.corteV = 1;
  if (E.cam === 'carro' || E.cam === 'saida') {
    Q.focoAlvo = segue(dt, 0, 1.35, 0.5);
    return;
  }
  if (E.cam === 'volante') {
    Q.focoAlvo = noVolante();
    return;
  }
  if (E.voo) {
    const v = E.voo;
    v.t = Math.min(1, v.t + dt / v.dur);
    const k = v.t * v.t * (3 - 2 * v.t);
    cam.position.lerpVectors(v.a0, v.a, k);
    cam.position.y += Math.sin(k * Math.PI) * Math.min(9, v.a0.distanceTo(v.a) * 0.1);
    ctl.target.lerpVectors(v.b0, v.b, k);
    cam.fov = v.f0 + (v.f1 - v.f0) * k;
    cam.lookAt(ctl.target);
    if (v.t >= 1) E.voo = null;
  } else {
    const v = new THREE.Vector3(),
      f = cam.getWorldDirection(new THREE.Vector3()),
      d = new THREE.Vector3(-f.z, 0, f.x).normalize();
    if (tec.w) v.add(f);
    if (tec.s) v.sub(f);
    if (tec.d) v.add(d);
    if (tec.a) v.sub(d);
    if (v.lengthSq()) {
      v.multiplyScalar(dt * (tec.shift ? 16 : 5));
      cam.position.add(v);
      ctl.target.add(v);
    }
    ctl.update(dt);
  }
  cam.position.x = Math.max(-200, Math.min(430, cam.position.x));
  cam.position.z = Math.max(-800, Math.min(180, cam.position.z));
  const chao = altura(cam.position.x, cam.position.z),
    ch = Math.max(chao, 0) + (chao < 0.3 ? 0.8 + 1.5 * U.uMar.value : 0.5);
  if (cam.position.y < ch) cam.position.y = ch;
  Q.focoAlvo = cam.position.distanceTo(ctl.target);
  if (Q.abre < 0.1) Q.focoAlvo = Math.min(Q.focoAlvo, 13);
}
