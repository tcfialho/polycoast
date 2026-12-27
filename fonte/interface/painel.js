import { U } from '../nucleo/uniformes.js';
import { TEC, LIVROS, CAMS } from '../tecnicas.js';
import { $, cv } from '../nucleo/render.js';
import { aplicaLuz } from '../ceu/ceu.js';
import { E, est, Q } from '../nucleo/estado.js';
import { vaiPara } from '../camera/cameras.js';
import { chove, marcaTempo } from '../clima.js';

// ---------- painel
const lin = {};
export function painel() {
  const L = $('#lista');
  for (const g in LIVROS) {
    const s = document.createElement('section');
    s.innerHTML = `<h3><span>${LIVROS[g]}</span><button data-grupo="${g}">Desligar grupo</button></h3>`;
    for (const t of TEC.filter(t => t[1] === g)) {
      const d = document.createElement('div');
      d.className = 'tec';
      d.innerHTML = `<label><input type="checkbox" id="t-${t[0]}" checked><i></i></label><button class="nome"><b>${t[2] ? t[2] + ' ' : ''}</b>${t[3]}</button>`;
      d.querySelector('input').onchange = e => {
        est[t[0]] = e.target.checked ? 1 : 0;
        pinta();
      };
      d.querySelector('.nome').onclick = () => mostra(t[0]);
      s.append(d);
      lin[t[0]] = d;
    }
    s.querySelector('[data-grupo]').onclick = () => {
      const I = TEC.filter(t => t[1] === g).map(t => t[0]),
        v = I.some(i => est[i]) ? 0 : 1;
      I.forEach(i => (est[i] = v));
      pinta();
    };
    L.append(s);
  }
  const C = $('#cams');
  for (const k in CAMS) {
    const b = document.createElement('button');
    b.textContent = CAMS[k][0];
    b.dataset.cam = k;
    b.onclick = () => vaiPara(k);
    C.append(b);
  }
  document.querySelectorAll('[data-mar]').forEach(
    b =>
      (b.onclick = () => {
        E.mar = +b.dataset.mar;
        document.querySelectorAll('[data-mar]').forEach(q => q.setAttribute('aria-pressed', q === b));
      }),
  );
  document.querySelectorAll('[data-tempo]').forEach(
    b =>
      (b.onclick = () => {
        const t = b.dataset.tempo;
        if (t === 'chuva') chove(1);
        else {
          E.fonteA = null;
          E.fonte = t;
          if (E.chuva) {
            E.chuva = 0;
            E.cob = 0.46;
          }
          aplicaLuz(Q.luz);
          marcaTempo();
        }
      }),
  );
  document.querySelectorAll('[data-luz]').forEach(b => (b.onclick = () => aplicaLuz(b.dataset.luz)));
  $('#tudo').onclick = () => {
    TEC.forEach(t => (est[t[0]] = 1));
    compara(null);
    pinta();
  };
  $('#nada').onclick = () => {
    TEC.forEach(t => (est[t[0]] = 0));
    compara(null);
    pinta();
  };
  $('#ab').onclick = () => compara(E.ab ? null : { id: 'tudo' });
  {
    try {
      E.capacete = +(localStorage.capacete ?? 1);
    } catch {}
    const b = $('#capacete'),
      p = () => b.setAttribute('aria-pressed', !!E.capacete);
    p();
    b.onclick = () => {
      E.capacete = E.capacete ? 0 : 1;
      p();
      try {
        localStorage.capacete = E.capacete;
      } catch {}
    };
  }
  $('#montar').onclick = () => {
    if (E.montar) {
      E.montar = 0;
      TEC.forEach(t => (est[t[0]] = 1));
      pinta();
      $('#ficha').hidden = true;
    } else {
      compara(null);
      TEC.forEach(t => (est[t[0]] = 0));
      E.montar = 1;
      E.mi = -1;
      E.mt = 0;
      pinta();
    }
  };
  document.querySelectorAll('[data-modo]').forEach(
    b =>
      (b.onclick = () => {
        E.modo = b.dataset.modo;
        compara(E.ab);
      }),
  );
  $('#fecha').onclick = () => compara(null);
  const largo = matchMedia('(min-width:861px)'),
    menu = v => {
      document.body.classList.toggle('sempainel', !v);
      document.body.classList.toggle('aberto', v);
      rot();
    },
    rot = () => {
      const a = largo.matches ? !document.body.classList.contains('sempainel') : document.body.classList.contains('aberto');
      $('#abre').textContent = a ? 'Esconder' : 'Técnicas';
      $('#abre').setAttribute('aria-expanded', a);
    };
  $('#abre').onclick = () => {
    const v = largo.matches ? document.body.classList.contains('sempainel') : !document.body.classList.contains('aberto');
    menu(v);
    try {
      localStorage.painel = v ? 1 : 0;
    } catch {}
  };
  largo.onchange = rot;
  let quer = 1;
  try {
    quer = localStorage.painel ?? 1;
  } catch {}
  if (largo.matches && +quer === 0) document.body.classList.add('sempainel');
  rot();
  $('#qual').onchange = e => {
    E.auto = e.target.value === 'auto';
    E.teto = 3.7e6;
    if (e.target.value === 'max') {
      E.teto = 8.3e6;
      E.escala = 0.77;
      E.qual = 0;
    } else if (!E.auto) {
      E.escala = +e.target.value;
      E.qual = E.escala > 0.9 ? 0 : 1;
    }
  };
  const dv = $('#divisa'),
    mv = e => {
      E.corte = Math.min(0.98, Math.max(0.02, (e.clientX - cv.getBoundingClientRect().left) / cv.clientWidth));
      dv.style.left = E.corte * 100 + '%';
    };
  dv.onpointerdown = e => {
    dv.setPointerCapture(e.pointerId);
    dv.onpointermove = mv;
  };
  dv.onpointerup = () => (dv.onpointermove = null);
  dv.onkeydown = e => {
    const s = e.key === 'ArrowLeft' ? -0.03 : e.key === 'ArrowRight' ? 0.03 : 0;
    if (s) {
      E.corte = Math.min(0.98, Math.max(0.02, E.corte + s));
      dv.style.left = E.corte * 100 + '%';
      e.stopPropagation();
    }
  };
  pinta();
}
export function pinta() {
  let n = 0;
  for (const t of TEC) {
    const i = $('#t-' + t[0]);
    i.checked = !!est[t[0]];
    n += est[t[0]];
    lin[t[0]].classList.toggle('sel', !!E.ab && E.ab.id === t[0]);
  }
  $('#conta').textContent = `${n} de ${TEC.length} ligadas`;
  $('#montar').textContent = E.montar ? 'Parar montagem' : 'Montar a cena';
  for (const g in LIVROS)
    $(`[data-grupo="${g}"]`).textContent = TEC.some(t => t[1] === g && est[t[0]]) ? 'Desligar grupo' : 'Ligar grupo';
}
export function marcaIndisp() {
  for (const t of TEC)
    if (lin[t[0]])
      lin[t[0]].classList.toggle(
        'fora',
        (/vag|ins|cnp/.test(t[0]) && Q.luz !== 'noite') ||
          (t[7] === 'chuva' && !E.chuva && U.uMolh.value < 0.05) ||
          (t[7] === 'vol' && E.fonte !== 'vol'),
      );
}
export function compara(a) {
  E.ab = a;
  Q.histOk = [false, false];
  document.body.classList.toggle('comp', !!a);
  $('#divisa').hidden = !a || E.modo !== 'dividir';
  $('#ab').setAttribute('aria-pressed', !!a && a.id === 'tudo');
  $('#ficha').hidden = !a;
  $('#modos').hidden = !a;
  $('#fecha').hidden = !a;
  document.querySelectorAll('[data-modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === E.modo));
  if (a) {
    const t = TEC.find(t => t[0] === a.id);
    $('#fnome').textContent = t ? t[3] : 'Tudo';
    $('#fdesc').textContent = t ? t[4] : 'À esquerda, a cena sem nenhuma técnica. À direita, com as que estão ligadas.';
  }
  pinta();
}
export function mostra(id) {
  const t = TEC.find(t => t[0] === id),
    tp = t[7];
  if (tp === 'chuva' ? !E.chuva : E.chuva) chove(tp === 'chuva' ? 1 : 0);
  if (tp !== 'chuva' && U.uMolh.value > 0) {
    U.uMolh.value = U.uChuva.value = 0;
    E.molhado = 0;
  }
  if (tp === 'vol' && E.fonte !== 'vol') {
    E.fonte = 'vol';
    aplicaLuz(Q.luz);
    marcaTempo();
  }
  if (Q.luz !== t[6]) aplicaLuz(t[6]);
  est[id] = 1;
  vaiPara(t[5]);
  if (E.montar) E.montar = 0;
  compara({ id });
}
