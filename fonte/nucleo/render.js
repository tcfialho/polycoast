import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const $ = s => document.querySelector(s),
  HF = THREE.HalfFloatType;
export const cv = $('#tela'),
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', stencil: false });
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFShadowMap;
R.shadowMap.autoUpdate = false;
R.toneMapping = THREE.NoToneMapping;
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.autoClear = false;
R.info.autoReset = false;
export const cena = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(50, 1, 0.12, 9000),
  ctl = new OrbitControls(cam, cv);
ctl.enableDamping = true;
ctl.dampingFactor = 0.08;
ctl.maxDistance = 260;
ctl.minDistance = 0.4;
export const sol = new THREE.DirectionalLight(0xffffff, 1);
sol.castShadow = true;
sol.shadow.mapSize.set(4096, 4096);
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.035;
sol.shadow.radius = 1.6;
cena.add(sol, sol.target);
export const cinza = new THREE.HemisphereLight(0xffffff, 0x999999, 0);
cena.add(cinza);
