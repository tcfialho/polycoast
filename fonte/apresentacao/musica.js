// Trilha original, tocada pelo navegador: 120 batidas por minuto, compasso de 2 segundos.
const N = n => 440 * Math.pow(2, (n - 69) / 12);
// acordes (baixo, notas) em ré maior e si menor
const AC = {
  D: [38, [57, 62, 66, 69]],
  G: [43, [55, 59, 62, 69]],
  Bm: [35, [54, 59, 62, 66]],
  A: [33, [57, 61, 64, 69]],
  Em: [40, [55, 59, 64, 67]],
  Fm: [42, [57, 61, 66, 69]],
  Gm: [43, [55, 58, 62, 69]],
};
const PADRAO = { ac: 'D A Bm G', f: 1, a: 1, b: 1, p: 0.8 }; // cena sem `mus`

const MEL = [
    [74, 0, 73, 0, 69, 0, 66, 69],
    [71, 0, 74, 73, 0, 71, 69, 0],
    [78, 0, 0, 76, 74, 0, 73, 0],
    [76, 0, 74, 0, 73, 0, 69, 0],
  ],
  MEL2 = [
    [78, 76],
    [74, 73],
    [74, 71],
    [73, 69],
  ],
  MEL3 = [
    [66, 69],
    [71, 74],
    [67, 71],
    [66, 73],
    [71, 0],
  ];
export async function trilha(cenas, BAR) {
  const C = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
  await C.resume();
  const G = (v, d) => {
    const g = C.createGain();
    g.gain.value = v;
    if (d) g.connect(d);
    return g;
  };
  const lim = C.createDynamicsCompressor();
  lim.threshold.value = -10;
  lim.ratio.value = 6;
  lim.release.value = 0.18;
  const ar = C.createBiquadFilter();
  ar.type = 'highshelf';
  ar.frequency.value = 3500;
  ar.gain.value = 4.5;
  ar.connect(lim);
  lim.connect(C.destination);
  const geral = G(0.62, ar),
    seco = G(1, geral);
  const ruido = C.createBuffer(1, C.sampleRate * 3, C.sampleRate),
    rd = ruido.getChannelData(0);
  for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
  const ir = C.createBuffer(2, C.sampleRate * 2.8, C.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    let y = 0;
    for (let i = 0; i < d.length; i++) {
      const x = i / d.length;
      y += (Math.random() * 2 - 1 - y) * (0.65 - 0.5 * x);
      d[i] = y * Math.pow(1 - x, 2.6);
    }
  }
  const rev = C.createConvolver();
  rev.buffer = ir;
  rev.connect(G(0.55, geral));
  const env = G(1, rev);
  const eco = C.createDelay(1),
    re = G(0.38),
    ecoF = C.createBiquadFilter();
  ecoF.type = 'lowpass';
  ecoF.frequency.value = 3200;
  eco.delayTime.value = (BAR / 16) * 3;
  eco.connect(ecoF);
  ecoF.connect(re);
  re.connect(eco);
  ecoF.connect(G(0.5, geral));
  ecoF.connect(G(0.25, env));
  const duck = G(1, seco),
    colF = C.createBiquadFilter();
  colF.type = 'lowpass';
  colF.Q.value = 0.5;
  colF.frequency.value = 900;
  colF.connect(duck);
  colF.connect(G(0.5, env));
  // mar e chuva: ruído filtrado que segue a cena
  const amb = (tipo, f, q) => {
    const s = C.createBufferSource();
    s.buffer = ruido;
    s.loop = true;
    const b = C.createBiquadFilter();
    b.type = tipo;
    b.frequency.value = f;
    b.Q.value = q;
    const g = G(0, seco);
    s.connect(b);
    b.connect(g);
    s.start();
    return [g, b];
  };
  const [mar] = amb('lowpass', 520, 0.3),
    [chu] = amb('bandpass', 3800, 0.35),
    [chug] = amb('lowpass', 420, 0.4);
  const lfo = C.createOscillator(),
    lg = G(0.045);
  lfo.frequency.value = 0.125;
  lfo.connect(lg);
  const marL = G(1);
  lg.connect(marL.gain);
  lfo.start();
  const [mar2] = amb('bandpass', 900, 0.5);
  mar2.disconnect();
  mar2.connect(marL);
  marL.connect(seco);
  marL.gain.value = 0.5;
  let vozes = new Set();
  const usa = (s, t, f) => {
    s.start(t);
    s.stop(f);
    vozes.add(s);
    s.onended = () => vozes.delete(s);
  };
  const osc = (tipo, f, t, d, v, dest, det = 0) => {
    const o = C.createOscillator(),
      g = G(0, dest);
    o.type = tipo;
    o.frequency.value = f;
    o.detune.value = det;
    o.connect(g);
    usa(o, t, t + d + 0.05);
    return [o, g];
  };
  const bumbo = (t, v) => {
    const [o, g] = osc('sine', 150, t, 0.32, 1, seco);
    o.frequency.setValueAtTime(155, t);
    o.frequency.exponentialRampToValueAtTime(43, t + 0.1);
    g.gain.setValueAtTime(0.72 * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    duck.gain.setValueAtTime(1, t);
    duck.gain.linearRampToValueAtTime(0.42, t + 0.015);
    duck.gain.linearRampToValueAtTime(1, t + 0.27);
  };
  const rui = (t, d, v, tipo, f, dest = seco, q = 0.7) => {
    const s = C.createBufferSource();
    s.buffer = ruido;
    const b = C.createBiquadFilter();
    b.type = tipo;
    b.frequency.value = f;
    b.Q.value = q;
    const g = G(0, dest);
    s.connect(b);
    b.connect(g);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.start(t, Math.random() * 2);
    s.stop(t + d + 0.03);
    vozes.add(s);
    s.onended = () => vozes.delete(s);
    return [b, g];
  };
  const caixa = (t, v) => {
      rui(t, 0.19, 0.6 * v, 'highpass', 1500);
      rui(t, 0.22, 0.16 * v, 'bandpass', 2200, env);
      const [o, g] = osc('triangle', 210, t, 0.12, 1, seco);
      o.frequency.exponentialRampToValueAtTime(150, t + 0.09);
      g.gain.setValueAtTime(0.34 * v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    },
    chimbal = (t, v, ab) => rui(t, ab ? 0.2 : 0.045, 0.4 * v, 'highpass', 7600),
    prato = (t, v) => {
      rui(t, 2.4, 0.32 * v, 'highpass', 4800, env);
      rui(t, 1.4, 0.1 * v, 'highpass', 6500);
    };
  const baixo = (t, n, d, v) => {
    const f = C.createBiquadFilter(),
      g = G(0, duck);
    f.type = 'lowpass';
    f.Q.value = 4;
    f.frequency.setValueAtTime(950, t);
    f.frequency.exponentialRampToValueAtTime(170, t + d);
    f.connect(g);
    for (const [q, w, a] of [
      ['sawtooth', 0, 0.5],
      ['square', -7, 0.25],
    ]) {
      const o = C.createOscillator();
      o.type = q;
      o.frequency.value = N(n);
      o.detune.value = w;
      const h = G(a, f);
      o.connect(h);
      usa(o, t, t + d + 0.06);
    }
    const [, s] = osc('sine', N(n), t, d, 1, duck);
    s.gain.setValueAtTime(0, t);
    s.gain.linearRampToValueAtTime(0.17 * v, t + 0.012);
    s.gain.setTargetAtTime(0, t + d * 0.8, 0.05);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.17 * v, t + 0.008);
    g.gain.setTargetAtTime(0, t + d * 0.75, 0.04);
  };
  const colchao = (t, ns, d, v) => {
    for (const n of ns)
      for (const w of [-9, 0, 8]) {
        const [, g] = osc('sawtooth', N(n), t, d + 0.6, 1, colF, w);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.034 * v, t + 0.32);
        g.gain.setValueAtTime(0.034 * v, t + d - 0.05);
        g.gain.linearRampToValueAtTime(0, t + d + 0.5);
      }
  };
  const pluca = (t, n, v, bri) => {
    const f = C.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(700 + bri * 3600, t);
    f.frequency.exponentialRampToValueAtTime(420, t + 0.22);
    const g = G(0, duck);
    f.connect(g);
    g.connect(G(0.55, eco));
    for (const w of [-5, 6]) {
      const o = C.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = N(n);
      o.detune.value = w;
      o.connect(f);
      usa(o, t, t + 0.32);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16 * v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.29);
  };
  const canto = (t, n, d, v, tipo = 'triangle') => {
    const g = G(0, seco);
    g.connect(G(0.7, env));
    g.connect(G(0.5, eco));
    for (const [q, w, a] of [
      [tipo, 0, 1],
      ['sine', 1200, 0.22],
      ['sawtooth', 5, 0.1],
    ]) {
      const o = C.createOscillator();
      o.type = q;
      o.frequency.value = N(n);
      o.detune.value = w;
      const vb = C.createOscillator(),
        vg = G(0);
      vb.frequency.value = 5.2;
      vg.gain.setValueAtTime(0, t);
      vg.gain.linearRampToValueAtTime(7, t + Math.min(0.5, d));
      vb.connect(vg);
      vg.connect(o.detune);
      usa(vb, t, t + d + 0.3);
      const h = G(a, g);
      o.connect(h);
      usa(o, t, t + d + 0.3);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.21 * v, t + 0.03);
    g.gain.setTargetAtTime(0.14 * v, t + 0.1, 0.15);
    g.gain.setTargetAtTime(0, t + d * 0.9, 0.09);
  };
  const gota = (t, n) => {
      const [o, g] = osc('sine', N(n), t, 0.5, 1, env);
      g.connect(G(0.8, eco));
      g.connect(G(0.25, seco));
      o.frequency.setValueAtTime(N(n) * 1.5, t);
      o.frequency.exponentialRampToValueAtTime(N(n), t + 0.03);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.45);
    },
    subida = (t, d) => {
      const [b, g] = rui(t, d, 0.001, 'bandpass', 400, seco, 1.4);
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.17, t + d * 0.96);
      g.gain.linearRampToValueAtTime(0, t + d);
      b.frequency.setValueAtTime(400, t);
      b.frequency.exponentialRampToValueAtTime(7000, t + d);
    },
    trovao = t => {
      rui(t, 3.2, 0.8, 'lowpass', 130, env, 0.4);
      rui(t, 2.2, 0.6, 'lowpass', 90, seco, 0.4);
    };
  const de = (v, b) => (Array.isArray(v) ? (v[b] ?? 0) : (v ?? 0));
  const PASSOS = [],
    CL = cenas.map(s => s.mus || PADRAO),
    comp = cenas.map(s => s.c);
  comp.forEach((n, i) => {
    for (let b = 0; b < n; b++) PASSOS.push([i, b, n]);
  });
  function compasso(c, t) {
    const [i, b, n] = PASSOS[c],
      L = CL[i],
      q = BAR / 4,
      s = BAR / 16,
      [bx, ns] = AC[L.ac.split(' ')[b % L.ac.split(' ').length]],
      f = de(L.f, b),
      a = de(L.a, b),
      bs = de(L.b, b),
      l = de(L.l, b),
      ult = b === n - 1;
    const m = de(L.m, b),
      r = de(L.r, b);
    mar.gain.setTargetAtTime(0.1 * m, t, 0.6);
    mar2.gain.setTargetAtTime(0.1 * m, t, 0.6);
    chu.gain.setTargetAtTime(0.085 * r, t, 0.5);
    chug.gain.setTargetAtTime(0.2 * r, t, 0.5);
    const ab = L.abre || [f > 1.5 ? 2100 : 1500, f > 1.5 ? 2300 : 1600];
    colF.frequency.setTargetAtTime(ab[0] + ((ab[1] - ab[0]) * (b + 1)) / n, t, 0.8);
    colchao(t, ns, BAR, L.p);
    if (b === 0 && c && f) prato(t, f > 1.5 ? 1 : 0.6);
    for (let k = 0; k < 16; k++) {
      const T = t + k * s,
        B = k % 4 === 0;
      if (f === 4) {
        if (k === 0 || k === 10) bumbo(T, 1);
        if (k === 8) caixa(T, 1);
        if (k % 2 === 0) chimbal(T, 0.5 + 0.3 * (k % 4 === 2));
      } else if (f) {
        if (f >= 1 ? B : k === 0 || k === 8) bumbo(T, Math.min(1, 0.72 + 0.1 * f));
        if (f >= 2 && (k === 4 || k === 12)) caixa(T, 0.9);
        else if (f === 1 && (k === 4 || k === 12)) rui(T, 0.1, 0.2, 'bandpass', 2600, env);
        if (f >= 1 && k % 4 === 2) chimbal(T, 0.9, f >= 2);
        if (f >= 3 && k % 2) chimbal(T, 0.5);
        if (f >= 3 && (k === 7 || k === 15)) caixa(T, 0.22);
      }
      if (L.vira && ult && k >= 8 && f) caixa(T, 0.25 + 0.07 * (k - 8));
      if (bs === 1 && (k === 0 || k === 6 || k === 10)) baixo(T, bx, s * 3, 0.9);
      if (bs === 2 && k % 4 !== 0) baixo(T, bx + (k % 8 === 7 ? 12 : 0), s * 0.9, 0.8);
      if (bs === 3 && (k % 2 === 0 || k === 11)) baixo(T, bx + (k === 6 || k === 14 ? 12 : 0), s * 1.7, 0.95);
      if (bs === 4 && k === 0) baixo(T, bx, BAR * 0.9, 1);
      if (a) {
        const pa = [0, 2, 1, 3, 2, 1, 3, 2],
          u = ns[pa[k % 8]] + (a === 2 && k % 4 === 3 ? 24 : 12);
        if (a >= 1 || k % 4 === 0)
          pluca(T, u, (B ? 1 : 0.68) * (a < 1 ? 0.8 : 1), (0.35 + 0.55 * Math.sin((c * 16 + k) * 0.098) ** 2) * (f ? 1 : 0.6));
      }
      if (l === 1 && k % 2 === 0) {
        const w = MEL[b % 4][k / 2];
        if (w) canto(T, w, s * 2.6, 0.85);
      }
      if (L.gota && [0, 3, 6, 11, 14].includes(k)) gota(T, ns[(k + b) % 4] + 24);
    }
    if (l === 2) {
      const w = MEL2[b % 4];
      canto(t, w[0], q * 2.6, 1.05, 'sine');
      canto(t + q * 3, w[1], q * 1, 0.9, 'sine');
    }
    if (l === 3) {
      const w = MEL3[b % 5];
      canto(t + q, w[0], q * 1.6, 0.8, 'sawtooth');
      if (w[1]) canto(t + q * 3, w[1], q, 0.7, 'sawtooth');
    }
    if (ult && CL[i + 1] && de(CL[i + 1].f, 0) > f) subida(t + BAR * 0.25, BAR * 0.75);
    if (L.trovao && b === 3) trovao(t + L.trovao);
  }
  let base = 0,
    prox = 0,
    rel = 0;
  const agenda = () => {
    while (prox < PASSOS.length && base + prox * BAR < C.currentTime + 0.7) {
      compasso(prox, Math.max(C.currentTime + 0.02, base + prox * BAR));
      prox++;
    }
  };
  const cala = () => {
    clearInterval(rel);
    vozes.forEach(v => {
      try {
        v.stop();
      } catch (e) {}
    });
    vozes.clear();
    duck.gain.cancelScheduledValues(0);
    duck.gain.value = 1;
  };
  const ao = {
    mudo: false,
    toca(t) {
      cala();
      C.resume();
      base = C.currentTime + 0.12 - t;
      prox = Math.ceil(t / BAR - 1e-6);
      geral.gain.setTargetAtTime(ao.mudo ? 0 : 0.62, C.currentTime, 0.03);
      agenda();
      rel = setInterval(agenda, 90);
    },
    para() {
      cala();
      geral.gain.setTargetAtTime(0, C.currentTime, 0.05);
    },
    tempo: () => Math.max(0, C.currentTime - base - (C.outputLatency || 0)),
    muda() {
      ao.mudo = !ao.mudo;
      geral.gain.setTargetAtTime(ao.mudo ? 0 : 0.62, C.currentTime, 0.05);
    },
    fim() {
      geral.gain.setTargetAtTime(0, C.currentTime, 0.4);
      setTimeout(() => {
        cala();
        C.close();
      }, 2200);
    },
    ctx: C,
    PASSOS,
    compasso,
    geral,
  };
  return ao;
}
