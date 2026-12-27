import * as THREE from 'three';
import { U } from './nucleo/uniformes.js';
import { cv, R, cena, cam, sol } from './nucleo/render.js';
import { roda, alvo } from './nucleo/passe.js';
import { alvos } from './nucleo/alvos.js';
import { mFim, mFoto, mTela } from './imagem/final.js';
import { ceus2, DOCEU, ceuPasso, usaCeu } from './ceu/ceu.js';
import { vpAnt, vpS, polOk, cenaFlags, corta, vQ, aguaV, quadroRT } from './quadro.js';
import { sombraSol } from './ceu/sombra.js';
import { ondas } from './imagem/ondas-mar.js';
import { E, est, poe, Q } from './nucleo/estado.js';
import { andaCam } from './camera/cameras.js';
import { tempo } from './clima.js';
import { avanca } from './interface/montagem.js';

export const J = new THREE.Vector2(),
  J2 = new THREE.Vector2();
let rtFoto = null;
const trans = () => ({
  tC: rtFoto ? rtFoto.texture : Q.T.fim[1].texture,
  tr: E.tr || 0,
  tipo: (E.trTipo || 0) + (E.show ? 10 : 0),
  tarja: E.tarja || 0,
});
export function fotografa() {
  if (!Q.T) return;
  if (!rtFoto || rtFoto.width !== Q.T.W || rtFoto.height !== Q.T.H) {
    rtFoto?.dispose();
    rtFoto = alvo(Q.T.W, Q.T.H, { type: THREE.UnsignedByteType });
  }
  if (Q.fimVelho) {
    roda(mFim, Q.T.fim[1], { tarja: 0 });
    Q.fimVelho = false;
  }
  roda(mFoto, rtFoto, { tC: Q.T.fim[1].texture });
}
export function dims() {
  const w = cv.clientWidth,
    h = cv.clientHeight,
    d = Math.min(E.teto > 5e6 ? 2 : Math.max(devicePixelRatio || 1, 1), 2, Math.sqrt(E.teto / Math.max(1, w * h)));
  R.setPixelRatio(1);
  const W = Math.max(2, Math.round(w * d)),
    H = Math.max(2, Math.round(h * d));
  if (cv.width !== W || cv.height !== H) R.setSize(W, H, false);
  const rw = Math.max(64, Math.round(W * E.escala) & ~1),
    rh = Math.max(64, Math.round(H * E.escala) & ~1);
  if (!Q.T || Q.T.w !== rw || Q.T.h !== rh || Q.T.W !== W || Q.T.H !== H) alvos(rw, rh, W, H);
  cam.aspect = W / H;
}
export function passo(dt) {
  dims();
  Q.refFeito = 0;
  if (!!E.ab !== Q.abAntes) {
    Q.abAntes = !!E.ab;
    Q.histOk[0] = false;
    Q.volOk[0] = 0;
    Q.exOk[0] = 0;
    polOk[0] = 0;
    Q.refOk = 0;
    aguaV[0] = aguaV[1] = 1;
  }
  R.info.reset();
  if (!E.pausa) U.uT.value += dt;
  const t = U.uT.value;
  U.uMar.value += (E.mar - U.uMar.value) * Math.min(1, dt * 0.8);
  tempo(dt);
  if (E.montar) avanca(dt);
  poe(est);
  Q.mundo.anda(t);
  {
    const px0 = vQ.copy(cam.position).clone();
    andaCam(dt);
    const v = U.uVc.value.copy(cam.position).sub(px0).divideScalar(Math.max(dt, 0.004));
    if (v.length() > 90) v.set(0, 0, 0);
  }
  Q.foco += (Q.focoAlvo - Q.foco) * Math.min(1, dt * 5);
  U.uQual ||= { value: 0 };
  U.uQual.value = E.qual;
  cenaFlags();
  ceuPasso(1);
  usaCeu(1);
  const ceuAB = E.ab && (E.ab.ids || [E.ab.id]).some(k => DOCEU[k]);
  if (E.ab && E.abA !== E.ab.id) ceus2[0].suj = 1;
  E.abA = E.ab?.id;
  ondas();
  if (
    Q.quadro % 2 === 0 ||
    Q.quadro < 4 ||
    window.__teste ||
    (E.ab && (E.ab.id === 'tudo' || (E.ab.ids || [E.ab.id]).some(k => /geo|gpr|ven|gvo/.test(k))))
  ) {
    sombraSol();
    R.shadowMap.needsUpdate = true;
  }
  if (!U.uSM.value) {
    R.setRenderTarget(Q.T.S);
    R.render(cena, cam);
    U.uSM.value = sol.shadow.map.depthTexture;
    U.uSMx.value.copy(sol.shadow.matrix);
  }
  Q.quadro++;
  if (E.ab) {
    const off = { ...est };
    if (E.ab.id === 'tudo') for (const k in off) off[k] = 0;
    else for (const k of [].concat(E.ab.ids || E.ab.id)) off[k] = 0;
    const on = { ...est };
    if (E.ab.id !== 'tudo') for (const k of [].concat(E.ab.ids || E.ab.id)) on[k] = 1;
    const div = E.modo === 'dividir';
    poe(off);
    if (ceuAB) {
      ceuPasso(0);
      usaCeu(0);
    }
    if (div) corta(0, Math.min(1, E.corte + 0.05));
    quadroRT(0, dt);
    const duas = E.ab.id === 'tudo' || (E.ab.ids || [E.ab.id]).some(k => /geo|gpr|ven|gvo/.test(k));
    R.shadowMap.needsUpdate = duas;
    poe(on);
    usaCeu(1);
    if (div) corta(Math.max(0, E.corte - 0.05), 1);
    quadroRT(1, dt);
    corta(0, 1);
    poe(est);
    roda(mTela, null, {
      tA: Q.T.fim[0].texture,
      tB: Q.T.fim[1].texture,
      modo: E.modo === 'diferenca' ? 2 : 1,
      corte: E.corte,
      ...trans(),
    });
  } else {
    quadroRT(1, dt);
    if (!Q.fimVelho) roda(mTela, null, { tA: Q.T.fim[1].texture, tB: Q.T.fim[1].texture, modo: 0, corte: 0, ...trans() });
  }
  vpAnt.copy(vpS);
}
