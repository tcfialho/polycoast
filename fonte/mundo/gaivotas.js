import * as THREE from 'three';
import { remendo } from '../nucleo/material.js';
import { F } from '../nucleo/uniformes.js';

export function criarGaivotas(M) {
  const { cena } = M;
  // ---- gaivotas
  const gg = new THREE.BufferGeometry();
  {
    const p = [],
      q = [0, 0, 0.32, -0.07, 0, 0, 0.07, 0, 0, 0, 0, -0.3, 0.07, 0, 0, -0.07, 0, 0],
      as = s =>
        [
          [0.05, 0, 0.12],
          [0.05, 0, -0.1],
          [0.42, 0, 0.13],
          [0.42, 0, 0.13],
          [0.05, 0, -0.1],
          [0.42, 0, -0.05],
          [0.42, 0, 0.13],
          [0.42, 0, -0.05],
          [0.95, 0, -0.04],
        ].flatMap(v => [v[0] * s, v[1], v[2]]);
    p.push(...q, ...as(1), ...as(-1));
    gg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    gg.computeVertexNormals();
  }
  const NGV = 17,
    gv = new THREE.InstancedMesh(
      gg,
      remendo(new THREE.MeshStandardMaterial({ color: 0xf4f4f0, side: THREE.DoubleSide, roughness: 0.8 }), {
        chave: 'gaiv',
        vpos: `
          float i_=float(gl_InstanceID);
          float w_=abs(position.x);
          float bt=sin(uT*(6.+sin(i_)*1.2)+i_*2.1)*smoothstep(-.3,.6,sin(uT*.31+i_));
          transformed.y+=w_*(.18+.55*bt)-smoothstep(.4,.95,w_)*(.22+.2*bt);
        `,
        cor: 'diffuseColor.rgb*=mix(1.,.18,smoothstep(.72,.9,abs(vNw.y)*0.+0.));',
      }),
      NGV,
    );
  gv.frustumCulled = false;
  gv.castShadow = false;
  cena.add(gv);
  const e = new THREE.Object3D(),
    andaGaivotas = t0 => {
      for (let i = 0, t = t0; i < NGV; i++) {
        const g = i < 9 ? 0 : 1,
          a = t * (g ? 0.13 : 0.1) + g * 2.2 + (i % 9) * 0.1 + Math.sin(i * 5.1) * 0.06,
          r = (g ? 30 : 38) + Math.sin(i * 2.7) * 4 + 3 * Math.sin(t * 0.3 + i),
          cx = g ? 172 : 176,
          cz = g ? -10 : -170;
        e.position.set(
          cx + Math.cos(a) * r,
          (g ? 17 : 21) + 2.6 * Math.sin(i * 1.9) + 1.2 * Math.sin(t * 0.5 + i * 2),
          cz + Math.sin(a) * r * 0.55,
        );
        e.rotation.set(0, -a, -0.35, 'YXZ');
        e.scale.setScalar(1.25);
        e.updateMatrix();
        gv.setMatrixAt(i, e.matrix);
      }
      gv.instanceMatrix.needsUpdate = true;
      gv.visible = !!F.gai.value;
    };
  Object.assign(M, { andaGaivotas });
}
