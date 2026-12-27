import { geo } from '../nucleo/util.js';
import * as THREE from 'three';
import * as F1 from '../carro/modelo.js';
import { matCena } from './material-cena.js';
import { pista } from '../nucleo/mapa.js';

export function criarCarros(M) {
  const { cena, add, mt } = M;
  // ---- carros de fórmula
  const peca = (f, pai) => {
    const L = [[], []];
    for (let t = 0; t < f.K.length; t += 3) L[f.K[t] > 24.5 && f.K[t] < 26.5 ? 1 : 0].push(t);
    return L.map((l, j) => {
      if (!l.length) return null;
      const P = new Float32Array(l.length * 9),
        C = new Uint8Array(l.length * 9),
        K = new Uint8Array(l.length * 3);
      l.forEach((t, i) => {
        P.set(f.P.slice(t * 3, t * 3 + 9), i * 9);
        C.set(f.C.slice(t * 3, t * 3 + 9), i * 9);
        K.set(f.K.slice(t, t + 3), i * 3);
      });
      return add(geo(P, C, K), j ? mTinta : mt, { pai });
    }).filter(Boolean);
  };
  const mk = v => {
    const o = new THREE.Group(),
      L = F1.LIBRE[v];
    peca(F1.carroceria(L), o);
    const cp = new THREE.Group();
    cp.position.set(0, 0.775, 0.1);
    peca(F1.capacete(), cp);
    o.add(cp);
    o.capacete = cp;
    o.rodas = [
      [0.8, -1.65, 0.32],
      [-0.8, -1.65, 0.32],
      [0.78, 1.55, 0.42],
      [-0.78, 1.55, 0.42],
    ].map(([x, z, l]) => {
      const e = new THREE.Group(),
        g = new THREE.Group();
      g.position.set(x, 0.355, z);
      g.add(e);
      e.add(...peca(F1.roda(l, Math.sign(x)), e));
      o.add(g);
      return { g, e, frente: z < 0 };
    });
    cena.add(o);
    return o;
  };
  const mTinta = matCena(
    'tinta',
    { fisico: 1, mat: { clearcoat: 1, clearcoatRoughness: 0.03 } },
    {
      cor: `
        rgh=.34;
        if(uMolh>.05){
          vec2 q=(abs(Ng.y)>.6?P.xz:abs(Ng.x)>abs(Ng.z)?P.zy:P.xy);
          q=(abs(Ng.y)>.6?vec2(dot(P.xz-cameraPosition.xz*0.,vec2(1.,0.)),P.z):q);
          vec3 l=vO*34.;
          vec3 g=floor(l);
          vec3 h=h31(dot(g,vec3(1.,57.,113.)));
          vec3 e=fract(l)-.5-(h-.5)*.4;
          float d=length(e);
          float g_=f_lat*uMolh*smoothstep(.36*h.x+.10,.0,d)*step(.35,h.y);
          Nw=normalize(Nw+e*g_*11.);
          rgh=mix(rgh,.03,g_);
          diffuseColor.rgb*=1.-.55*g_;
          diffuseColor.rgb+=.35*smoothstep(.10,.02,length(e-vec3(-.03,.07,.03)))*g_;
        }
      `,
      topoV: 'varying vec3 vO;',
      topoF: 'varying vec3 vO;',
      vpos: 'vO=position;',
    },
  );
  const carros = ['verm', 'amar', 'verde'].map(mk),
    parado = mk('verde');
  const poeC = (o, s, d) => {
    const a = pista(s, d, 0.01);
    o.position.copy(a.p);
    o.rotation.order = 'YXZ';
    o.rotation.y = Math.atan2(-a.t.x, -a.t.z);
    o.rotation.x = Math.atan(a.t.y);
  };
  poeC(parado, 281, 4.5);
  const volante = (() => {
    const g = new THREE.Group(),
      v = new THREE.Group();
    peca(F1.cockpit(F1.LIBRE.verm), g);
    peca(F1.bracos(), g);
    peca(F1.volanteF1(), v);
    v.position.set(0, 0.64, -0.385);
    v.rotation.x = -0.3;
    v.rotation.order = 'XYZ';
    g.add(v);
    g.visible = false;
    carros[0].add(g);
    v.dentro = q => {
      g.visible = q;
      carros[0].capacete.visible = !q;
    };
    return v;
  })();
  Object.assign(M, { carros, poeC, volante });
}
