import { plantar } from './grama.js';
import { objetos } from './objetos-pista.js';
import { geo } from '../nucleo/util.js';
import { pista, altura, MATOPX } from '../nucleo/mapa.js';
import { U, F } from '../nucleo/uniformes.js';
import { GLSL, SOMBRA } from '../nucleo/glsl.js';
import { SOMNUV } from '../ceu/nuvens.js';
import { vidaMar } from './vida-mar.js';
import { remendo } from '../nucleo/material.js';

export function criarDetalhes(M) {
  const { cena, mundoProps, uGr, add, mt } = M;
  objetos(
    cena,
    (g, m) => {
      const o = add(g, m);
      mundoProps.push(o);
      return o;
    },
    geo,
    mt,
    pista,
    altura,
  );
  const verde = plantar(cena, U, F, GLSL, SOMBRA + SOMNUV, { uGr, altura });
  if (MATOPX) verde.mascara(...MATOPX);
  const vida = vidaMar(cena, U, remendo, pista, altura);
  mundoProps.push(...vida.lista);
  Object.assign(M, { verde, vida });
}
