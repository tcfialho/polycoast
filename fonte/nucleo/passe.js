import * as THREE from 'three';
import { U, F, flag } from './uniformes.js';
import { GLSL } from './glsl.js';
import { TEC } from '../tecnicas.js';
import { HF, R } from './render.js';

TEC.forEach(t => flag(t[0]));
// ---------- passes de tela cheia
export const tri = new THREE.Mesh(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)),
  ),
  ct = new THREE.Camera(),
  cenaT = new THREE.Scene();
tri.frustumCulled = false;
cenaT.add(tri);
const flags = () =>
  Object.keys(F)
    .map(k => `uniform float f_${k};`)
    .join('');
export const PASSES = [];
export function passe(frag, uni = {}, op = {}) {
  const u = { ...U, ...uni };
  for (const k in F) u['f_' + k] = F[k];
  const M = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    uniforms: u,
    vertexShader: 'out vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `
      precision highp float;
      precision highp sampler2D;
      ${GLSL}${flags()} in vec2 v;
#define cameraPosition uCam
      float ig0(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      ${op.outs || 'out vec4 o;'} ${frag}
    `,
    ...op.mat,
  });
  PASSES.push(M);
  return M;
}
export const roda = (m, rt, u = {}) => {
  for (const k in u) m.uniforms[k] ? (m.uniforms[k].value = u[k]) : (m.uniforms[k] = { value: u[k] });
  tri.material = m;
  R.setRenderTarget(rt);
  R.render(cenaT, ct);
};
export const alvo = (w, h, o = {}) =>
  new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), {
    type: HF,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    generateMipmaps: false,
    ...o,
  });
export const POS = `
  uniform sampler2D uD0;
  uniform mat4 uInvVP;
  vec3 pos(vec2 uv){ float z=textureLod(uD0,uv,0.).r; vec4 p=uInvVP*vec4(vec3(uv,z)*2.-1.,1.); return p.xyz/p.w; }
`;
