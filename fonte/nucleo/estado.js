import { F } from './uniformes.js';
import { TEC } from '../tecnicas.js';

// Estado que muda durante o quadro e é lido por mais de um módulo. O comentário diz quem manda em cada campo.
export const Q = {
  T: null, // nucleo/alvos.js
  histOk: [false, false], // nucleo/alvos.js
  refOk: 0, // nucleo/alvos.js
  volOk: [0, 0], // nucleo/alvos.js
  ceus: undefined, // ceu/ceu.js
  mundo: undefined, // ceu/ceu.js
  luz: 'dia', // ceu/ceu.js
  L_: undefined, // ceu/ceu.js
  exOk: [0, 0], // nucleo/alvos.js
  quadro: 0, // quadro.js
  foco: 12, // quadro.js
  focoAlvo: 12, // quadro.js
  abre: 1, // quadro.js
  abAntes: false, // quadro.js
  fimVelho: false, // quadro.js
  copiaRuim: false, // imagem/copia.js
  refFeito: 0, // quadro.js
  ant: 0, // interface/desempenho.js
};
// ---------- estado
export const E = {
  capacete: 1,
  chuva: 0,
  fonte: 'vol',
  cob: 0.46,
  molhado: 0,
  mar: 1,
  cam: 'enseada',
  seg: true,
  ab: null,
  modo: 'dividir',
  corte: 0.5,
  escala: 0.67,
  teto: 2.4e6,
  qual: 1,
  auto: true,
  pausa: false,
  voo: null,
  montar: 0,
};
export const est = {};
TEC.forEach(t => (est[t[0]] = 1));
export const poe = m => {
  for (const k in F) F[k].value = m[k];
};
