import * as THREE from 'three';
import { U } from '../nucleo/uniformes.js';
import { CAMS } from '../tecnicas.js';
import { $, R, cena, cam } from '../nucleo/render.js';
import { tri, ct, PASSES } from '../nucleo/passe.js';
import { NF, passoCeu, ceuPasso, usaCeu, aplicaLuz } from '../ceu/ceu.js';
import { aguaV } from '../quadro.js';
import { E, Q } from '../nucleo/estado.js';
import { vaiPara } from '../camera/cameras.js';
import { chove } from '../clima.js';
import { dims, passo } from '../laco.js';

// compila tudo antes de começar: primeiro em paralelo no driver, depois um quadro escondido de cada clima
const prazo = (p, s) => Promise.race([p, new Promise(r => setTimeout(r, s * 1000))]);
export function preparaPasses() {
  passoCeu(40, NF);
  passoCeu(26, 8);
  const g = new THREE.Scene();
  for (const M of PASSES) {
    const q = new THREE.Mesh(tri.geometry, M);
    q.frustumCulled = false;
    g.add(q);
  }
  return prazo(R.compileAsync(g, ct), 25);
}
export async function aquece() {
  dims();
  const e0 = E.escala,
    a0 = E.auto,
    t0 = U.uT.value,
    conta = f => {
      const c = $('#carga');
      if (c) c.textContent = `Preparando os efeitos, ${f}%`;
    },
    pausa = () => new Promise(r => setTimeout(r, 0));
  ceuPasso(1);
  usaCeu(1);
  conta(10);
  await pausa();
  R.clippingPlanes = [];
  for (const l of [0, 1, 2, 3]) cam.layers.enable(l);
  await prazo(R.compileAsync(cena, cam), 25);
  cam.layers.set(0);
  conta(60);
  E.escala = 0.2;
  E.auto = false;
  const quadros = [
    ['enseada', 'tarde', 0, 'esp'],
    ['chuvaperto', 'dia', 1, 'ane'],
    ['carro', 'noite', 1, 'snu'],
    ['saida', 'noite', 0, null],
    ['grid', 'dia', 0, null],
    ['enseada', 'dia', 0, 'esp'],
  ];
  for (let i = 0; i < quadros.length; i++) {
    const [c, l, ch, ab] = quadros[i];
    if (!CAMS[c]) continue;
    chove(ch);
    U.uChuva.value = U.uMolh.value = E.molhado = ch;
    aplicaLuz(l);
    vaiPara(c, 0);
    E.ab = ab ? { id: ab } : null;
    Q.mundo.comFesta(i === 4 ? 2 : 1);
    passo(0.016);
    conta(60 + Math.round((40 * (i + 1)) / quadros.length));
    await pausa();
  }
  E.ab = null;
  chove(0);
  E.molhado = 0;
  U.uChuva.value = U.uMolh.value = 0;
  E.escala = e0;
  E.auto = a0;
  U.uT.value = t0;
  Q.mundo.comFesta(1);
  aplicaLuz('dia');
  vaiPara('enseada', 0);
  Q.refOk = 0;
  aguaV[0] = aguaV[1] = 1;
  Q.histOk = [false, false];
  Q.exOk = [0, 0];
}
