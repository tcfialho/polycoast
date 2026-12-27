import { U, F } from './nucleo/uniformes.js';
import { altura, carregar } from './nucleo/mapa.js';
import { montar } from './mundo/index.js';
import { apresentacao } from './apresentacao/show.js';
import { $, R, cena, cam, ctl } from './nucleo/render.js';
import { ceus2, LUZ, solLivre, aplicaLuz } from './ceu/ceu.js';
import { E, est, Q } from './nucleo/estado.js';
import { ponto, lente, vaiPara } from './camera/cameras.js';
import { noVolante } from './camera/cockpit.js';
import { segue } from './camera/perseguicao.js';
import { fotografa, passo } from './laco.js';
import { chove, marcaTempo } from './clima.js';
import { painel, pinta, compara, mostra } from './interface/painel.js';
import { ciclo } from './interface/desempenho.js';
import { preparaPasses, aquece } from './interface/aquecimento.js';

export const api = {
  aquece,
  preparaPasses,
  altura,
  E,
  est,
  F,
  U,
  R,
  cam,
  ctl,
  vaiPara,
  aplicaLuz,
  chove,
  TEMPO: U,
  passo,
  compara,
  mostra,
  cena,
  get mundo() {
    return Q.mundo;
  },
  get T() {
    return Q.T;
  },
  reset() {
    Q.histOk = [false, false];
    Q.exOk = [0, 0];
  },
};
window.demo = api;
async function inicio() {
  try {
    if (!R.getContext().getExtension('EXT_color_buffer_float') && !R.getContext().getExtension('EXT_color_buffer_half_float'))
      throw new Error('sem HDR');
    const pp = window.__teste ? null : preparaPasses();
    const b = await carregar(p => {
      $('#barra').style.width = p * 100 + '%';
      $('#carga').textContent = `Carregando a enseada, ${Math.round(p * 100)}%`;
    });
    $('#carga').textContent = 'Montando a cena. Pode levar alguns segundos';
    await new Promise(r => setTimeout(r, 30));
    Q.ceus = b.ceus;
    Q.mundo = montar(cena, b);
    Q.mundo.prepara();
    painel();
    U.uSomN.value = 1;
    aplicaLuz('dia');
    marcaTempo();
    vaiPara('enseada', 0);
    if (window.__teste) {
      window.__pronto = true;
      return;
    }
    await pp;
    await aquece();
    passo(0.016);
    $('#carga').textContent = 'Pronto. Use o som ligado.';
    $('#trilho').hidden = true;
    $('#entrada').hidden = false;
    $('#assistir').focus();
    requestAnimationFrame(t => {
      Q.ant = t;
      ciclo(t);
    });
  } catch (e) {
    console.error(e);
    window.__erro = String(e.stack || e);
    $('#carga').textContent = 'Esta demo precisa de WebGL 2 com placa de vídeo. Tente outro navegador ou um computador.';
  }
}
const show = apresentacao({
  noVolante,
  segue,
  E,
  U,
  F,
  est,
  cam,
  ctl,
  mundo: () => Q.mundo,
  altura,
  vaiPara,
  aplicaLuz,
  solLivre,
  ponto,
  lente,
  pinta,
  compara,
  marcaTempo,
  fotografa,
  LUZ,
  ceus2,
  foco: v => {
    Q.foco = Q.focoAlvo = v;
  },
  abre: v => {
    Q.abre = v;
  },
  corte0: () => {
    Q.histOk = [false, false];
    Q.exOk = [0, 0];
  },
});
$('#assistir').onclick = () => {
  $('#capa').remove();
  show.comeca();
};
$('#explorar').onclick = () => $('#capa').remove();
$('#ver').onclick = () => show.comeca();
api.show = show;
inicio();
