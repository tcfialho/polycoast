import { matCena } from './material-cena.js';
import { rng, geo } from '../nucleo/util.js';
import * as THREE from 'three';
import { bytes, altura } from '../nucleo/mapa.js';

export function criarVegetacao(M) {
  const { cena, mundo, add, mt } = M;
  // ---- pedras, moitas e palmeiras repetidas
  const vento = `
    {
      vec3 o=(modelMatrix*IM*vec4(0.,0.,0.,1.)).xyz;
      float y=max(position.y,0.);
      float g=.55+.45*sin(uT*.7+o.z*.05);
      float a=f_ven*uAmp*g;
      transformed.x+=a*y*y*(sin(uT*1.3+o.x*.3+o.z*.2)+.4*sin(uT*3.1+position.x*1.5+o.z));
      transformed.z+=a*y*y*.6*cos(uT*1.7+o.z*.4+position.z*1.2);
      transformed.y+=f_ven*uAmp*4.*sin(uT*2.7+position.x*2.1+position.z*1.7+o.x)*length(position.xz);
    }
  `;
  // palmeiras assadas por ladrilho: a origem e o giro de cada uma viajam no vértice
  const ventoP = vento
    .replace('(modelMatrix*IM*vec4(0.,0.,0.,1.)).xyz', 'aO')
    .replaceAll('transformed', 'tl')
    .replaceAll('position', 'pl')
    .replace(
      /^\s*\{/,
      `
        {
          float e2=dot(aR,aR);
          vec3 w_=position-aO;
          vec3 pl=vec3(aR.x*w_.x-aR.y*w_.z,w_.y*sqrt(e2),aR.y*w_.x+aR.x*w_.z)/e2;
          vec3 tl=pl;
      `,
    )
    .replace(/\}\s*$/, ' tl-=pl; transformed+=vec3(aR.x*tl.x+aR.y*tl.z,tl.y*sqrt(e2),aR.x*tl.z-aR.y*tl.x); }');
  // moita: a fração de folhas cai com a distância; cada folha encolhe até sumir e as que ficam crescem
  const FRAC = d => Math.max(0.2, d < 28 ? 1 : 28 / d),
    LODM = `
      {
        float d_=distance((IM*vec4(0.,0.,0.,1.)).xyz,uCam)*2.14/projectionMatrix[1][1];
        float fr=clamp(28./max(d_,1.),.20,1.);
        if(aF.w>=0.) transformed=aF.xyz+(transformed-aF.xyz)*min(inversesqrt(fr),2.)*(fr>.999?1.:clamp((fr-aF.w)/.06,0.,1.));
      }
    `;
  const folha = (amp, tipo) =>
    matCena(
      tipo,
      {},
      {
        k: '30.',
        topoV: 'uniform float uAmp;' + (tipo === 'palma' ? 'attribute vec3 aO; attribute vec2 aR;' : 'attribute vec4 aF;'),
        vpos: tipo === 'palma' ? ventoP : LODM + vento,
        u: { uAmp: { value: amp } },
        cor: 'rgh=.5; diffuseColor.rgb*=mix(.85,1.15,h11(floor(P.x*.11)+floor(P.z*.13)*7.))*1.15;',
        luz: `
          {
            vec3 L=vis(uSun);
            float w=pow(sat(dot(normalize(vViewPosition),-L)),2.)*.9+.35;
            reflectedLight.directDiffuse+=f_tra*step(diffuseColor.r,diffuseColor.g)*diffuseColor.rgb*vec3(1.3,1.35,.45)*directLight.color*w*sat(.35-dot(normal,L)*.65)*.65;
          }
        `,
      },
    );
  // moita: miolo escuro e muitas folhas dobradas em volta, em vez de um bloco verde
  const moita = (sem, det = 1) => {
    const R = rng(sem),
      P = [],
      C = [],
      K = [],
      AF = [],
      v = (...a) => new THREE.Vector3(...a);
    const tri = (a, b, c, cor) => {
      P.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      for (let i = 0; i < 3; i++) {
        C.push(...cor.map(x => Math.min(255, Math.round(Math.sqrt(x) * 255))));
        K.push(0);
      }
    };
    const lob = [...Array(4)].map((_, i) => {
      const a = i * 1.7 + R() * 1.2,
        d = i ? 0.38 + 0.18 * R() : 0;
      return [v(Math.cos(a) * d, 0.34 + (i ? -0.1 + 0.18 * R() : 0.1), Math.sin(a) * d), i ? 0.42 + 0.14 * R() : 0.58];
    });
    const ico = new THREE.IcosahedronGeometry(det ? 1 : 1.08, det).attributes.position;
    for (const [c, r] of lob)
      for (let i = 0; i < ico.count; i += 3) {
        const q = [0, 1, 2].map(j =>
          v()
            .fromBufferAttribute(ico, i + j)
            .multiplyScalar(r * 0.55)
            .add(c),
        );
        tri(q[0], q[1], q[2], [0.018, 0.04, 0.01]);
        for (let j = 0; j < 3; j++) AF.push(0, 0, 0, -1);
      }
    const miolo = P.length / 3;
    const N = 230;
    for (let i = 0; i < N; i++) {
      const [c, r] = lob[i % 4],
        y = 1 - 1.35 * R(),
        a = R() * 6.283,
        h = Math.sqrt(Math.max(0, 1 - y * y)),
        n = v(h * Math.cos(a), y, h * Math.sin(a)),
        o = n
          .clone()
          .multiplyScalar(r * (0.52 + 0.4 * R()))
          .add(c);
      if (o.y < 0.02) o.y = 0.02 + 0.1 * R();
      const t = v(R() - 0.5, 0.25 + R() * 0.5, R() - 0.5)
          .addScaledVector(n, 0.55)
          .normalize(),
        l = v().crossVectors(t, n).normalize(),
        T = 0.2 + 0.15 * R(),
        W = T * 0.34,
        nn = v().crossVectors(l, t).normalize();
      if (nn.dot(n) < 0) nn.negate();
      const m = o.clone().addScaledVector(t, T * 0.48),
        p = o
          .clone()
          .addScaledVector(t, T)
          .addScaledVector(nn, -T * 0.22),
        e = m
          .clone()
          .addScaledVector(l, W)
          .addScaledVector(nn, T * 0.1),
        d = m
          .clone()
          .addScaledVector(l, -W)
          .addScaledVector(nn, T * 0.1),
        k = (0.72 + 0.5 * R()) * (0.55 + 0.6 * Math.max(0, Math.min(1, o.y))),
        cor = [0.085 * k, 0.185 * k, 0.03 * k],
        cor2 = cor.map(x => x * 1.16);
      tri(o, e, p, cor);
      tri(o, p, d, cor2);
      for (let j = 0; j < 6; j++) AF.push(m.x, m.y, m.z, i / N);
    }
    const g = geo(new Float32Array(P), new Uint8Array(C), new Uint8Array(K));
    g.setAttribute('aF', new THREE.Float32BufferAttribute(AF, 4));
    g.userData = { miolo, N };
    return g;
  };
  const mF = folha(0.0016, 'palma'),
    mM = folha(0.004, 'moita'),
    e4 = new THREE.Matrix4();
  const ladP = {},
    ladR = {},
    MOI = [];
  // bosque no platô: copas fechadas por onde o sol baixo atravessa
  const BOSQUE = [
    [23, -512, 1.25, 0],
    [22.5, -519.5, 1.2, 2.1],
    [27, -522.5, 1.3, 4],
    [29, -514, 1.35, 1.2],
    [31.5, -518.6, 1.25, 5.2],
    [34, -524.5, 1.4, 3.1],
    [36, -511.5, 1.3, 2.6],
    [37.5, -520, 1.45, 0.6],
    [41, -515.6, 1.3, 4.4],
    [43, -525, 1.4, 1.8],
    [26.5, -506.5, 1.35, 3.6],
    [32.5, -506, 1.3, 5.8],
    [18.5, -524.5, 1.3, 1],
    [46, -519.5, 1.4, 2.4],
    [30, -529, 1.35, 0.3],
    [39, -505, 1.3, 4.9],
    [20, -505, 1.2, 2.9],
  ];
  for (const n in mundo.inst) {
    const q = mundo.inst[n],
      p = new Float32Array(bytes(q.p).buffer),
      c = bytes(q.c);
    let M = new Float32Array(bytes(q.m).buffer);
    if (q.tipo === 'palma') {
      const k = Object.keys(mundo.inst)
          .filter(z => mundo.inst[z].tipo === 'palma')
          .indexOf(n),
        m = new THREE.Matrix4(),
        z = [...M];
      BOSQUE.forEach(([x, y, e, a], i) => {
        if (i % 5 === k)
          z.push(
            ...m
              .makeRotationY(a)
              .scale(new THREE.Vector3(e, e, e))
              .setPosition(x, altura(x, y) - 0.15, y).elements,
          );
      });
      M = new Float32Array(z);
    }
    if (q.tipo === 'moita' || q.tipo === 'pedra') {
      const z = [];
      for (let i = 0; i < M.length; i += 16)
        if (Math.hypot(M[i + 12] - 21, M[i + 14] + 514) > 9.5) z.push(...M.subarray(i, i + 16));
      M = new Float32Array(z);
    }
    const N = M.length / 16;
    const semM = n.length * 31 + n.charCodeAt(n.length - 1);
    let g2 = null;
    const g =
      q.tipo === 'moita'
        ? moita(semM)
        : q.tipo === 'pedra'
          ? (g2 = geo(p, c, new Uint8Array(p.length / 3)))
          : geo(p, c, new Uint8Array(p.length / 3));
    if (q.tipo === 'moita') {
      const pos = new Float32Array(N * 4);
      for (let i = 0; i < N; i++) {
        const o = i * 16,
          e = Math.hypot(M[o], M[o + 1], M[o + 2]);
        pos.set([M[o + 12], M[o + 13] + 0.5 * e, M[o + 14], 1.45 * e], i * 4);
      }
      const gl = moita(semM, 0),
        lods = [
          [g, 0],
          [g, 45],
          [gl, 95],
          [gl, 140],
        ].map(([G, d]) => {
          const h = new THREE.BufferGeometry();
          for (const k in G.attributes) h.setAttribute(k, G.attributes[k]);
          h.setDrawRange(0, G.userData.miolo + 6 * Math.ceil(G.userData.N * FRAC(d)));
          const o = new THREE.InstancedMesh(h, mM, N);
          o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          o.receiveShadow = true;
          o.frustumCulled = false;
          o.count = 0;
          o.layers.set(1);
          cena.add(o);
          return o;
        });
      MOI.push({ M, N, pos, lods });
      continue;
    }
    const D = q.tipo === 'palma' ? ladP : ladR;
    for (let i = 0; i < N; i++)
      (D[Math.floor(M[i * 16 + 12] / 70) + ',' + Math.floor(M[i * 16 + 14] / 70)] ||= []).push([
        g,
        g2,
        M.subarray(i * 16, i * 16 + 16),
      ]);
  }
  // junta em uma malha só tudo o que é do mesmo material e do mesmo ladrilho
  const assa = (L, q, ori) => {
    let nv = 0,
      ni = 0;
    for (const l of L) {
      nv += l[q].attributes.position.count;
      ni += l[q].index ? l[q].index.count : l[q].attributes.position.count;
    }
    const p = new Float32Array(nv * 3),
      nn = new Float32Array(nv * 3),
      c = new Uint8Array(nv * 3),
      k = new Uint8Array(nv),
      id = new Uint32Array(ni),
      aO = ori && new Float32Array(nv * 3),
      aR = ori && new Float32Array(nv * 2),
      nm = new THREE.Matrix3(),
      v = new THREE.Vector3();
    let o = 0,
      w = 0;
    for (const l of L) {
      const G = l[q],
        P = G.attributes.position,
        n = P.count,
        m = l[2];
      e4.fromArray(m);
      nm.getNormalMatrix(e4);
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(P, i)
          .applyMatrix4(e4)
          .toArray(p, (o + i) * 3);
        v.fromBufferAttribute(G.attributes.normal, i)
          .applyMatrix3(nm)
          .normalize()
          .toArray(nn, (o + i) * 3);
        if (ori) {
          aO.set([m[12], m[13], m[14]], (o + i) * 3);
          aR.set([m[0], m[8]], (o + i) * 2);
        }
      }
      c.set(G.attributes.cor.array, o * 3);
      k.set(G.attributes.cls.array, o);
      const I = G.index;
      for (let i = 0; i < (I ? I.count : n); i++) id[w++] = o + (I ? I.array[i] : i);
      o += n;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
    g.setAttribute('cor', new THREE.BufferAttribute(c, 3, true));
    g.setAttribute('cls', new THREE.BufferAttribute(k, 1));
    if (ori) {
      g.setAttribute('aO', new THREE.BufferAttribute(aO, 3));
      g.setAttribute('aR', new THREE.BufferAttribute(aR, 2));
    }
    g.setIndex(new THREE.BufferAttribute(id, 1));
    g.computeBoundingSphere();
    return g;
  };
  for (const k in ladP) add(assa(ladP[k], 0, 1), mF);
  const PED = Object.values(ladR).map(L => {
    const a = add(assa(L, 0), mt),
      b = add(assa(L, 1), mt);
    b.visible = false;
    return { a, b, s: a.geometry.boundingSphere };
  });
  // por quadro: moitas visíveis entram na lista da sua distância; pedras trocam de malha com folga
  const FRU = new THREE.Frustum(),
    PMX = new THREE.Matrix4(),
    ESF = new THREE.Sphere();
  const vegeta = cam => {
    const z = 2.14 / cam.projectionMatrix.elements[5],
      c = cam.position;
    for (const { M, N, pos, lods } of MOI) {
      for (const o of lods) o.count = 0;
      for (let i = 0; i < N; i++) {
        const x = pos[i * 4],
          y = pos[i * 4 + 1],
          w = pos[i * 4 + 2];
        ESF.center.set(x, y, w);
        ESF.radius = pos[i * 4 + 3];
        if (!FRU.intersectsSphere(ESF)) continue;
        const o = i * 16,
          dx = M[o + 12] - c.x,
          dy = M[o + 13] - c.y,
          dz = M[o + 14] - c.z,
          d = Math.sqrt(dx * dx + dy * dy + dz * dz) * z,
          l = lods[d < 45.1 ? 0 : d < 95.1 ? 1 : d < 140.1 ? 2 : 3],
          A = l.instanceMatrix.array,
          j = l.count++ * 16;
        for (let k = 0; k < 16; k++) A[j + k] = M[o + k];
      }
      for (const o of lods) {
        o.visible = o.count > 0;
        if (o.visible) {
          o.instanceMatrix.clearUpdateRanges();
          o.instanceMatrix.addUpdateRange(0, o.count * 16);
          o.instanceMatrix.needsUpdate = true;
        }
      }
    }
    for (const q of PED) {
      const d = (q.s.center.distanceTo(c) - q.s.radius) * z,
        lg = q.b.visible ? d > 150 : d > 170;
      q.b.visible = lg;
      q.a.visible = !lg;
    }
  };
  Object.assign(M, { FRU, PMX, vegeta });
}
