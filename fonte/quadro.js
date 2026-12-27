import * as THREE from 'three';
import { U, F } from './nucleo/uniformes.js';
import { R, cena, cam, sol, cinza } from './nucleo/render.js';
import { roda, alvo } from './nucleo/passe.js';
import { expo } from './nucleo/alvos.js';
import { mAO, mAOb, mAOa } from './imagem/oclusao.js';
import { mCopia, copiaGL } from './imagem/copia.js';
import { mSSR } from './imagem/reflexo-asfalto.js';
import { mCrista, rtCrista, solCrista, mVol, mVis, mPol, mVolT, visR, mVolA } from './imagem/ar.js';
import { mTAA } from './imagem/antisserrilhado.js';
import { mDof, mMot } from './imagem/foco-borrao.js';
import { mDes, mSob, mExp, mLoc } from './imagem/brilho-exposicao.js';
import { mFim } from './imagem/final.js';
import { ceus2, ceuKG } from './ceu/ceu.js';
import { E, Q } from './nucleo/estado.js';
import { tunel } from './camera/cameras.js';
import { olho } from './camera/cockpit.js';
import { J, J2 } from './laco.js';

// ---------- um quadro
export const vpAnt = new THREE.Matrix4(),
  vp = new THREE.Matrix4(),
  vpS = new THREE.Matrix4(),
  plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.03),
  camR = new THREE.PerspectiveCamera();
export const solTela = new THREE.Vector3(),
  polOk = [0, 0],
  polR = [0, 1].map(() => [0, 1].map(() => alvo(128, 24, { wrapS: THREE.RepeatWrapping })));

const halton = (i, b) => {
  let f = 1,
    r = 0;
  while (i > 0) {
    f /= b;
    r += f * (i % b);
    i = Math.floor(i / b);
  }
  return r;
};
export function cenaFlags() {
  Q.mundo.vols.forEach(o => (o.visible = !!F.geo.value));
  Q.mundo.props.forEach(o => (o.visible = !!F.gpr.value));
  Q.mundo.agua.visible = true;
  sol.shadow.intensity = F.som.value ? 1 : 0;
  cena.environmentIntensity = F.ceu.value ? 1 : 0;
  cinza.intensity = F.ceu.value ? 0 : 0.8;
  Q.mundo.parts.forEach(
    o =>
      (o.visible =
        !!F[o.userData.id].value &&
        !(U.uNoite.value < 0.5 && /vag|ins/.test(o.userData.id)) &&
        !(U.uMar.value < 0.1 && o.userData.id === 'got') &&
        !(U.uChuva.value < 0.02 && /chu|rsp/.test(o.userData.id)) &&
        !(U.uMolh.value < 0.05 && o.userData.id === 'spr') &&
        !(U.uChuva.value > 0.5 && /gai|fol/.test(o.userData.id))),
  );
  Q.mundo.anda(U.uT.value);
}
// na tela dividida cada lado desenha só a sua metade, com uma margem para os desfoques
export function corta(x0, x1) {
  Object.values(Q.T)
    .flat()
    .forEach(t => {
      if (!t || !t.isWebGLRenderTarget) return;
      t.scissorTest = x0 > 0 || x1 < 1;
      t.scissor.set(Math.floor(x0 * t.width), 0, Math.ceil((x1 - x0) * t.width), t.height);
    });
  Q.T.bl.concat(Q.T.up, Q.T.loc).forEach(t => (t.scissorTest = false));
}
// cópia direta de cor e profundidade, sem shader (que escreveria gl_FragDepth e desligaria o descarte antecipado)

export const pO = new THREE.Vector2(),
  px = new THREE.Vector2(),
  ph = new THREE.Vector2(),
  pB = new THREE.Vector2(),
  hz = new THREE.Vector3(),
  vQ = new THREE.Vector3(),
  mEsp = new THREE.Matrix4().makeScale(1, -1, 1);
export const qAg = [null, null],
  aguaV = [1, 1];

export function quadroRT(slot, dt) {
  const { w, h, W, H } = Q.T;
  pO.set(1 / W, 1 / H);
  px.set(1 / w, 1 / h);
  ph.set(2 / w, 2 / h);
  cenaFlags();
  U.uFrame.value = Q.quadro;
  U.uRes.value.set(w, h);
  U.uCam.value.copy(cam.position);
  // sem tremor: matriz para a reprojeção
  cam.clearViewOffset();
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  vpS.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  J.set(0, 0);
  if (F.taa.value) {
    J.set(halton((Q.quadro % 32) + 1, 2) - 0.5, halton((Q.quadro % 32) + 1, 3) - 0.5);
    cam.projectionMatrix.elements[8] += (J.x * 2) / w;
    cam.projectionMatrix.elements[9] += (J.y * 2) / h;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  U.uInvVP.value.copy(vp).invert();
  Q.mundo.visiveis(cam);
  // reflexo planar, só quando a consulta diz que a água aparece
  const gq = R.getContext();
  if (qAg[slot] && gq.getQueryParameter(qAg[slot], gq.QUERY_RESULT_AVAILABLE)) {
    const v = gq.getQueryParameter(qAg[slot], gq.QUERY_RESULT);
    if (v && !aguaV[slot]) Q.refOk = 0;
    aguaV[slot] = v;
    gq.deleteQuery(qAg[slot]);
    qAg[slot] = null;
  }
  if (!Q.histOk[slot]) aguaV[slot] = 1;
  // na tela dividida os dois lados usam a mesma câmera e o mesmo reflexo
  if (
    (aguaV[slot] || (E.ab && aguaV[1 - slot]) || Q.quadro % 8 === 0) &&
    !Q.refFeito &&
    F.pla.value &&
    cam.position.y < 90 &&
    (Q.quadro % (/carro|volante|saida/.test(E.cam) ? 4 : 2) === 0 || Q.refOk < 2)
  ) {
    Q.refOk++;
    Q.refFeito = 1;
    camR.copy(cam);
    camR.projectionMatrix.copy(cam.projectionMatrix);
    if (F.taa.value) {
      camR.projectionMatrix.elements[8] -= (J.x * 2) / w;
      camR.projectionMatrix.elements[9] -= (J.y * 2) / h;
    }
    camR.matrixAutoUpdate = false;
    camR.matrixWorld.multiplyMatrices(mEsp, cam.matrixWorld).multiply(mEsp);
    camR.matrixWorldInverse.copy(camR.matrixWorld).invert();
    camR.matrixWorldAutoUpdate = false;
    camR.layers.set(0);
    Q.mundo.uW.uRefM.value.multiplyMatrices(camR.projectionMatrix, camR.matrixWorldInverse);
    const sn = R.shadowMap.needsUpdate;
    R.shadowMap.needsUpdate = false;
    R.clippingPlanes = [plano];
    R.setRenderTarget(Q.T.ref);
    R.clear();
    R.render(cena, camR);
    R.clippingPlanes = [];
    R.shadowMap.needsUpdate = sn;
    Q.mundo.uW.uRef.value = Q.T.ref.texture;
  }
  // cena opaca
  cam.layers.set(0);
  cam.layers.enable(1);
  R.setRenderTarget(Q.T.S);
  R.setClearColor(0, 1);
  R.clear();
  R.render(cena, cam);
  const D = Q.T.S.depthTexture;
  U.uDepS.value = D;
  U.uSM.value = sol.shadow.map.depthTexture;
  U.uSMx.value.copy(sol.shadow.matrix);
  let c = Q.T.S.texture;
  if (F.ao.value) {
    roda(mAO, Q.T.ao, { uQual: E.qual, uD0: D, px: ph, foc: 0.5 / Math.tan((cam.fov * Math.PI) / 360) });
    roda(mAOb, Q.T.ao2, { tA: Q.T.ao.texture, px: ph });
    roda(mAOa, Q.T.B, { tC: c, tA: Q.T.ao2.texture, uD0: D });
    c = Q.T.B.texture;
  }
  if (F.ssr.value && U.uMolh.value > 0.03) {
    roda(mSSR, Q.T.t1, { tC: c, uD0: D, vpA: vp, px });
    c = Q.T.t1.texture;
  }
  R.setRenderTarget(Q.T.A);
  if (Q.copiaRuim || c === Q.T.S.texture || Q.T.A.scissorTest) {
    R.clear();
    roda(mCopia, Q.T.A, { tC: c, uD0: D });
  } else copiaGL(c === Q.T.B.texture ? Q.T.B : Q.T.t1);
  Q.mundo.uW.uCor.value = c;
  const sh = R.shadowMap.enabled;
  cam.layers.set(2);
  R.setRenderTarget(Q.T.A);
  const cq = !qAg[slot];
  if (cq) {
    qAg[slot] = gq.createQuery();
    gq.beginQuery(gq.ANY_SAMPLES_PASSED_CONSERVATIVE, qAg[slot]);
  }
  R.render(cena, cam);
  if (cq) gq.endQuery(gq.ANY_SAMPLES_PASSED_CONSERVATIVE);
  cam.layers.set(3);
  R.render(cena, cam);
  cam.layers.set(0);
  R.shadowMap.enabled = sh;
  c = Q.T.A.texture;
  const DA = Q.T.A.depthTexture;
  const EC = U.uCeuC.value,
    S = U.uSunC.value,
    sy = Math.max(U.uSun.value.y, 0.05),
    _ = hz.set(EC.r * 0.3 + S.r * 0.035, EC.g * 0.31 + S.g * 0.032, EC.b * 0.3 + S.b * 0.035);
  if (F.neb.value || F.rai.value || F.brr.value) {
    if (solCrista.distanceToSquared(U.uSun.value) > 1e-7) {
      solCrista.copy(U.uSun.value);
      roda(mCrista, rtCrista, {});
    }
    roda(mVol, Q.T.vol, { uQual: E.qual, uD0: DA, hz });
    const vA = Q.T.vh[slot * 2 + (Q.quadro & 1)],
      vB = Q.T.vh[slot * 2 + 1 - (Q.quadro & 1)];
    roda(mVolT, vA, {
      tV: Q.T.vol.texture,
      tH: vB.texture,
      uD0: DA,
      ant: vpAnt,
      cur: vpS,
      ok: Q.volOk[slot] && Q.histOk[slot] ? 1 : 0,
    });
    Q.volOk[slot] = 1;
    {
      const q = vQ.copy(U.uSun.value).multiplyScalar(5000).add(cam.position).project(cam),
        f = -(
          U.uSun.value.x * cam.matrixWorld.elements[8] +
          U.uSun.value.y * cam.matrixWorld.elements[9] +
          U.uSun.value.z * cam.matrixWorld.elements[10]
        );
      solTela.set(
        q.x * 0.5 + 0.5,
        q.y * 0.5 + 0.5,
        f > 0.1 && Math.abs(q.x) < 1.6 && Math.abs(q.y) < 1.8 ? Math.min(1, f * 1.5) : 0,
      );
      const v0 = visR[slot][Q.quadro & 1],
        v1 = visR[slot][1 - (Q.quadro & 1)];
      v0.scissorTest = v1.scissorTest = false;
      roda(mVis, v0, { uD0: DA, tP: v1.texture, sp: solTela, dt, asp: w / h, ok: Q.histOk[slot] ? 1 : 0 });
      const o0 = polR[slot][Q.quadro & 1],
        o1 = polR[slot][1 - (Q.quadro & 1)];
      if (U.uSun.value.y < 0.34 && solTela.z > 0) {
        o0.scissorTest = o1.scissorTest = false;
        roda(mPol, o0, {
          uD0: DA,
          tCeu: ceus2[1].rt[1].texture,
          tP: o1.texture,
          sp: solTela,
          kC: ceuKG,
          dt,
          asp: w / h,
          ok: Q.histOk[slot] && polOk[slot] ? 1 : 0,
        });
        polOk[slot] = 1;
      } else polOk[slot] = 0;
      roda(mVolA, Q.T.t0, { tPol: o0.texture, hz, tC: c, tV: vA.texture, tVis: v0.texture, uD0: DA, sp: solTela });
    }
    c = Q.T.t0.texture;
  }
  const hA = Q.T.hist[slot * 2 + (Q.quadro & 1)],
    hB = Q.T.hist[slot * 2 + 1 - (Q.quadro & 1)];
  roda(mTAA, hA, {
    tC: c,
    tH: hB.texture,
    uD0: DA,
    ant: vpAnt,
    cur: vpS,
    px: pO,
    pi: px,
    jit: J2.copy(J).negate(),
    ok: Q.histOk[slot] ? 1 : 0,
  });
  Q.histOk[slot] = true;
  c = hA.texture;
  if (F.dof.value) roda(mDof, Q.T.dof, { uQual: E.qual, tC: c, uD0: DA, px: pO, foco: Q.foco, abre: Q.abre });
  if (F.dof.value || F.mot.value) {
    roda(mMot, Q.T.m1, {
      tC: c,
      tD: Q.T.dof.texture,
      uD0: DA,
      ant: vpAnt,
      cur: vpS,
      forca: (E.borra ?? 1) * Math.min(1.2, 0.02 / Math.max(dt, 0.008)),
    });
    c = Q.T.m1.texture;
  }
  let a = c,
    aw = W,
    ah = H;
  Q.T.bl.forEach((b, i) => {
    roda(mDes, b, { tC: a, px: pB.set(1 / aw, 1 / ah), lim: i ? 0 : 1 });
    a = b.texture;
    aw = b.width;
    ah = b.height;
  });
  const n = Q.T.bl.length;
  let u = Q.T.bl[n - 1].texture,
    ub = Q.T.bl[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    roda(mSob, Q.T.up[i], { tC: Q.T.bl[i].texture, tB: u, px: pB.set(1 / ub.width, 1 / ub.height) });
    u = Q.T.up[i].texture;
    ub = Q.T.up[i];
  }
  const L = Q.L_,
    e0 = expo[slot][Q.quadro & 1],
    e1 = expo[slot][1 - (Q.quadro & 1)];
  roda(mExp, e0, { tC: Q.T.bl[4].texture, tE: e1.texture, ok: Q.exOk[slot], dt, mi: L.mi, ma: L.ma * (1 + 1.1 * tunel()) });
  Q.exOk[slot] = 1;
  roda(mLoc, Q.T.loc, { tC: c, tL: Q.T.bl[n - 1].texture, tM: Q.T.bl[2].texture, px: pO, sp: solTela });
  const direto = !E.ab && !(E.tr > 0);
  Q.fimVelho = direto;
  roda(mFim, direto ? null : Q.T.fim[slot], {
    uNit: 0.115 + 0.085 * Math.min(1, Math.max(0, (1 - E.escala) / 0.5)),
    tC: c,
    tB: u,
    tE: e0.texture,
    tL: Q.T.bl[n - 1].texture,
    tLc: Q.T.loc.texture,
    tarja: direto ? E.tarja || 0 : 0,
    px: pO,
    coberta: tunel() > 0 ? 1 : 0,
    uFz: olho.agua,
    uVis: E.dentro ? 1 : 0,
    uCap: E.dentro && (E.capacete || E.show) ? 1 : 0,
    uTj: E.tarja || 0,
    uBal: olho.bal,
    uD0: DA,
    uCorte: E.corteV ?? 1,
    uCalor: (1 - U.uMolh.value) * (1 - U.uNoite.value),
    efix: L.e * 0.5,
    sp: solTela,
  });
}
