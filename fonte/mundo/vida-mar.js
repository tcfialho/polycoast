// Vida e sujeira da beira do mar: algas, cardumes, siris, estrelas, conchas, troncos.
import * as THREE from 'three';

export function vidaMar(cena, U, remendo, pista, altura) {
  let sem = 77;
  const R = () => (sem = (sem * 16807) % 2147483647) / 2147483647,
    ri = (a, b) => a + (b - a) * R();
  const lista = [],
    ladr = [],
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    V = new THREE.Vector3(),
    S = new THREE.Vector3(),
    E = new THREE.Euler(),
    C = new THREE.Color(),
    CIMA = new THREE.Vector3(0, 1, 0),
    Q2 = new THREE.Quaternion();
  const geo = (P, K) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    if (K) g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
    g.computeVertexNormals();
    return g;
  };
  const mat = (chave, vpos = '', o = {}) =>
    remendo(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.75, vertexColors: true, ...o }), {
      chave: 'vida' + chave,
      vpos,
    });
  const muda = (g, m, n, sombra = true) => {
    const q = new THREE.InstancedMesh(g, m, n);
    q.frustumCulled = false;
    q.castShadow = sombra;
    q.receiveShadow = true;
    q.count = 0;
    cena.add(q);
    q.layers.set(1);
    lista.push(q);
    return q;
  };
  const poe = (q, x, y, z, ry, s, cor, n, rx = 0, rz = 0) => {
    const i = q.count++;
    Q.setFromEuler(E.set(rx, ry, rz, 'YXZ'));
    if (n) Q.premultiply(Q2.setFromUnitVectors(CIMA, n));
    M.compose(V.set(x, y, z), Q, typeof s === 'number' ? S.setScalar(s) : S.set(...s));
    q.setMatrixAt(i, M);
    if (cor) q.setColorAt(i, C.setRGB(...cor));
  };
  const normal = (x, z) =>
    new THREE.Vector3(altura(x - 0.5, z) - altura(x + 0.5, z), 1, altura(x, z - 0.5) - altura(x, z + 0.5)).normalize();
  // linha da água: a que distância da pista o terreno cruza uma altura
  const beira = (s, h) => {
    for (let d = 18; d < 95; d += 0.3) {
      const p = pista(s, d).p;
      if (altura(p.x, p.z) < h) return d;
    }
    return null;
  };
  const ponto = (s, d) => {
    const p = pista(s, d).p;
    return [p.x, altura(p.x, p.z), p.z];
  };

  // ---- algas presas no fundo: fitas onduladas que balançam com o mar
  const fitas = (n, alt, larg, seg, abre) => {
    const P = [],
      K = [];
    for (let f = 0; f < n; f++) {
      const a = (f / n) * 6.283 + ri(-0.4, 0.4),
        dx = Math.cos(a),
        dz = Math.sin(a),
        r0 = ri(0, 0.1),
        al = alt * ri(0.55, 1),
        tr = ri(-0.6, 0.6);
      let ant = null;
      for (let i = 0; i <= seg; i++) {
        const t = i / seg,
          r = r0 + abre * t * t,
          w = larg * (1 - 0.75 * t * t) * (1 + 0.25 * Math.sin(i * 2.1 + f)),
          b = a + 1.57 + tr * t,
          cx = dx * r,
          cz = dz * r,
          y = al * t;
        const p = [
          [cx - Math.cos(b) * w, y, cz - Math.sin(b) * w],
          [cx + Math.cos(b) * w, y, cz + Math.sin(b) * w],
        ];
        if (ant) {
          P.push(...ant[0], ...ant[1], ...p[0], ...ant[1], ...p[1], ...p[0]);
          const k0 = 0.45 + (0.55 * (i - 1)) / seg,
            k1 = 0.45 + 0.55 * t;
          for (const k of [k0, k0, k1, k0, k1, k1]) K.push(k, k, k);
        }
        ant = p;
      }
    }
    return geo(P, K);
  };
  const some = (a, b) =>
    `
      {
        vec3 o_=(modelMatrix*IM*vec4(0.,0.,0.,1.)).xyz;
        transformed*=smoothstep(${b}.,${a}.,distance(o_,uCam)*2.14/projectionMatrix[1][1]);
      }
    `;
  const balanco =
    some(95, 135) +
    `
      {
        vec3 o=(modelMatrix*IM*vec4(0.,0.,0.,1.)).xyz;
        float y=max(position.y,0.);
        float f=uT*1.15-o.x*.16-o.z*.11;
        transformed.x+=y*y*(.34*sin(f)+.10*sin(uT*2.3+position.y*3.+o.z));
        transformed.z+=y*y*(.20*cos(f*.83)+.08*sin(uT*1.9+position.y*4.+o.x));
      }
    `;
  const CORES = [
    [0.1, 0.22, 0.05],
    [0.16, 0.24, 0.05],
    [0.24, 0.2, 0.05],
    [0.27, 0.1, 0.07],
  ];
  const longa = muda(fitas(8, 1, 0.045, 6, 0.3), mat('fita', balanco), 1500, false),
    curta = muda(fitas(11, 0.5, 0.05, 4, 0.42), mat('tufo', balanco), 2000, false);
  for (let k = 0; k < 120; k++) {
    const s = ri(400, 514),
      d0 = beira(s, 0);
    if (!d0) continue;
    const dc = d0 + 3 + 26 * R() * R(),
      cor = CORES[Math.floor(R() * 4)],
      n = 10 + Math.floor(R() * 20),
      raio = ri(1.2, 3.6);
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283,
        r = raio * Math.sqrt(R()),
        [x, y, z] = ponto(s + Math.cos(a) * r, dc + Math.sin(a) * r);
      if (y > -0.35 || y < -7) continue;
      const c = cor.map(v => v * ri(0.7, 1.35)),
        fundo = -y;
      if (fundo > 1.1 && R() < 0.6 && longa.count < 1500)
        poe(longa, x, y - 0.04, z, R() * 6.3, [1, Math.min(fundo * 0.82, ri(0.8, 2.1)), 1], c);
      else if (curta.count < 2000) poe(curta, x, y - 0.04, z, R() * 6.3, ri(0.6, 1.2) * Math.min(1, fundo * 1.3), c);
    }
  }

  // ---- algas jogadas na areia, na linha da maré
  const jogada = (() => {
    const P = [],
      K = [];
    for (let f = 0; f < 15; f++) {
      let x = ri(-0.16, 0.16),
        z = ri(-0.12, 0.12),
        a = R() * 6.283,
        y = ri(0.01, 0.07);
      const w = ri(0.012, 0.03),
        t0 = ri(0.6, 1.1);
      for (let i = 0; i < 5; i++) {
        const l = ri(0.07, 0.13),
          x1 = x + Math.cos(a) * l,
          z1 = z + Math.sin(a) * l,
          y1 = Math.max(0.006, y + ri(-0.035, 0.03)),
          nx = -Math.sin(a) * w,
          nz = Math.cos(a) * w;
        P.push(
          x - nx,
          y,
          z - nz,
          x + nx,
          y + 0.008,
          z + nz,
          x1 - nx,
          y1,
          z1 - nz,
          x + nx,
          y + 0.008,
          z + nz,
          x1 + nx,
          y1 + 0.008,
          z1 + nz,
          x1 - nx,
          y1,
          z1 - nz,
        );
        for (let q = 0; q < 6; q++) K.push(t0, t0, t0);
        x = x1;
        z = z1;
        y = y1;
        a += ri(-0.9, 0.9);
      }
    }
    return geo(P, K);
  })();
  const seca = muda(jogada, mat('jogada', '', { roughness: 0.5 }), 560);
  for (let k = 0; k < 560; k++) {
    const s = 398 + 118 * R(),
      h = R() < 0.7 ? 0.34 + 0.1 * Math.sin(s * 0.5) + 0.1 * (R() - 0.5) : ri(0.05, 0.7),
      d = beira(s, h);
    if (!d) continue;
    if (Math.sin(s * 0.9) + Math.sin(s * 0.37 + 2) < -0.3 && R() < 0.8) continue;
    const [x, y, z] = ponto(s, d + ri(-0.25, 0.25)),
      c = R() < 0.7 ? [0.1, 0.075, 0.035] : R() < 0.7 ? [0.1, 0.11, 0.04] : [0.13, 0.06, 0.04];
    poe(
      seca,
      x,
      y + 0.005,
      z,
      R() * 6.3,
      ri(0.45, 1.15),
      c.map(v => v * ri(0.8, 1.3)),
      normal(x, z),
    );
  }

  // ---- estrela-do-mar
  const estrela = (() => {
    const P = [],
      K = [],
      ps = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.283,
        r = i % 2 ? 0.36 : 1;
      ps.push([Math.cos(a) * r, i % 2 ? 0.05 : 0.03, Math.sin(a) * r]);
    }
    for (let i = 0; i < 10; i++) {
      const a = ps[i],
        b = ps[(i + 1) % 10];
      P.push(0, 0.26, 0, ...b, ...a);
      K.push(1.25, 1.2, 1.1, ...(i % 2 ? [0.95, 0.95, 0.95, 0.8, 0.8, 0.8] : [0.8, 0.8, 0.8, 0.95, 0.95, 0.95]));
    }
    return geo(P, K);
  })();
  const est = muda(estrela, mat('estrela', '', { flatShading: true }), 90);
  const CE = [
    [0.8, 0.22, 0.05],
    [0.72, 0.1, 0.06],
    [0.42, 0.1, 0.28],
    [0.85, 0.46, 0.1],
  ];
  for (let k = 0; k < 90; k++) {
    const s = ri(400, 514),
      d = beira(s, R() < 0.5 ? ri(0.05, 0.4) : ri(-0.9, -0.15));
    if (!d) continue;
    const [x, y, z] = ponto(s, d);
    poe(est, x, y + 0.005, z, R() * 6.3, ri(0.11, 0.2), CE[k % 4], normal(x, z));
  }

  // ---- conchas e cocos
  const concha = (() => {
    const P = [],
      K = [];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n - 0.5) * 2.5,
        b = ((i + 1) / n - 0.5) * 2.5,
        k = i % 2 ? 1 : 0.82;
      P.push(
        0,
        0.04,
        0,
        Math.sin(a),
        0.02,
        Math.cos(a),
        Math.sin((a + b) / 2) * 0.62,
        0.34,
        Math.cos((a + b) / 2) * 0.62,
        0,
        0.04,
        0,
        Math.sin((a + b) / 2) * 0.62,
        0.34,
        Math.cos((a + b) / 2) * 0.62,
        Math.sin(b),
        0.02,
        Math.cos(b),
      );
      for (let q = 0; q < 6; q++) K.push(k, k, k);
    }
    return geo(P, K);
  })();
  const con = muda(concha, mat('concha', some(55, 80), { flatShading: true }), 260);
  for (let k = 0; k < 260; k++) {
    const s = ri(398, 516),
      d = beira(s, ri(0.03, 0.75));
    if (!d) continue;
    const [x, y, z] = ponto(s, d);
    poe(
      con,
      x,
      y,
      z,
      R() * 6.3,
      ri(0.022, 0.055),
      R() < 0.5 ? [0.8, 0.74, 0.64] : R() < 0.5 ? [0.78, 0.52, 0.42] : [0.55, 0.48, 0.44],
      normal(x, z),
    );
  }
  const branco = g => {
    const g2 = g.index ? g.toNonIndexed() : g,
      a = g2.attributes.position,
      K = [];
    for (let i = 0; i < a.count; i += 3) {
      const k = 0.82 + 0.3 * R();
      for (let j = 0; j < 9; j++) K.push(k);
    }
    g2.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
    g2.computeVertexNormals();
    return g2;
  };
  const coco = muda(
    branco(new THREE.IcosahedronGeometry(0.13, 1).scale(1, 0.88, 1.15)),
    mat('coco', '', { flatShading: true }),
    14,
  );
  for (let k = 0; k < 14; k++) {
    const s = ri(400, 514),
      d = beira(s, ri(0.25, 1.1));
    if (!d) continue;
    const [x, y, z] = ponto(s, d);
    poe(coco, x, y + 0.07, z, R() * 6, ri(0.8, 1.15), [0.24, 0.15, 0.07], null, R() * 3);
  }

  // ---- troncos trazidos pela maré
  const tora = (n, galhos) => {
    const c = new THREE.CatmullRomCurve3(
        [
          [-1, 0.02, 0],
          [-0.45, 0.07, 0.05],
          [0.15, 0.06, -0.04],
          [0.7, 0.11, 0.05],
          [1, 0.2, 0.02],
        ].map(v => new THREE.Vector3(...v)),
      ),
      g = new THREE.TubeGeometry(c, 8, 0.085, 7, false).toNonIndexed();
    const a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i),
        f = 1 - (0.32 * (x + 1)) / 2;
      const p = c.getPoint(Math.min(1, Math.max(0, (x + 1) / 2)));
      a.setY(i, p.y + (a.getY(i) - p.y) * f);
      a.setZ(i, p.z + (a.getZ(i) - p.z) * f);
    }
    const P = [...a.array];
    for (const [x, dy, dz] of galhos) {
      const q = new THREE.CylinderGeometry(0.012, 0.035, 0.42, 5)
        .translate(0, 0.21, 0)
        .rotateX(dz)
        .rotateZ(dy)
        .translate(x, 0.1, 0)
        .toNonIndexed();
      P.push(...q.attributes.position.array);
    }
    for (const [x, r] of [
      [-1, 0.085],
      [1, 0.058],
    ]) {
      const p = c.getPoint(x < 0 ? 0 : 1);
      for (let i = 0; i < 7; i++) {
        const u = (i / 7) * 6.283,
          v = ((i + 1) / 7) * 6.283;
        P.push(
          p.x,
          p.y,
          p.z,
          p.x,
          p.y + Math.sin(u) * r,
          p.z + Math.cos(u) * r,
          p.x,
          p.y + Math.sin(v) * r,
          p.z + Math.cos(v) * r,
        );
      }
    }
    return branco(geo(P));
  };
  const mt = mat('madeira', '', { flatShading: true, roughness: 0.95 }),
    t1 = muda(
      tora(1, [
        [-0.3, 0.5, 0.7],
        [0.35, -0.4, -0.8],
      ]),
      mt,
      14,
    ),
    t2 = muda(tora(2, [[0.1, 0.3, -0.6]]), mt, 14);
  for (let k = 0; k < 22; k++) {
    const s = 399 + (116 * (k + R())) / 22,
      d = beira(s, ri(0.12, 0.85));
    if (!d) continue;
    const [x, y, z] = ponto(s, d),
      t = pista(s, d).t;
    const e = k % 3 ? ri(0.35, 0.8) : ri(1.0, 1.7);
    poe(
      k % 2 ? t1 : t2,
      x,
      y + 0.02 * e,
      z,
      Math.atan2(-t.z, t.x) + ri(-0.6, 0.6),
      e,
      R() < 0.5 ? [0.36, 0.3, 0.23] : [0.26, 0.19, 0.13],
      normal(x, z),
    );
  }

  // ---- cardumes: cada peixe segue um círculo torto, com atraso próprio, e foge do fundo
  const peixe = (() => {
    const P = [],
      K = [],
      A = [
        [0.5, 0, 0],
        [0.3, 0.075, 0.045],
        [0.05, 0.115, 0.06],
        [-0.22, 0.065, 0.035],
        [-0.4, 0.022, 0.01],
      ],
      t = (a, b, c, k) => {
        P.push(...a, ...b, ...c);
        for (let i = 0; i < 3; i++) K.push(k, k, k);
      };
    for (let i = 0; i < 4; i++) {
      const [x, h, w] = A[i],
        [x1, h1, w1] = A[i + 1],
        a = [
          [x, h, 0],
          [x, 0, w],
          [x, -h, 0],
          [x, 0, -w],
        ],
        b = [
          [x1, h1, 0],
          [x1, 0, w1],
          [x1, -h1, 0],
          [x1, 0, -w1],
        ];
      for (let j = 0; j < 4; j++) {
        const k = j === 0 || j === 3 ? 0.55 : 1.25;
        t(a[j], a[(j + 1) % 4], b[j], k);
        t(a[(j + 1) % 4], b[(j + 1) % 4], b[j], k);
      }
    }
    t([-0.38, 0, 0], [-0.58, 0.13, 0], [-0.52, 0, 0], 0.8);
    t([-0.38, 0, 0], [-0.52, 0, 0], [-0.58, -0.13, 0], 0.8);
    t([0.12, 0.11, 0], [-0.12, 0.19, 0], [-0.18, 0.07, 0], 0.7);
    return geo(P, K);
  })();
  const NC = 6,
    NP = 26,
    px = muda(
      peixe,
      mat(
        'peixe',
        `
          { float w=smoothstep(.35,-.55,position.x); transformed.z+=sin(uT*9.+float(gl_InstanceID)*1.7-position.x*5.)*.10*w; }
        `,
        { roughness: 0.28, metalness: 0.15 },
      ),
      NC * NP,
      false,
    );
  const card = [],
    CP = [
      [0.62, 0.66, 0.68],
      [0.85, 0.48, 0.06],
      [0.5, 0.6, 0.66],
      [0.1, 0.34, 0.62],
      [0.78, 0.7, 0.22],
      [0.6, 0.64, 0.66],
    ];
  [
    [486, 9],
    [470, 12],
    [452, 9],
    [502, 11],
    [436, 10],
    [418, 11],
  ].forEach(([s, d], i) => {
    let q = (beira(s, 0) || 40) + d;
    while (q < 95 && ponto(s, q)[1] > -1.5) q += 0.5;
    const [x, y, z] = ponto(s, q);
    card.push({ x, y, z, i });
    for (let k = 0; k < NP; k++)
      poe(
        px,
        x,
        -50,
        z,
        0,
        1,
        CP[i].map(v => v * ri(0.8, 1.2)),
      );
  });

  // ---- siris: correm de lado, param e levantam as garras
  const siri = (() => {
    const P = [],
      K = [],
      t = (a, b, c, k) => {
        P.push(...a, ...b, ...c);
        for (let i = 0; i < 3; i++) K.push(k, k, k);
      },
      n = 8,
      bd = [],
      tp = [0, 0.3, 0];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283;
      bd.push([Math.cos(a) * 0.5, 0.16 + (Math.sin(a) > 0 ? 0.03 : 0), Math.sin(a) * 0.33]);
    }
    for (let i = 0; i < n; i++) {
      t(tp, bd[(i + 1) % n], bd[i], i % 2 ? 1 : 1.18);
      t([0, 0.08, 0], bd[i], bd[(i + 1) % n], 0.7);
    }
    for (const l of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const z = -0.24 + j * 0.13,
          zz = z * 1.9 - 0.05,
          a = [l * 0.42, 0.17, z],
          b = [l * 0.74, 0.32, zz],
          c = [l * 1.0, 0.0, zz * 1.15];
        t(a, [a[0], a[1] - 0.04, a[2] + 0.07], b, 0.85);
        t(b, [b[0] - l * 0.03, b[1] - 0.07, b[2] + 0.05], c, 0.72);
      }
      const o = [l * 0.4, 0.18, 0.24],
        e = [l * 0.62, 0.24, 0.5];
      t(o, [o[0], 0.11, o[2] + 0.07], e, 0.9);
      t(e, [l * 0.74, 0.32, 0.6], [l * 0.5, 0.2, 0.82], 1.35);
      t(e, [l * 0.5, 0.2, 0.82], [l * 0.46, 0.32, 0.58], 1.2);
      t(e, [l * 0.58, 0.13, 0.6], [l * 0.47, 0.16, 0.8], 1.05);
      t([l * 0.12, 0.24, 0.3], [l * 0.17, 0.24, 0.3], [l * 0.15, 0.4, 0.33], 0.12);
    }
    return geo(P, K);
  })();
  const NS = 34,
    si = muda(
      siri,
      mat(
        'siri',
        `
          {
            float l=abs(position.x);
            float an=step(.55,l)*step(position.z,.36);
            transformed.y+=an*.07*max(0.,sin(uT*21.+position.z*17.+sign(position.x)*1.6));
          }
        `,
        { flatShading: true, roughness: 0.45 },
      ),
      NS,
    ),
    sir = [];
  for (let k = 0; k < NS; k++) {
    const s = k < 3 ? 486.5 + k * 1.5 : 401 + 112 * R(),
      h = ri(0.06, 0.42);
    sir.push({ s, d: beira(s, h) || 40, f: R() * 40, r: ri(1.2, 3.2), e: ri(0.11, 0.19) });
    poe(si, 0, -50, 0, 0, 1, k % 3 ? [0.4, 0.13, 0.06] : [0.16, 0.22, 0.2]);
  }
  const passoSiri = u => {
    const c = Math.floor(u),
      f = u - c,
      h = k => {
        const v = Math.sin(k * 91.7) * 43758.5;
        return v - Math.floor(v);
      };
    return h(c) + (h(c + 1) - h(c)) * Math.min(1, Math.max(0, (f - 0.62) / 0.38));
  };

  // ladrilhos: algas e restos da maré separados em trechos de 35 m, com corte por câmera e por distância
  for (const [q, longe, folhas] of [
    [longa, 135],
    [curta, 135],
    [seca, 1e9, 15],
  ]) {
    const A = q.instanceMatrix.array,
      L = {};
    for (let i = 0; i < q.count; i++) (L[Math.floor(A[i * 16 + 12] / 35) + ',' + Math.floor(A[i * 16 + 14] / 35)] ||= []).push(i);
    cena.remove(q);
    lista.splice(lista.indexOf(q), 1);
    for (const k in L) {
      let g = q.geometry;
      if (folhas) {
        g = new THREE.BufferGeometry();
        for (const n in q.geometry.attributes) g.setAttribute(n, q.geometry.attributes[n]);
      }
      const o = muda(g, q.material, L[k].length, q.castShadow);
      o.count = L[k].length;
      L[k].forEach((i, j) => {
        q.getMatrixAt(i, M);
        o.setMatrixAt(j, M);
        q.getColorAt(i, C);
        o.setColorAt(j, C);
      });
      ladr.push({ o, longe, folhas });
    }
    q.dispose();
  }
  ladr.push({ o: con, longe: 80 });
  for (const q of lista)
    if (q !== px && q !== si) {
      q.frustumCulled = true;
      q.computeBoundingSphere();
      q.boundingSphere.radius += 1;
    }
  {
    const B = new THREE.Box3();
    card.forEach(c => B.expandByPoint(V.set(c.x, c.y, c.z)));
    px.boundingSphere = B.getBoundingSphere(new THREE.Sphere());
    px.boundingSphere.radius += 9;
    B.makeEmpty();
    sir.forEach(c => {
      const p = pista(c.s, c.d).p;
      B.expandByPoint(V.set(p.x, altura(p.x, p.z), p.z));
    });
    si.boundingSphere = B.getBoundingSphere(new THREE.Sphere());
    si.boundingSphere.radius += 9;
    px.frustumCulled = si.frustumCulled = true;
  }
  for (const q of lista) {
    q.instanceMatrix.needsUpdate = true;
    if (q.instanceColor) q.instanceColor.needsUpdate = true;
  }
  const e = new THREE.Object3D();
  let tA = -1;
  let perto = true;
  const cz = Math.cos,
    sz = Math.sin;
  return {
    lista,
    sir,
    card,
    est,
    // chamado depois das chaves do painel, com a câmera do quadro
    corta(cam) {
      const z = 2.14 / cam.projectionMatrix.elements[5];
      for (const { o, longe, folhas } of ladr) {
        const s = o.boundingSphere,
          d = Math.max(0, s.center.distanceTo(cam.position) - s.radius),
          e = d * z;
        if (e > longe) o.visible = false;
        if (folhas) {
          o.geometry.setDrawRange(0, 30 * Math.round(folhas - 7 * Math.min(1, Math.max(0, (e - 35) / 90))));
          o.castShadow = d < 45;
        }
      }
      con.castShadow = false;
      perto = px.boundingSphere.center.distanceTo(cam.position) - px.boundingSphere.radius < 170 * Math.max(1, 1 / z);
      if (!perto) px.visible = si.visible = false;
    },
    anda(t) {
      if (t === tA || !perto) return;
      tA = t;
      card.forEach(c => {
        for (let k = 0; k < NP; k++) {
          const a = t * (0.16 + 0.02 * c.i) * (c.i % 2 ? -1 : 1) + c.i * 2 - k * 0.055,
            r = 3.6 + 1.3 * Math.sin(a * 2.3 + c.i),
            ox = Math.sin(k * 7.3) * 0.75 + 0.25 * Math.sin(t * 0.9 + k),
            oz = Math.cos(k * 4.9) * 0.75 + 0.25 * Math.cos(t * 0.8 + k * 2),
            b = a + (c.i % 2 ? -0.02 : 0.02),
            x = c.x + cz(a) * r + ox,
            z = c.z + sz(a) * r * 0.7 + oz,
            x1 = c.x + cz(b) * r + ox,
            z1 = c.z + sz(b) * r * 0.7 + oz,
            fd = altura(x, z);
          e.position.set(
            x,
            Math.max(fd + 0.22, Math.min(-0.38, c.y * 0.5 + 0.28 * Math.sin(k * 3.1) + 0.1 * Math.sin(t * 0.7 + k))),
            z,
          );
          e.rotation.set(0, Math.atan2(-(z1 - z), x1 - x), 0);
          e.scale.setScalar(0.52 + 0.16 * Math.sin(k * 5.7));
          e.updateMatrix();
          px.setMatrixAt(c.i * NP + k, e.matrix);
        }
      });
      px.instanceMatrix.needsUpdate = true;
      sir.forEach((c, k) => {
        const s = c.s + c.r * (passoSiri(t * 0.42 + c.f) - 0.5) * 2,
          p = pista(s, c.d),
          x = p.p.x,
          z = p.p.z;
        e.position.set(x, altura(x, z) + 0.005, z);
        e.quaternion
          .setFromUnitVectors(CIMA, normal(x, z))
          .multiply(
            Q2.setFromAxisAngle(CIMA, Math.atan2(p.t.x, p.t.z) + 1.57 + 0.3 * Math.sin(k * 3 + Math.floor(t * 0.42 + c.f))),
          );
        e.scale.setScalar(c.e);
        e.updateMatrix();
        si.setMatrixAt(k, e.matrix);
      });
      si.instanceMatrix.needsUpdate = true;
    },
  };
}
