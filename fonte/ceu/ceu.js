import * as THREE from 'three';
import { U, F } from '../nucleo/uniformes.js';
import { NUV, CEU } from './nuvens.js';
import { R, cena, sol, cinza } from '../nucleo/render.js';
import { passe, roda, alvo } from '../nucleo/passe.js';
import { E, est, Q } from '../nucleo/estado.js';
import { marcaIndisp } from '../interface/painel.js';

// ---------- céu gerado: uma faixa por quadro, para o custo caber em 30 fps
export const NF = 32,
  ceus2 = [0, 1].map(() => ({ rt: null, faixa: 0, suj: 2 })),
  DOCEU = { atm: 1, deg: 1, hor: 1, cvo: 1, pwo: 1, lnu: 1, crt: 1, tudo: 1 };
const mCeuG = {};
export const passoCeu = (q, n) =>
  (mCeuG[q + '_' + n] ||= passe(
    `${NUV}${CEU.replace(/in vec2 v;\s*out vec4 o;/, '')
      .replaceAll('FAIXAS', n)
      .replaceAll('PASSOS', q)}`,
  ));
export function ceuPasso(k) {
  const g = ceus2[k];
  if (!g.rt) g.rt = [0, 1].map(() => alvo(1536, 640, { wrapS: THREE.RepeatWrapping }));
  const vivo = E.ceuVivo && !g.suj,
    m = passoCeu(vivo ? 26 : E.qual ? 40 : 56, vivo ? 8 : NF),
    f = Q.ceus[Q.luz];
  const passa = fx => {
    const [a, b] = g.rt;
    roda(m, a, {
      uCeuK: ceuKG,
      uFonte: E.fonte === 'vol' ? 1 : 0,
      uAnt: 0,
      uFaixa: fx,
      uVelho: b.texture,
      uFoto: f.t,
      uFotoK: fotoK,
      uCob: E.cob,
    });
    g.rt.reverse();
  };
  if (g.suj) {
    g.suj = 0;
    g.faixa = 0;
    passa(-1);
    if (k === 1) ambiente();
  } else {
    if (g.faixa >= (vivo ? 8 : NF)) g.faixa = 0;
    passa(g.faixa++);
    if (vivo && k === 1 && Q.quadro % 12 === 0) ambiente();
  }
}
export const usaCeu = k => {
  mCeu.uniforms.t.value = Q.mundo.uW.uCeu.value = ceus2[k].rt[1].texture;
};
export const ceuKG = new THREE.Vector4(6, 9, 0, 1),
  fotoK = new THREE.Vector4();
// ---------- céu
const mCeu = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    f_dis: F.dis,
    uFlash: U.uFlash,
    uT: U.uT,
    uChuva: U.uChuva,
    t: { value: null },
    k: { value: new THREE.Vector4() },
    chao: { value: new THREE.Color(0, 0, 0) },
    modoEnv: { value: 0 },
    uSun: U.uSun,
    uSunC: U.uSunC,
  },
  vertexShader: `
    varying vec3 d;
    void main(){
      d=position;
      vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);
      gl_Position=p.xyww;
      gl_Position.z=p.w*.9999999;
    }
  `,
  fragmentShader: `
    varying vec3 d;
    uniform sampler2D t;
    uniform vec4 k;
    uniform vec3 chao,uSun,uSunC;
    uniform float modoEnv,uFlash,uT,uChuva,f_dis;
    float hh(float x){return fract(sin(x*127.1)*43758.5);}
    float rr(float x){float i=floor(x),f=fract(x);return mix(hh(i),hh(i+1.),f)-.5;}
    void main(){
      vec3 n=normalize(d);
      float y=modoEnv>.5?n.y:max(n.y,.004);
      vec2 uv=vec2(atan(n.z,n.x)/6.2831853+k.z,acos(clamp(max(y,.004),-1.,1.))/1.5707963);
      vec3 c=(exp2(texture2D(t,uv).rgb*k.y)-1.)/k.x*k.w;
      if(modoEnv>.5&&n.y<0.) c=mix(c,chao,smoothstep(0.,-.12,n.y));
      if(modoEnv<.5){
        float s=dot(n,uSun);
        c+=f_dis*uSunC*(smoothstep(.99994,.99997,s)*60.+exp((s-1.)*900.)*.9+exp((s-1.)*60.)*.10)*step(.02,uSun.y)*(1.-uChuva);
        if(uFlash>.001){
          float sd=floor(uT/7.3);
          float az=atan(n.z,n.x);
          float a0=-.55+(hh(sd)-.5)*1.5;
          float h=n.y;
          float x=az-a0;
          x=mod(x+3.1416,6.2832)-3.1416;
          float j=rr(h*14.+sd*7.)*.16+rr(h*43.+sd)*.055+rr(h*130.)*.016;
          float d=abs(x-j);
          float ate=step(h,.52);
          float g=(.0016/max(d,.0009))*ate;
          float d2=abs(x-j-(.30-h)*.42*step(h,.30)-rr(h*55.+9.)*.05);
          g+=.0007/max(d2,.0008)*step(h,.30)*step(.10,h);
          c+=vec3(.75,.82,1.)*uFlash*(g*2.2+.28*exp(-x*x*2.)*smoothstep(.0,.35,h)+.07);
        }
      }
      gl_FragColor=vec4(c,1.);
    }
  `,
});
const esfera = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 32), mCeu);
esfera.frustumCulled = false;
esfera.renderOrder = -10;
cena.add(esfera);
const pm = new THREE.PMREMGenerator(R),
  envs = {};

export const LUZ = {
  // direção do sol na cena e força, medida no próprio céu fotografado
  dia: { az: 0.72, el: 47, I: 1.0, C: null, k: 1, chao: [0.16, 0.15, 0.11], e: 1.0, mi: 0.3, ma: 2.2, lamp: 0 },
  tarde: { az: -0.42, el: 11, I: 1, C: [6.4, 3.35, 1.45], k: 0.62, chao: [0.1, 0.09, 0.08], e: 1.1, mi: 0.3, ma: 2.4, lamp: 0 },
  noite: {
    az: 0.1,
    el: 34,
    I: 1,
    C: [0.04, 0.055, 0.085],
    k: 0.0085,
    chao: [0.001, 0.0012, 0.0016],
    e: 9,
    mi: 1,
    ma: 9,
    lamp: 30,
  },
};
const chaoEnv = new THREE.Color();
let envRT = null;
function ambiente() {
  mCeu.uniforms.modoEnv.value = 1;
  mCeu.uniforms.chao.value.copy(chaoEnv);
  mCeu.uniforms.t.value = ceus2[1].rt[1].texture;
  const s = new THREE.Scene(),
    e = esfera.clone();
  e.scale.setScalar(0.01);
  s.add(e);
  const n = pm.fromScene(s, 0, 0.1, 100);
  if (envRT) envRT.dispose();
  envRT = n;
  mCeu.uniforms.modoEnv.value = 0;
  cena.environment = n.texture;
}
const mixa = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
  suav = (a, b, x) => {
    x = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
// o sol pode ficar em qualquer lugar: a cor sai da espessura de ar que a luz atravessa
export function solLivre(az, el) {
  const w = suav(14, 34, el),
    m = Math.min(12, 1 / (Math.sin((el * Math.PI) / 180) + 0.15 * Math.pow(el + 3.885, -1.253))),
    a = LUZ.tarde,
    b = LUZ.dia,
    h = 0.45 + 0.55 * suav(0, 12, el);
  return {
    base: w > 0.5 ? 'dia' : 'tarde',
    az,
    el,
    C: [7.37 * Math.exp(-0.0278 * m), 9.42 * Math.exp(-0.203 * m), 11.2 * Math.exp(-0.401 * m)],
    EC: mixa(
      Q.ceus.tarde.E_ceu.map(v => v * 0.62),
      Q.ceus.dia.E_ceu,
      w,
    ).map(v => v * h),
    k: 1,
    chao: mixa(a.chao, b.chao, w),
    e: a.e + (b.e - a.e) * w,
    mi: 0.3,
    ma: 2.3,
    lamp: el < 9 ? 14 * (1 - suav(4, 9, el)) : 0,
  };
}
Q.L_ = LUZ.dia;
let ceuFeito = '';
// os últimos céus prontos ficam guardados com a luz ambiente deles: voltar a uma luz já vista não custa nada
const GUARDA = new Map(),
  MAXCEU = (navigator.deviceMemory || 8) <= 4 ? 2 : 5;
function trocaCeu(cv) {
  const g = ceus2[1];
  ceus2[0].suj = 1;
  if (!g.rt) {
    ceuFeito = cv;
    g.suj = 1;
    return;
  }
  if (!g.suj) {
    GUARDA.set(ceuFeito, { rt: g.rt[1], env: envRT });
    envRT = null;
    g.rt[1] = null;
  }
  ceuFeito = cv;
  const q = GUARDA.get(cv);
  if (q) {
    GUARDA.delete(cv);
    if (g.rt[1]) g.rt[1].dispose();
    g.rt[1] = q.rt;
    envRT = q.env;
    if (envRT) cena.environment = envRT.texture;
    g.suj = envRT ? 0 : 1;
    g.faixa = 0;
  } else {
    g.rt[1] ||= alvo(1536, 640, { wrapS: THREE.RepeatWrapping });
    g.suj = 1;
  }
  while (GUARDA.size > MAXCEU) {
    const [c, v] = GUARDA.entries().next().value;
    v.rt.dispose();
    v.env?.dispose();
    GUARDA.delete(c);
  }
}
export function aplicaLuz(k, alt, macio) {
  if (alt) k = alt.base || k;
  Q.luz = k;
  const L = (Q.L_ = { ...LUZ[k], ...(alt || {}) }),
    c = alt && E.fonte === 'vol' ? Q.ceus.dia : Q.ceus[k],
    el = (L.el * Math.PI) / 180,
    ch = E.chuva;
  U.uSun.value.set(Math.cos(el) * Math.cos(L.az), Math.sin(el), Math.cos(el) * Math.sin(L.az)).normalize();
  const C = (L.C || c.E_sol.map(v => v * 1.55)).map(v => v * (1 + ((k === 'noite' ? 0.8 : 0.075) - 1) * ch));
  U.uSunC.value.setRGB(...C);
  sol.color.setRGB(...C);
  sol.intensity = 1;
  const EC = (L.EC || c.E_ceu.map(v => v * L.k)).map((v, i) => v * (1 + ([1.02, 0.92, 0.78][i] * 0.82 - 1) * ch));
  U.uCeuC.value.setRGB(...EC);
  U.uNoite.value = k === 'noite' ? 1 : 0;
  const giro = c.sol[0] / 6.2831853 - (E.fonte === 'vol' ? 0 : L.az / 6.2831853);
  fotoK.set(c.k, c.mx, giro, L.k);
  ceuKG.set(c.k, c.mx, giro, L.k);
  mCeu.uniforms.k.value.copy(ceuKG);
  Q.mundo.uW.uCeuK.value.copy(ceuKG);
  chaoEnv
    .setRGB(...L.chao)
    .multiply(new THREE.Color().setRGB(...C.map((v, i) => (k === 'noite' ? 1 : (v * Math.sin(el) + EC[i]) * 0.55))));
  if (!macio) {
    const cv = [
      k,
      E.fonte,
      E.cob,
      E.chuva,
      U.uSun.value.toArray(),
      C,
      EC,
      E.show ? ((E.ventO || 0) + U.uT.value * 0.0055).toFixed(2) : '',
      Object.keys(DOCEU).map(q => est[q]),
    ].join();
    if (cv !== ceuFeito) trocaCeu(cv);
  }
  cinza.color.setRGB(...EC);
  cinza.groundColor.copy(cinza.color).multiplyScalar(0.6);
  U.uLamp.value = L.lamp;
  if (!macio) {
    Q.histOk = [false, false];
    Q.exOk = [0, 0];
  }
  if (!E.show) {
    document.querySelectorAll('[data-luz]').forEach(b => b.setAttribute('aria-pressed', b.dataset.luz === k));
    marcaIndisp();
  }
}
