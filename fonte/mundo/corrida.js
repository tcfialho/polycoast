import { NL, pista } from '../nucleo/mapa.js';
import { U } from '../nucleo/uniformes.js';

export function criarCorrida(M) {
  const { carros, poeC, volante } = M;
  let festa = 1;
  const comFesta = v => {
    festa = v;
  };
  const VEL = 38,
    FIM = NL * 2 - 8;
  let desl = 0;
  const salta = (t, s) => {
    desl = (nominal(s) - 236) / VEL - t;
  };
  // a velocidade é função do lugar na pista; a tabela dá o tempo gasto até cada metro
  const ZF = [318, 560, 722],
    veloz = s => {
      let f = 1.1;
      for (const z of ZF) {
        const a = (s - z) / 24,
          b = (s - z - 24) / 130;
        if (a > 0 && a < 1) {
          const q = a * a * (3 - 2 * a) * 0.5 + a * 0.5;
          f = Math.sqrt(1.21 + (0.34 - 1.21) * q);
        } else if (b >= 0 && b < 1) f = 0.583 + (1.1 - 0.583) * (1 - (1 - b) ** 1.8);
      }
      return f;
    };
  const TAB = new Float32Array(FIM * 2 + 2);
  for (let i = 1; i < TAB.length; i++) TAB[i] = TAB[i - 1] + 0.5 / veloz(i * 0.5 - 0.25);
  const NOR = FIM / TAB[(FIM * 2) | 0];
  const nominal = s => {
    const x = Math.max(0, Math.min(FIM - 0.01, s)) * 2,
      i = x | 0;
    return (TAB[i] + (TAB[i + 1] - TAB[i]) * (x - i)) * NOR;
  };
  const freia = u => {
    const q = u / NOR;
    let a = 0,
      b = TAB.length - 1;
    while (b - a > 1) {
      const k = (a + b) >> 1;
      TAB[k] <= q ? (a = k) : (b = k);
    }
    const s = (a + (q - TAB[a]) / (TAB[b] - TAB[a])) * 0.5;
    return [s, veloz(s) / NOR];
  };
  const andaCarros = t0 => {
    const t = t0 + desl;
    {
      const s = freia((((t * VEL + 236) % FIM) + FIM) % FIM)[0],
        a = pista(s + 6).t,
        b = pista(s - 1).t;
      volante.rotation.z =
        -Math.max(-0.55, Math.min(0.55, (a.x * b.z - a.z * b.x) * -5.5 - 0.32 * Math.cos(s * 0.021))) + 0.02 * Math.sin(t0 * 23);
      U.uFesta.value = festa ? (s - 313) / VEL : -9;
    }
    (festa > 1
      ? [
          [0, 0],
          [26, 1],
          [58, 2],
        ]
      : [
          [0, 0],
          [-19, 1],
          [-44, 2],
        ]
    ).forEach(([at, i]) => {
      const s0 = (((t * VEL + 236 - at) % FIM) + FIM) % FIM,
        [s, vf] = freia(s0),
        d =
          i === 0 ? -1.2 + 1.6 * Math.sin(s * 0.021) : i === 1 ? 1.9 * Math.sin(s * 0.017 + 1) : 1.4 * Math.sin(s * 0.019 + 2.6),
        vis = s > 6 && s < FIM - 6 ? 1 : 0;
      const pv = carros[i].position.clone();
      poeC(carros[i], s, d);
      const dl = carros[i].position.clone().sub(pv),
        quieto = dl.length() > 12;
      if (dl.lengthSq() > 1e-9) {
        U.uCd.value[i].copy(quieto ? dl.set(0, 0, 0) : dl);
      }
      U.uCp.value[i].set(...carros[i].position.toArray(), vis);
      carros[i].visible = !!vis;
      const gi = -(s / 0.355) % 6.28318;
      for (const r of carros[i].rodas) {
        r.e.rotation.x = gi;
        if (r.frente) r.g.rotation.y = i ? 0 : volante.rotation.z * 0.22;
      }
      U.uK.value[i].set(s, VEL * vf, d, vis);
    });
  };
  Object.assign(M, { comFesta, salta, andaCarros });
}
