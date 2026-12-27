import { $ } from '../nucleo/render.js';
import { E, Q } from '../nucleo/estado.js';
import { passo } from '../laco.js';

let media = 17;
let espera = 2;
let ruim = 0;
let bom = 0;
let subidas = 0;
export function ciclo(agora) {
  requestAnimationFrame(ciclo);
  const real = agora - Q.ant;
  Q.ant = agora;
  if (real > 1000) return;
  const dt = Math.min(0.1, real / 1000);
  passo(dt);
  media += (real - media) * 0.06;
  espera -= dt;
  if (espera < 0) {
    $('#fps').textContent = `${Math.round(1000 / media)} fps · ${Q.T.W}×${Q.T.H}`;
    if (E.auto) {
      // mantém 30 quadros por segundo com folga: primeiro a resolução, depois o número de amostras
      const alvo = 16.7;
      if (media > alvo * 1.16) {
        ruim++;
        bom = 0;
        if (ruim > 2) {
          if (E.escala > 0.5) {
            E.escala = Math.max(0.5, E.escala * Math.max(0.82, Math.sqrt(alvo / media)));
          } else if (E.teto > 2.4e6) {
            E.teto = 2.3e6;
            E.escala = 0.6;
          } else if (E.qual < 2) E.qual = 2;
          else if (media > 34 && E.escala > 0.4) E.escala = Math.max(0.4, E.escala * 0.9);
          ruim = 0;
          bom = -4;
        }
      } else {
        ruim = 0;
        if (++bom > 8 && subidas < 4 && E.teto < 3e6 && media < alvo * 1.06) {
          E.teto = 3.7e6;
          subidas += 2;
          bom = -10;
        } else if (bom > 8 && subidas < 4 && E.escala < 0.8) {
          E.escala = Math.min(0.8, E.escala * 1.1);
          subidas++;
          bom = -10;
        }
      }
      espera = 0.6;
    } else espera = 0.5;
  }
}
