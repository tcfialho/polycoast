// Peças básicas do modelo: casco, barra, chapa, disco. Cores comuns.
export const CAR = [0.016, 0.017, 0.019],
  CAR2 = [0.032, 0.032, 0.033],
  METAL = [0.3, 0.3, 0.31],
  PNEU = [0.017, 0.0165, 0.0165];
export const LIBRE = {
  verm: { a: [0.03, 0.085, 0.62], b: [0.82, 0.82, 0.8], c: [0.62, 0.022, 0.02] },
  amar: { a: [0.05, 0.05, 0.055], b: [0.9, 0.52, 0.02], c: [0.8, 0.16, 0.02] },
  verde: { a: [0.8, 0.8, 0.76], b: [0.015, 0.33, 0.31], c: [0.85, 0.3, 0.03] },
};

export function forja() {
  const P = [],
    C = [],
    K = [];
  const q8 = v => Math.round(Math.sqrt(Math.max(0, Math.min(1, v))) * 255);
  const f = {
    P,
    C,
    K,
    get n() {
      return P.length / 9;
    },
    tri(a, b, c, cor, k) {
      P.push(...a, ...b, ...c);
      const e =
        typeof cor === 'function'
          ? cor((a[2] + b[2] + c[2]) / 3, (a[1] + b[1] + c[1]) / 3, Math.abs(a[0] + b[0] + c[0]) / 3)
          : cor;
      for (let i = 0; i < 3; i++) {
        C.push(q8(e[0]), q8(e[1]), q8(e[2]));
        K.push(k);
      }
    },
    quad(a, b, c, d, cor, k) {
      f.tri(a, b, c, cor, k);
      f.tri(a, c, d, cor, k);
    },
    // seções: meio perfil da linha de centro de cima até a de baixo, espelhado
    casco(S, cor, k, tampas = 3) {
      const an = S.map(([z, h]) => [
        ...h.map(([x, y]) => [x, y, z]),
        ...h
          .slice(1, -1)
          .reverse()
          .map(([x, y]) => [-x, y, z]),
      ]);
      const n = an[0].length;
      for (let i = 0; i + 1 < an.length; i++)
        for (let j = 0; j < n; j++) f.quad(an[i][j], an[i][(j + 1) % n], an[i + 1][(j + 1) % n], an[i + 1][j], cor, k);
      [
        [an[0], 1, 1],
        [an[an.length - 1], 2, 0],
      ].forEach(([r, b, inv]) => {
        if (tampas & b)
          for (let j = 1; j < n - 1; j++) inv ? f.tri(r[0], r[j + 1], r[j], cor, k) : f.tri(r[0], r[j], r[j + 1], cor, k);
      });
    },
    anel(R, cor, k, fim = 0) {
      for (let i = 0; i + 1 < R.length; i++) {
        const n = R[i].length;
        for (let j = 0; j < n; j++) f.quad(R[i][j], R[i][(j + 1) % n], R[i + 1][(j + 1) % n], R[i + 1][j], cor, k);
      }
      if (fim)
        for (const r of [R[0], R[R.length - 1]]) for (let j = 1; j < r.length - 1; j++) f.tri(r[0], r[j], r[j + 1], cor, k);
    },
    // barra entre dois pontos com seção retangular
    barra(a, b, l, h, cor, k, l2 = l, h2 = h) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        m = Math.hypot(...d) || 1,
        t = d.map(v => v / m),
        up = Math.abs(t[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0],
        s = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]],
        sm = Math.hypot(...s),
        S = s.map(v => v / sm),
        U = [S[1] * t[2] - S[2] * t[1], S[2] * t[0] - S[0] * t[2], S[0] * t[1] - S[1] * t[0]],
        r = (p, w, e) =>
          [
            [1, 1],
            [-1, 1],
            [-1, -1],
            [1, -1],
          ].map(([i, j]) => p.map((v, q) => v + (S[q] * i * w) / 2 + (U[q] * j * e) / 2));
      f.anel([r(a, l, h), r(b, l2, h2)], cor, k, 1);
    },
    caixa(x, y, z, a, b, c, cor, k) {
      f.barra([x, y, z - c / 2], [x, y, z + c / 2], a, b, cor, k);
    },
    chapa(L, e, eixo, cor, k) {
      const d = [0, 0, 0];
      d[eixo] = e / 2;
      const A = L.map(p => p.map((v, i) => v + d[i])),
        B = L.map(p => p.map((v, i) => v - d[i]));
      for (let j = 1; j < L.length - 1; j++) {
        f.tri(A[0], A[j], A[j + 1], cor, k);
        f.tri(B[0], B[j + 1], B[j], cor, k);
      }
      for (let j = 0; j < L.length; j++) {
        const q = (j + 1) % L.length;
        f.quad(A[j], B[j], B[q], A[q], cor, k);
      }
    },
    disco(x, y, z, r, h, n, cor, k, cor2, inc = 0) {
      const p = (a, e) => [x + Math.cos(a) * r, y + Math.sin(a) * r, z + e],
        c = [x, y, z + h];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832 + inc,
          b = ((i + 1) / n) * 6.2832 + inc;
        f.tri(c, p(a, h), p(b, h), cor2 || cor, k);
        f.quad(p(a, 0), p(b, 0), p(b, h), p(a, h), cor, k);
      }
    },
  };
  return f;
}
export const lados = [1, -1],
  esp = (p, s) => [p[0] * s, p[1], p[2]];
