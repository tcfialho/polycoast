import * as THREE from 'three';
import { U } from './uniformes.js';

export const O = [-330, -860],
  T = [850, 1160];
export let ALT,
  MW,
  MH,
  LIN,
  NL,
  MATOPX = null;
// a linha do centro da pista tem um ponto a cada 2 m
export function altura(x, z) {
  const u = ((x - O[0]) / T[0]) * MW - 0.5,
    v = ((z - O[1]) / T[1]) * MH - 0.5;
  if (u < 0 || v < 0 || u > MW - 2 || v > MH - 2) return -14;
  const i = u | 0,
    j = v | 0,
    a = u - i,
    b = v - j,
    k = j * MW + i;
  return (ALT[k] * (1 - a) + ALT[k + 1] * a) * (1 - b) + (ALT[k + MW] * (1 - a) + ALT[k + MW + 1] * a) * b;
}
export function pista(s, d = 0, h = 0) {
  const q = Math.min(Math.max(s / 2, 0), NL - 1.001),
    i = q | 0,
    f = q - i,
    a = LIN[i],
    b = LIN[i + 1],
    p = LIN[Math.max(i - 1, 0)],
    n = LIN[Math.min(i + 2, NL - 1)];
  let tx = (b[0] - p[0]) * (1 - f) + (n[0] - a[0]) * f,
    tz = (b[2] - p[2]) * (1 - f) + (n[2] - a[2]) * f;
  const l = Math.hypot(tx, tz);
  tx /= l;
  tz /= l;
  return {
    p: new THREE.Vector3(a[0] + (b[0] - a[0]) * f - tz * d, a[1] + (b[1] - a[1]) * f + h, a[2] + (b[2] - a[2]) * f + tx * d),
    t: new THREE.Vector3(tx, (b[1] - a[1]) / 2, tz),
  };
}
const img = async u => {
  const b = await (await fetch(u)).blob();
  return createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
};
function pixels(i) {
  const c = document.createElement('canvas');
  c.width = i.width;
  c.height = i.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(i, 0, 0);
  return g.getImageData(0, 0, i.width, i.height).data;
}
const tex = (i, srgb, wrap = THREE.RepeatWrapping) => {
  const t = new THREE.Texture(i);
  t.flipY = false;
  t.wrapS = t.wrapT = wrap;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
};
export const bytes = t => {
  const b = atob(t),
    a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a;
};
const NCAM = 11;
export async function carregar(prog) {
  let n = 0;
  const tot = NCAM * 2 + 13,
    ok = p => p.then(r => (prog(++n / tot), r)),
    A = 'a/',
    js = u => ok(fetch(A + u).then(r => r.json()));
  const S = 1024,
    B = S * S * 4,
    D = new Uint8Array(B * NCAM),
    NN = new Uint8Array(B * NCAM),
    mats = Promise.all(
      [...Array(NCAM).keys()].flatMap(i => [
        ok(img(A + `d${i}.webp`).then(b => D.set(pixels(b), i * B))),
        ok(img(A + `n${i}.jpg`).then(b => NN.set(pixels(b), i * B))),
      ]),
    );
  const [mp, pt, ag, ru, ceu, fixo, mundo, mt, nv, fx, ...sk] = await Promise.all([
    ok(img(A + 'mapa.webp')),
    ok(img(A + 'pista.webp')),
    ok(img(A + 'agua.jpg')),
    ok(img(A + 'ruido.webp')),
    js('ceu.json'),
    js('fixo.json'),
    js('mundo.json'),
    ok(img(A + 'mato.webp')),
    ok(img(A + 'nuvem.webp')),
    ok(img(A + 'fixo.webp')),
    ...['dia', 'tarde', 'noite'].map(k => ok(img(A + `ceu_${k}.jpg`))),
  ]);
  {
    // a geometria fixa vem numa imagem sem perda: posições em 16 bits, uma cor e uma classe por triângulo
    const q = pixels(fx),
      N = fixo.n,
      v = i => q[((i / 3) | 0) * 4 + (i % 3)],
      P = new Uint16Array(N * 9),
      C = new Uint8Array(N * 9),
      K = new Uint8Array(N * 3);
    for (let j = 0; j < 9; j++) {
      let a = 0;
      for (let t = 0; t < N; t++) {
        const x = (v(j * N + t) << 8) | v((j + 9) * N + t);
        P[t * 9 + j] = a = fixo.delta ? (a + x) & 65535 : x;
      }
    }
    for (let t = 0; t < N; t++) {
      for (let j = 0; j < 9; j++) C[t * 9 + j] = v((18 + (j % 3)) * N + t);
      K[t * 3] = K[t * 3 + 1] = K[t * 3 + 2] = v(21 * N + t);
    }
    let t = 0;
    fixo.blocos = fixo.blocos.map(b => {
      const r = {
        o: b.slice(0, 3),
        e: b[3],
        p: P.subarray(t * 9, (t + b[4]) * 9),
        c: C.subarray(t * 9, (t + b[4]) * 9),
        k: K.subarray(t * 3, (t + b[4]) * 3),
      };
      t += b[4];
      return r;
    });
  }
  const d = pixels(mp);
  MW = mp.width;
  MH = mp.height;
  const N = MW * MH,
    h = new Uint16Array(N * 2),
    hf = THREE.DataUtils.toHalfFloat;
  ALT = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    ALT[i] = ((d[i * 4] * 256 + d[i * 4 + 1]) / 65535) * 200 - 16;
    h[i * 2] = hf(ALT[i]);
    h[i * 2 + 1] = hf((d[i * 4 + 2] - 128) / 2);
  }
  U.uM.value = new THREE.DataTexture(h, MW, MH, THREE.RGFormat, THREE.HalfFloatType);
  U.uM.value.magFilter = U.uM.value.minFilter = THREE.LinearFilter;
  U.uM.value.needsUpdate = true;
  U.uP.value = tex(pt, 0, THREE.ClampToEdgeWrapping);
  U.uP.value.generateMipmaps = false;
  U.uP.value.minFilter = THREE.LinearFilter;
  LIN = mundo.pista;
  NL = LIN.length;
  const l = new Float32Array(NL * 4);
  LIN.forEach((p, i) => l.set([...p, 1], i * 4));
  U.uLin.value = new THREE.DataTexture(
    l.map(v => v),
    NL,
    1,
    THREE.RGBAFormat,
    THREE.FloatType,
  );
  {
    const hl = new Uint16Array(l.length);
    l.forEach((v, i) => (hl[i] = hf(v)));
    U.uLin.value = new THREE.DataTexture(hl, NL, 1, THREE.RGBAFormat, THREE.HalfFloatType);
  }
  U.uLin.value.magFilter = U.uLin.value.minFilter = THREE.LinearFilter;
  U.uLin.value.needsUpdate = true;
  MATOPX = [pixels(mt), mt.width, mt.height];
  U.uMt.value = tex(mt, 0, THREE.ClampToEdgeWrapping);
  U.uMt.value.generateMipmaps = false;
  U.uMt.value.minFilter = THREE.LinearFilter;
  {
    const q = pixels(nv),
      n = 64,
      a = new Uint8Array(n * n * n * 4);
    for (let z = 0; z < n; z++)
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const i = (((z >> 3) * n + y) * 512 + (z & 7) * n + x) * 4,
            k = ((z * n + y) * n + x) * 4;
          a[k] = q[i];
          a[k + 1] = q[i + 1];
          a[k + 2] = q[i + 2];
          a[k + 3] = 255;
        }
    const t = new THREE.Data3DTexture(a, n, n, n);
    t.format = THREE.RGBAFormat;
    t.type = THREE.UnsignedByteType;
    t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    U.uNv.value = t;
  }
  U.uAg.value = tex(ag);
  U.uR.value = tex(ru);
  for (const t of [U.uAg.value, U.uR.value]) {
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
  }
  await mats;
  for (const [k, a, s] of [
    ['uD', D, 1],
    ['uN', NN, 0],
  ]) {
    const t = new THREE.DataArrayTexture(a, S, S, NCAM);
    t.format = THREE.RGBAFormat;
    t.type = THREE.UnsignedByteType;
    if (s) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    U[k].value = t;
  }
  const ceus = {};
  ['dia', 'tarde', 'noite'].forEach((k, i) => {
    const t = tex(sk[i]);
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    ceus[k] = { t, ...ceu[k] };
  });
  return { fixo, mundo, ceus };
}
