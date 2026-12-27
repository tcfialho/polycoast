import { TEC } from '../tecnicas.js';
import { $ } from '../nucleo/render.js';
import { E, est } from '../nucleo/estado.js';
import { vaiPara } from '../camera/cameras.js';
import { pinta } from './painel.js';

const ORDEM = [
  'ton',
  'exa',
  'ceu',
  'som',
  'tex',
  'ccn',
  'cmt',
  'gvo',
  'gcl',
  'gcm',
  'gpr',
  'nrm',
  'msk',
  'dec',
  'geo',
  'pom',
  'int',
  'gls',
  'esp',
  'mic',
  'fre',
  'abs',
  'pla',
  'ref',
  'cau',
  'esm',
  'esc',
  'bri',
  'fil',
  'sss',
  'taa',
  'ao',
  'neb',
  'rai',
  'tra',
  'ven',
  'imp',
  'got',
  'mar',
  'enc',
  'ctl',
  'gai',
  'fol',
  'pol',
  'cin',
  'est',
  'fai',
  'vag',
  'ins',
  'exl',
  'hal',
  'dof',
  'mot',
  'gra',
  'vin',
  'abe',
  'gro',
  'nit',
];
export function avanca(dt) {
  E.mt -= dt;
  if (E.mt > 0) return;
  E.mi++;
  if (E.mi >= ORDEM.length) {
    E.montar = 0;
    for (const q in est) est[q] = 1;
    $('#ficha').hidden = true;
    pinta();
    return;
  }
  const id = ORDEM[E.mi],
    t = TEC.find(t => t[0] === id);
  est[id] = 1;
  E.mt = 2.4;
  if (E.cam !== t[5] && t[5] !== 'carro' && !/vag|ins/.test(id)) vaiPara(t[5], 1.3);
  $('#ficha').hidden = false;
  $('#modos').hidden = true;
  $('#fecha').hidden = true;
  $('#fnome').textContent = t[3];
  $('#fdesc').textContent = t[4];
  pinta();
}
