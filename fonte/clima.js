import * as THREE from 'three';
import { U, F } from './nucleo/uniformes.js';
import { cena } from './nucleo/render.js';
import { aplicaLuz } from './ceu/ceu.js';
import { E, Q } from './nucleo/estado.js';

// chuva, umidade que sobe rápido e seca devagar, trilho seco e relâmpago
export function tempo(dt) {
  if (E.show) E.show.clima(dt);
  const c = E.chuva;
  U.uChuva.value += (c - U.uChuva.value) * Math.min(1, dt * 1.2);
  const alvoM = Math.max(c, E.molhado);
  U.uMolh.value +=
    Math.sign(alvoM - U.uMolh.value) * Math.min(Math.abs(alvoM - U.uMolh.value), dt * (alvoM > U.uMolh.value ? 0.28 : 0.035));
  U.uSeca.value += ((c ? 0.35 : 1) - U.uSeca.value) * Math.min(1, dt * 0.25);
  U.uVent.value = U.uT.value * 0.0055 + (E.ventO || 0);
  U.uSomN.value += ((c || Q.luz === 'noite' || E.fonte !== 'vol' || E.semSomN ? 0 : 1) - U.uSomN.value) * Math.min(1, dt * 2);
  const t = E.show ? (E.raioT ?? 9) : U.uT.value % 7.3;
  U.uFlash.value =
    c && F.rel.value && !E.semClarao
      ? Math.max(
          0,
          Math.exp(-t * 16) + 0.7 * Math.exp(-Math.abs(t - 0.16) * 26) + 0.35 * Math.exp(-Math.abs(t - 0.33) * 20) - 0.02,
        )
      : 0;
  if (U.uFlash.value < 0.004) U.uFlash.value = 0;
  raio.intensity = U.uFlash.value * (Q.luz === 'noite' ? 0.55 : 2.4);
}
const raio = new THREE.DirectionalLight(0xbcd0ff, 0);
raio.position.set(300, 420, -160);
cena.add(raio, raio.target);
export function chove(v) {
  E.chuva = v;
  E.cob = v ? 0.92 : 0.46;
  if (v) {
    E.fonteA ??= E.fonte;
    E.fonte = 'vol';
  } else if (E.fonteA) {
    E.fonte = E.fonteA;
    E.fonteA = null;
  }
  aplicaLuz(Q.luz);
  marcaTempo();
}
export function marcaTempo() {
  document
    .querySelectorAll('[data-tempo]')
    .forEach(b =>
      b.setAttribute('aria-pressed', (b.dataset.tempo === 'chuva') === !!E.chuva && (E.chuva || b.dataset.tempo === E.fonte)),
    );
}
