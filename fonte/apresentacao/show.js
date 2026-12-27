// Apresentação: cenas com luz, tempo, câmera e técnicas marcadas pela música.
import * as THREE from 'three';
import { TEC, LIVROS } from '../tecnicas.js';
import { CENAS } from './cenas.js';
import { trilha } from './musica.js';

const VOL = { F: '02', A: '03', C: '04', P: '05', G: '06', T: '07' };
export function apresentacao(X) {
  const { E, U, est, cam, ctl } = X,
    $ = q => document.querySelector(q),
    BAR = 2;
  let ini = [],
    total = 0;
  for (const s of CENAS) {
    ini.push(total);
    total += s.c * BAR;
  }
  let manual = false,
    t0 = 0,
    parado = 0,
    k = -1,
    ativo = 0,
    guarda = null,
    som = null,
    mexeu = 0,
    A = null,
    B = null,
    desligadas = [],
    P0 = new THREE.Vector3(),
    ordem = [],
    feitas = -1;
  const red = matchMedia('(prefers-reduced-motion:reduce)').matches,
    mix = (a, b, x) => a + (b - a) * x,
    sua = x => x * x * (3 - 2 * x),
    par = v => (v === undefined ? null : [v[0], v[1] ?? v[0]]);
  const agora = () => (parado ? parado : som ? som.tempo() : performance.now() / 1000 - t0),
    dentro = () => agora() - ini[k];
  const chave = (id, livro) => {
    const t = TEC.find(t => t[0] === id);
    return t;
  };
  function entra(i, seco) {
    const s = CENAS[i],
      pr = CENAS[k];
    k = i;
    if (!seco) {
      X.fotografa();
      E.tr = 1;
      E.trTipo = s.tr ?? (s.titulo ? 0 : i % 3 === 0 ? 1 : i % 3 === 1 ? 0 : 2);
    }
    for (const q in est) est[q] = 1;
    est.plc = 0;
    est.rtl = 0;
    X.mundo().comFesta(s.festa ? 2 : 0);
    E.borra = s.festa ? 0.45 : s.t?.includes('fai') ? 0.75 : 1;
    if (s.bicho) X.mundo().bicho();
    if (s.t?.includes('brr')) X.mundo().macaco();
    if (s.cam === 'saida') est.glt = 1;
    if (s.chuva) est.glt = s.cam === 'carro' || s.cam === 'volante' ? 1 : 0;
    E.fonte = 'vol';
    E.fonteA = null;
    E.ventO = -U.uT.value * 0.0055 + (s.vento || 0) * 0.37;
    E.ceuVivo = 0;
    E.ab = null;
    if (s.t) {
      E.modo = 'dividir';
      E.corte = -0.03;
    }
    desligadas = s.t || [];
    if (s.monta) {
      const todos = Object.keys(est).filter(q => est[q] && !['ton', 'exa'].includes(q));
      ordem = todos;
      for (const q of todos) est[q] = 0;
      feitas = -1;
    }
    U.uMar.value = E.mar = s.mar ?? 1;
    aplica(0, true);
    const m = par([].concat(s.molh ?? (s.chuva ? 1 : 0)));
    U.uMolh.value = E.molhado = m[0];
    U.uChuva.value = E.chuva;
    U.uSeca.value = s.seca ? s.seca[0] : 0.3;
    E.semSomN = s.sol?.[1] && Math.abs(s.sol[1][1] - s.sol[0][1]) > 6;
    U.uSomN.value = s.noite || E.chuva || E.semSomN ? 0 : 1;
    if (s.carro) X.mundo().salta(U.uT.value, s.carro);
    if (typeof s.cam !== 'string') {
      A = s.cam[0].map((v, j) => (j < 2 ? X.ponto(v) : v));
      B = s.cam[1].map((v, j) => (j < 2 ? X.ponto(v) : v));
    }
    E.cam = typeof s.cam === 'string' ? s.cam : 'x';
    X.abre(s.foco === 0 ? 0.4 : 0.03);
    X.corte0();
    legenda(s);
    rotulo();
  }
  // sol, nuvens e chuva seguem o tempo da cena
  function aplica(x, novo) {
    const s = CENAS[k],
      y = sua(x),
      c = par(s.chuva) || [0, 0],
      n = par(s.cob) || [s.chuva ? 0.92 : 0.44];
    E.chuva = mix(c[0], c[1], sua(Math.min(1, x * 1.6)));
    E.cob = mix(n[0], n[1] ?? n[0], y);
    if (s.noite) {
      if (novo) X.aplicaLuz('noite');
      return;
    }
    const a = s.sol[0],
      b = s.sol[1] || a;
    if (novo || s.sol[1] || c[0] !== c[1]) X.aplicaLuz('dia', X.solLivre(mix(a[0], b[0], y), mix(a[1], b[1], y)), !novo);
  }
  const API = {
    clima(dt) {
      const s = CENAS[k],
        d = s.c * BAR,
        t = dentro(),
        x = Math.min(1, Math.max(0, t / d));
      if (s.vv) E.ventO += dt * 0.0055 * s.vv * 1.6;
      E.ceuVivo = s.viva ? 1 : 0;
      if (s.viva || (s.chuva && s.chuva[1] !== undefined)) aplica(x, false);
      if (Array.isArray(s.molh)) {
        const m = mix(s.molh[0], s.molh[1], x);
        U.uMolh.value = E.molhado = m;
      }
      if (s.seca) U.uSeca.value = mix(s.seca[0], s.seca[1], sua(x));
      E.raioT = 9;
      if (s.raio && !red)
        for (const r of s.raio) {
          const q = t - r * d;
          if (q >= 0 && q < 1.2) E.raioT = q;
        }
      // entrada da cena e corte da comparação, presos ao compasso
      E.tr = Math.max(0, 1 - t / 0.9);
      if (E.trTipo === 2) E.tr = Math.max(0, 1 - t / 0.5);
      if (s.t && !manual) {
        const a = 1.6,
          b = 1.5,
          c = 1.1,
          q = t < a ? 0 : t < a + b ? sua((t - a) / b) : t < a + b + c ? 1 : t < a + 2 * b + c ? 1 - sua((t - a - b - c) / b) : 0;
        E.corte = -0.03 + 0.53 * q;
        const usa = t > a - 0.3 && t < a + 2 * b + c + 0.1;
        if (usa && !E.ab) E.ab = { id: s.t[0], ids: s.t };
        else if (!usa && E.ab) E.ab = null;
      }
      if (s.monta) {
        const n = Math.floor(Math.min(1, t / (d * 0.78)) * ordem.length);
        if (n !== feitas) {
          for (let i = 0; i < n; i++) est[ordem[i]] = 1;
          feitas = n;
          $('#sleg p').textContent = `${n + 2} de ${ordem.length + 4} técnicas`;
        }
      }
      if (k === CENAS.length - 1 && t > d - 2.2) E.corteV = Math.max(0, (d - t) / 2.2);
      else E.corteV = Math.min(1, k === 0 ? t / 2.4 : 1);
      pintaTela(s, t, d);
      if (t >= d) {
        if (k + 1 < CENAS.length) entra(k + 1);
        else API.sai();
      }
    },
    camera(dt) {
      if (CENAS[k].cam === 'volante') {
        X.foco(X.noVolante());
        return;
      }
      const s = CENAS[k],
        x = Math.min(1, Math.max(0, dentro() / (s.c * BAR)));
      if (typeof s.cam === 'string') {
        X.foco(X.segue(dt, x, 1.1 + 0.55 * x, 0.45 + 0.5 * Math.sin(x * 4)));
        return;
      }
      const y = mix(x, sua(x), 0.55);
      cam.position.lerpVectors(A[0], B[0], y);
      P0.lerpVectors(A[1], B[1], y);
      if (!red) {
        const q = U.uT.value;
        cam.position.x += 0.02 * Math.sin(q * 0.7);
        cam.position.y += 0.015 * Math.sin(q * 1.1);
      }
      {
        const h = Math.max(X.altura(cam.position.x, cam.position.z), 0) + 0.35;
        if (cam.position.y < h) cam.position.y = h;
      }
      ctl.target.copy(P0);
      const asp = innerWidth / innerHeight,
        f = mix(A[2], B[2], y);
      cam.fov = asp < 1.5 ? Math.min(78, f * Math.min(1.45, 1.5 / asp)) : f;
      cam.lookAt(P0);
      const di = cam.position.distanceTo(P0);
      X.foco(s.foco === 0 ? di : Math.min(di, 13));
    },
    async comeca(de = 0) {
      if (ativo) return;
      guarda = { est: { ...est }, cam: E.cam, mar: E.mar, fonte: E.fonte, chuva: E.chuva, cob: E.cob };
      ativo = 1;
      parado = 0;
      document.body.classList.add('show');
      $('#show').hidden = false;
      try {
        som = await trilha(CENAS, BAR);
        som.toca(ini[de]);
      } catch (e) {
        som = null;
        t0 = performance.now() / 1000 - ini[de];
      }
      k = -1;
      E.show = API;
      E.tarja = innerWidth / innerHeight > 1.45 ? 0.075 : 0;
      E.pausa = false;
      E.montar = 0;
      X.compara(null);
      E.semClarao = red;
      entra(de, true);
      $('#sbar').innerHTML = CENAS.map(s => `<i style="flex:${s.c};background:#ffffff38"><i></i></i>`).join('');
      mostra();
    },
    em(t) {
      let i = 0;
      while (i + 1 < CENAS.length && t >= ini[i + 1]) i++;
      if (!ativo) {
        ativo = 1;
        E.show = API;
        E.tarja = innerWidth / innerHeight > 1.45 ? 0.075 : 0;
        guarda = null;
        document.body.classList.add('show');
        $('#show').hidden = false;
      }
      parado = t;
      if (i !== k) entra(i, true);
    },
    pula(n) {
      const i = Math.max(0, Math.min(CENAS.length - 1, k + n));
      if (som) som.toca(ini[i]);
      else t0 = performance.now() / 1000 - ini[i];
      manual = false;
      if (parado) {
        parado = 0;
        E.pausa = false;
        rotulo();
      }
      entra(i);
    },
    pausa() {
      manual = !parado;
      if (parado) {
        const t = parado;
        parado = 0;
        if (som) som.toca(t);
        else t0 = performance.now() / 1000 - t;
      } else {
        parado = agora() || 0.001;
        som?.para();
        const c = CENAS[k];
        if (c.t) {
          E.ab = { id: c.t[0], ids: c.t };
          E.modo = 'dividir';
          if (E.corte < 0.1) E.corte = 0.5;
        }
      }
      E.pausa = !!parado;
      rotulo();
      const c = CENAS[k];
      if (c.t) {
        if (manual) $('#sleg p').textContent = 'Mova o mouse para comparar sem e com o efeito.';
        else legenda(c);
      }
    },
    sai() {
      if (!ativo) return;
      X.mundo().comFesta(1);
      E.borra = 1;
      E.semSomN = 0;
      ativo = 0;
      som?.fim();
      som = null;
      manual = false;
      E.show = null;
      E.tr = 0;
      E.tarja = 0;
      E.corteV = 1;
      E.ceuVivo = 0;
      E.ab = null;
      E.ventO = 0;
      E.raioT = null;
      E.pausa = false;
      document.body.classList.remove('show');
      $('#show').hidden = true;
      if (guarda) {
        Object.assign(est, guarda.est);
        E.mar = guarda.mar;
        E.chuva = 0;
        E.molhado = 0;
        E.cob = 0.46;
        E.fonte = guarda.fonte;
        E.fonteA = null;
        X.aplicaLuz('dia');
        X.marcaTempo();
        X.vaiPara('enseada', 0);
        X.pinta();
      }
      $('#ver').focus();
    },
    get ativo() {
      return ativo;
    },
    get total() {
      return total;
    },
    ini,
    CENAS,
  };
  const nums = (s, L) => {
    const n = (s.t || [])
      .map(i => TEC.find(q => q[0] === i))
      .filter(q => q[1] === L && q[2])
      .map(q => String(q[2]).padStart(2, '0'))
      .filter((v, i, a) => a.indexOf(v) === i)
      .sort();
    return n.length ? `, técnica${n.length > 1 ? 's' : ''} ${n.join(', ')}` : '';
  };
  function legenda(s) {
    const t = s.t && TEC.find(q => q[0] === s.t[0]),
      nome = s.nome || t?.[3] || '',
      desc = s.desc ?? t?.[4] ?? '',
      L = s.livro ?? t?.[1];
    $('#sleg small').textContent = L ? `${LIVROS[L]}, caderno ${VOL[L]}${nums(s, L)}` : '';
    $('#sleg strong').textContent = nome;
    $('#sleg p').textContent = desc;
    if (s.titulo) {
      $('#stit h2').textContent = s.titulo[0];
      $('#stit p').textContent = s.titulo[1];
    }
  }
  function pintaTela(s, t, d) {
    const vis = (a, b) => Math.max(0, Math.min(1, (t - a) / 0.6, (b - t) / 0.5));
    const o = $('#stit').style,
      l = $('#sleg').style;
    o.opacity = s.titulo ? vis(s.fim ? 1.2 : 2, s.fim ? d - 1.6 : d - 1.5) : 0;
    l.opacity = s.titulo ? 0 : vis(0.35, d);
    l.transform = red ? '' : `translateY(${(1 - Math.min(1, t / 0.9)) ** 3 * 18}px)`;
    const c = !!s.t && !!E.ab;
    const x = Math.max(0, Math.min(1, E.corte));
    $('#ssem').style.opacity = c && x > 0.13 ? 1 : 0;
    $('#ssem').style.left = `${Math.min(x * 100 - 9, 50) > 5 ? Math.min(x * 100 - 9, 5) + 0 : 5}vw`;
    $('#scom').style.opacity = c && x < 0.88 ? 1 : 0;
    $('#scom').style.right = '5vw';
    const F = $('#sbar').children;
    for (let i = 0; i < F.length; i++)
      if (F[i].firstChild) F[i].firstChild.style.width = i < k ? '100%' : i > k ? '0' : `${Math.min(100, (t / d) * 100)}%`;
  }
  const rotulo = () => {
    $('[data-s=pausa]').textContent = parado ? 'Continuar' : CENAS[k]?.t ? 'Pausar e comparar' : 'Pausar';
    $('#show').classList.toggle('parado', !!parado && !!CENAS[k]?.t);
    $('[data-s=som]').textContent = som?.mudo ? 'Som desligado' : 'Som ligado';
  };
  let some;
  const mostra = () => {
    rotulo();
    $('#show').classList.add('mexeu');
    clearTimeout(some);
    some = setTimeout(() => $('#show').classList.remove('mexeu'), 2600);
  };
  const arrasta = e => {
    if (!ativo || !manual || !CENAS[k]?.t || e.target.closest?.('button')) return;
    E.corte = Math.min(1.02, Math.max(-0.02, e.clientX / innerWidth));
  };
  addEventListener('pointermove', arrasta);
  addEventListener('pointerdown', arrasta);
  addEventListener('pointermove', () => ativo && mostra());
  addEventListener('pointerdown', () => ativo && mostra());
  addEventListener('keydown', e => {
    if (!ativo) return;
    mostra();
    if (e.key === 'Escape') API.sai();
    else if (e.key === 'ArrowRight') API.pula(1);
    else if (e.key === 'ArrowLeft') API.pula(-1);
    else if (e.key === ' ' && !/BUTTON/.test(e.target.tagName)) {
      e.preventDefault();
      API.pausa();
    }
  });
  $('#sctl').onclick = e => {
    const a = e.target.dataset.s;
    if (a === 'pausa') API.pausa();
    else if (a === 'segue') API.pula(1);
    else if (a === 'volta') API.pula(-1);
    else if (a === 'sai') API.sai();
    else if (a === 'som' && som) {
      som.muda();
      rotulo();
    }
  };
  return API;
}
