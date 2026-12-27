import { pista } from '../nucleo/mapa.js';
import { U } from '../nucleo/uniformes.js';
import { rng } from '../nucleo/util.js';
import * as THREE from 'three';
import { criarTerreno } from './terreno.js';
import { criarVegetacao } from './vegetacao.js';
import { criarCarros } from './carros.js';
import { criarDetalhes } from './detalhes.js';
import { criarPostes } from './postes.js';
import { criarGaivotas } from './gaivotas.js';
import { criarMar } from './mar.js';
import { criarParticulas } from './particulas/index.js';
import { criarLagarto } from './lagarto.js';
import { criarPecas } from './pecas.js';
import { criarMacaco } from './macaco.js';
import { criarConstrucoes } from './construcoes.js';
import { criarMarcos } from './marcos.js';
import { criarVeleiros } from './veleiros.js';
import { criarCorrida } from './corrida.js';

// Monta o mundo. M é a prancheta: cada criarX lê o que precisa de M e devolve o que os outros usam.
// A ordem importa: ela define os sorteios e a ordem de desenho.
export function montar(cena, { fixo, mundo }) {
  const mundoProps = [],
    uGr = { value: 5 },
    V = new THREE.Vector3(),
    R = rng(7);
  const add = (g, m, o = {}) => {
    const q = new THREE.Mesh(g, m);
    q.castShadow = o.sombra !== false;
    q.receiveShadow = true;
    if (o.camada) q.layers.set(o.camada);
    (o.pai || cena).add(q);
    return q;
  };
  U.uHo.value.set(...mundo.hotel.o);
  U.uHx.value.set(...mundo.hotel.x).normalize();
  U.uHn.value
    .set(...mundo.hotel.n)
    .normalize()
    .multiplyScalar(1); // normal da fachada, para a pista
  const M = { cena, fixo, mundo, mundoProps, uGr, V, R, add };
  for (const cria of [
    criarTerreno,
    criarVegetacao,
    criarCarros,
    criarDetalhes,
    criarPostes,
    criarGaivotas,
    criarMar,
    criarParticulas,
    criarLagarto,
    criarPecas,
    criarMacaco,
    criarConstrucoes,
    criarMarcos,
    criarVeleiros,
    criarCorrida,
  ])
    cria(M);

  // o que se mexe, uma vez por quadro
  const anda = t => {
    M.marcos(t);
    M.andaLag(t);
    M.andaBarco(t);
    M.macacoAnda(t);
    M.vida.anda(t);
    M.andaCarros(t);
    M.andaGaivotas(t);
  };
  // o que a câmera enxerga, uma vez por ponto de vista
  const visiveis = cam => {
    M.FRU.setFromProjectionMatrix(M.PMX.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    M.verde.anda(cam);
    M.vegeta(cam);
    M.vida.corta(cam);
    M.arco(cam);
    M.poupa(cam);
    M.macacoVe(cam);
    M.ordenaPostes(cam);
  };
  const noHotel = (x, y, z) =>
    new THREE.Vector3(...mundo.hotel.o)
      .addScaledVector(U.uHx.value, x)
      .addScaledVector(U.uHn.value, z)
      .add(new THREE.Vector3(0, y, 0));
  const prepara = () => {
    M.prepara();
    M.preparaP();
    M.verde.prepara();
  };
  return {
    vida: M.vida,
    volante: M.volante,
    macaco: M.macaco,
    salta: M.salta,
    bicho: M.bicho,
    comFesta: M.comFesta,
    pista,
    verde: M.verde,
    props: mundoProps,
    uGr,
    agua: M.agua,
    uW: M.uW,
    parts: M.parts,
    vols: M.vols,
    carros: M.carros,
    anda,
    visiveis,
    noHotel,
    prepara,
  };
}
