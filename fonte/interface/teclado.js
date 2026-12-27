import { E } from '../nucleo/estado.js';
import { compara } from './painel.js';

export const tec = {};
addEventListener('keydown', e => {
  if (/INPUT|BUTTON/.test(e.target.tagName) && e.key === ' ') return;
  const k = e.key.toLowerCase();
  tec[k] = 1;
  tec.shift = e.shiftKey;
  if (k === 'c' && !e.ctrlKey && !e.metaKey) compara(E.ab ? null : { id: 'tudo' });
  if (k === 'p') E.pausa = !E.pausa;
  if (k === 'h') document.body.classList.toggle('limpo');
});
addEventListener('keyup', e => {
  tec[e.key.toLowerCase()] = 0;
  tec.shift = e.shiftKey;
});
