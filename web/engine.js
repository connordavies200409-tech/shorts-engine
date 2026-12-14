import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';

// Art style: 'toy' (default), 'toon' (cel shading + ink outlines), 'clay' (stop-motion plasticine), 'retro' (low-res, dithered),
// 'noir' (black-and-white comic ink with halftone and a red spot colour), 'vhs' (found-footage camcorder)
const STYLE = new URLSearchParams(location.search).get('style') || 'toy';
const TOON = STYLE === 'toon' || STYLE === 'noir';

const W = 720, H = 1280;
const out = document.getElementById('out');
const ctx = out.getContext('2d');

const RW = STYLE === 'retro' ? 180 : W, RH = STYLE === 'retro' ? 320 : H;
const renderer = new THREE.WebGLRenderer({ antialias: STYLE !== 'retro', preserveDrawingBuffer: true });
renderer.setSize(RW, RH, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 600);

const hemi = new THREE.HemisphereLight(0xffffff, 0x9a7a5a, 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2e0, 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 90;
sun.shadow.bias = -0.0005;
sun.shadow.radius = 4;
scene.add(sun); scene.add(sun.target);
const fridgeGlow = new THREE.PointLight(0xcfe8ff, 0, 18, 1.5);
scene.add(fridgeGlow);

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const matCache = {};
// ---- style helpers ----
const toonRamp = (() => { const d = new Uint8Array([125, 125, 135, 255, 190, 190, 195, 255, 240, 240, 240, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const clayBump = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 260; i++) { const x = rnd() * 256, y = rnd() * 256, r = 6 + rnd() * 26, v = 128 + (rnd() - 0.5) * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${v},${v},0.55)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.strokeStyle = 'rgba(60,60,60,0.25)'; g.lineWidth = 1.2;
  for (let i = 0; i < 40; i++) { const x = rnd() * 256, y = rnd() * 256; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x, y, 5 + k * 3, 8 + k * 4, rnd() * 3, 0, 7); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); return t;
})();
function makeMat(color, opts) {
  if (TOON) {
    const o = { color, gradientMap: toonRamp };
    for (const k of ['emissive', 'emissiveIntensity', 'transparent', 'opacity', 'side', 'map']) if (opts[k] !== undefined) o[k] = opts[k];
    const m = new THREE.MeshToonMaterial(o);
    if (opts.transparent) m.userData.outlineParameters = { visible: false };
    return m;
  }
  if (STYLE === 'clay') {
    const { metalness, roughness, ...rest } = opts;
    return new THREE.MeshStandardMaterial({ color, roughness: rest.transparent ? 0.3 : 0.92, metalness: 0, bumpMap: clayBump, bumpScale: 9, ...rest });
  }
  if (STYLE === 'retro') return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, flatShading: true, ...opts });
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...opts });
}
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache[key]) matCache[key] = makeMat(color, opts);
  return matCache[key];
}
function mesh(geo, m, parent, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0]) {
  const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  o.position.set(...pos); o.scale.set(...scale); o.rotation.set(...rot);
  o.castShadow = true; o.receiveShadow = true;
  if (parent) parent.add(o);
  return o;
}
const sph = (r = 1, w = 32, h = 24) => new THREE.SphereGeometry(r, w, h);
const rbox = (x, y, z, r = 0.2) => new RoundedBoxGeometry(x, y, z, 4, Math.min(r, x / 2 - 0.001, y / 2 - 0.001, z / 2 - 0.001));
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20);
const group = (parent, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); if (parent) parent.add(g); return g; };

// place a feature on a sphere surface at (azimuth, elevation) facing outward
function onSphere(parent, r, az, el) {
  const g = new THREE.Group();
  const d = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  g.position.copy(d.clone().multiplyScalar(r));
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
  parent.add(g);
  return g;
}

// ---------- Character ----------
const SKIN_DEFAULT = '#f1c9a0';
const SKIN = SKIN_DEFAULT;
class Character {
  constructor(o) {
    this.o = o;
    const SKIN = o.skin || SKIN_DEFAULT;      // o.skin: e.g. grey-green for the undead
    this.root = group(scene);
    this.body = group(this.root, [0, 5.55, 0]); // pelvis-ish origin: head centre at y=0 of body
    const B = this.body;
    // head
    this.head = group(B, [0, 0, 0]);
    const H_ = this.head;
    mesh(sph(1, 48, 36), SKIN, H_, [0, 0, 0], [1, 1, 0.96]);
    // hair
    if (o.hair) {
      const hairGeo = new THREE.SphereGeometry(1.045, 48, 24, 0, Math.PI * 2, 0, o.hairCover || 1.15);
      const hr = mesh(hairGeo, o.hair, H_, [0, 0.02, 0], [1, 1, 0.98], [-0.55, 0, 0]);
      if (o.bun) mesh(sph(0.42), o.hair, H_, [0, 1.05, -0.35]);
    }
    // ears
    mesh(sph(0.22), SKIN, H_, [1.0, -0.05, 0], [0.6, 1, 0.8]);
    mesh(sph(0.22), SKIN, H_, [-1.0, -0.05, 0], [0.6, 1, 0.8]);
    // nose
    mesh(sph(0.22), o.nose || '#efb991', H_, [0, -0.12, 0.98]);
    // eyes
    this.eyes = [];
    for (const s of [-1, 1]) {
      const g = onSphere(H_, 0.86, s * 0.36, 0.14);
      const eye = {};
      eye.g = g;
      if (o.drunk) mesh(sph(0.27), '#f08f95', g, [0, 0, 0.02], [1, 1, 0.42]);
      mesh(sph(0.22), o.drunk ? '#fff1f0' : '#ffffff', g, [0, 0, 0.06], [1, 1, 0.55], [0, 0, 0]).castShadow = false;
      const iris = group(g, [0, 0, 0]);
      eye.iris = iris;
      const irisR = o.bigPupils ? 0.15 : 0.12;
      mesh(new THREE.CircleGeometry(irisR, 32), o.irisColor || '#5a3418', iris, [0, 0, 0.183]);
      mesh(new THREE.CircleGeometry(irisR * 0.55, 32), '#140c08', iris, [0, 0, 0.185]);
      mesh(new THREE.CircleGeometry(0.035, 16), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), iris, [0.045, 0.05, 0.187]);
      // lid (upper hemisphere cap)
      const lidPivot = group(g, [0, 0, 0.06]);
      const lidGeo = new THREE.SphereGeometry(0.235, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      const lid = mesh(lidGeo, o.drunk ? '#f2c2a2' : SKIN, lidPivot, [0, 0, 0], [1, 1, 0.62]);
      lid.castShadow = false;
      eye.lid = lidPivot;
      // lower lid (bags) for drunk
      if (o.drunk) {
        const lowGeo = new THREE.SphereGeometry(0.24, 32, 16, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28);
        mesh(lowGeo, '#eaa39b', g, [0, 0, 0.06], [1, 1, 0.6]).castShadow = false;
      }
      // brow
      const brow = group(H_, [0, 0, 0]);
      const bp = onSphere(brow, 0.97, s * 0.36, 0.44);
      mesh(cap(0.06, 0.32), '#3a2516', bp, [0, 0, 0.02], [1, 1, 0.7], [0, 0, Math.PI / 2]);
      bp.userData.y0 = bp.position.y;
      eye.brow = bp; eye.side = s;
      this.eyes.push(eye);
    }
    // blush
    if (o.drunk) {
      for (const s of [-1, 1]) {
        const g = onSphere(H_, 0.95, s * 0.62, -0.18);
        mesh(sph(0.2), mat('#ff7b86', { transparent: true, opacity: 0.55 }), g, [0, 0, 0.01], [1.1, 0.7, 0.15]).castShadow = false;
      }
    }
    // mouth
    const mg = onSphere(H_, 0.95, 0, -0.45);
    this.mouthG = mg;
    this.mouthO = mesh(sph(0.16), '#7a1f22', mg, [0, 0, 0.0], [1, 0.4, 0.35]);
    this.smile = mesh(new THREE.TorusGeometry(0.17, 0.04, 10, 24, Math.PI), '#7a1f22', mg, [0, 0.05, 0.02], [1, 0.8, 1], [0, 0, Math.PI]);
    this.smile.visible = false;
    // tears
    this.tears = [];
    for (let i = 0; i < 6; i++) {
      const t = mesh(sph(0.09), mat('#5ab0ff', { roughness: 0.15, emissive: '#2a6ad0', emissiveIntensity: 0.25 }), H_, [0, 0, 0], [0.8, 1.15, 0.8]);
      t.visible = false; this.tears.push(t);
    }
    // neck & torso
    mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.6, 20), SKIN, B, [0, -1.05, 0]);
    this.torso = group(B, [0, -1.3, 0]);
    mesh(rbox(2.05, 2.15, 1.25, 0.42), o.sweater, this.torso, [0, -1.0, 0]);
    mesh(new THREE.TorusGeometry(0.33, 0.07, 10, 24), o.sweater, this.torso, [0, 0.05, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    if (o.hem) mesh(rbox(2.1, 0.3, 1.3, 0.14), o.hem, this.torso, [0, -1.95, 0]);
    // arms
    this.arms = [];
    for (const s of [-1, 1]) {
      const sh = group(this.torso, [s * 1.12, -0.3, 0]);
      mesh(sph(0.42), o.sweater, sh, [0, 0, 0]);
      mesh(cap(0.3, 1.25), o.sweater, sh, [0, -0.85, 0]);
      mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 20), o.sweater, sh, [0, -1.55, 0]);
      const hand = mesh(sph(0.25), SKIN, sh, [0, -1.82, 0], [0.9, 1.1, 0.8]);
      this.arms.push({ sh, s, hand });
    }
    // legs
    this.legs = [];
    for (const s of [-1, 1]) {
      const hip = group(B, [s * 0.5, -3.3, 0]);
      const leg = {};
      leg.hip = hip; leg.s = s;
      leg.pant = mesh(rbox(0.82, 1.85, 0.85, 0.3), o.pants, hip, [0, -0.85, 0]);
      leg.shoe = mesh(rbox(0.9, 0.48, 1.25, 0.22), o.shoes || '#f4f4f2', hip, [0, -1.95, 0.18]);
      // boxers variant parts
      leg.shin = mesh(cap(0.3, 1.2), SKIN, hip, [0, -1.05, 0]); leg.shin.visible = false;
      leg.short = mesh(rbox(0.95, 0.7, 0.95, 0.25), '#f7f3ee', hip, [0, -0.25, 0]); leg.short.visible = false;
      leg.foot = mesh(rbox(0.6, 0.3, 0.95, 0.14), s > 0 ? '#ffffff' : SKIN, hip, [0, -1.95, 0.14]); leg.foot.visible = false;
      leg.sock = mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.5, 18), '#ffffff', hip, [0, -1.6, 0]); leg.sock.visible = false;
      this.legs.push(leg);
    }
    // boxer hearts (little red dots)
    this.boxerDots = [];
    for (let i = 0; i < 8; i++) {
      const leg = this.legs[i % 2];
      const d = mesh(sph(0.07), '#3b6fd8', leg.hip, [(hash(i) - 0.5) * 0.7, -0.05 - hash(i + 9) * 0.5, 0.48], [1, 1, 0.3]);
      d.visible = false; this.boxerDots.push(d);
    }
    this.reset();
  }
  setBoxers(on) {
    for (const l of this.legs) {
      l.pant.visible = !on; l.shoe.visible = !on;
      l.shin.visible = on; l.short.visible = on; l.foot.visible = on; l.sock.visible = on && l.s > 0;
    }
    for (const d of this.boxerDots) d.visible = on;
  }
  reset() {
    this.root.position.set(0, 0, 0); this.root.rotation.set(0, 0, 0); this.root.scale.setScalar(1);
    this.body.position.set(0, 5.55, 0); this.body.rotation.set(0, 0, 0);
    this.head.rotation.set(0, 0, 0); this.head.position.set(0, 0, 0);
    this.torso.rotation.set(0, 0, 0);
    for (const a of this.arms) a.sh.rotation.set(0, 0, 0.08 * a.s);
    for (const l of this.legs) l.hip.rotation.set(0, 0, 0);
    this.face({});
    for (const t of this.tears) t.visible = false;
    this.setBoxers(false);
    this.root.visible = true;
  }
  // lid: 0 open .. 1 closed ; brow: -1 angry .. 1 worried ; mouth: 0..1 open ; smile bool ; look [x,y]
  face({ lid = this.o.drunk ? 0.55 : 0.2, brow = 0, browY = 0, mouth = 0.15, smile = false, look = [0, 0], frown = false }) {
    for (const e of this.eyes) {
      e.lid.rotation.x = (lid - 0.5) * Math.PI * 0.95;
      e.brow.rotation.z = -e.side * brow * 0.35;
      e.brow.position.y = e.brow.userData.y0 + browY * 0.08;
      e.iris.position.set(look[0] * 0.05, look[1] * 0.05, 0);
    }
    this.smile.visible = smile || frown;
    this.smile.rotation.z = frown ? 0 : Math.PI;
    this.smile.position.y = frown ? -0.12 : 0.05;
    this.mouthO.visible = !(smile || frown);
    this.mouthO.scale.set(1 - mouth * 0.15, 0.25 + mouth * 0.95, 0.35);
  }
  arm(i, fwd, out, twist = 0) { // i: 0 = character's right (-x), 1 = left (+x)
    const a = this.arms[i];
    a.sh.rotation.set(-fwd, twist, a.s * out);
  }
  walk(t, speed = 1, amp = 0.55) {
    const p = t * Math.PI * 2 * speed;
    this.legs[0].hip.rotation.x = Math.sin(p) * amp;
    this.legs[1].hip.rotation.x = -Math.sin(p) * amp;
    this.arm(0, -Math.sin(p) * amp * 0.9, 0.12);
    this.arm(1, Math.sin(p) * amp * 0.9, 0.12);
    this.body.position.y = 5.55 + Math.abs(Math.cos(p)) * 0.18;
  }
  talk(t, rate = 9, amt = 0.8) {
    const m = 0.2 + amt * Math.abs(Math.sin(t * rate)) * (0.6 + 0.4 * Math.sin(t * 3.1));
    this.mouthO.scale.y = 0.25 + m * 0.95;
  }
  cry(t, on = true) {
    this.tears.forEach((tr, i) => {
      tr.visible = on;
      const side = i % 2 ? 1 : -1;
      const ph = ((t * 1.3 + i * 0.33) % 1);
      const x = side * (0.36 + ph * 0.12), y = 0.0 - ph * 0.9, z = 0.92 - ph * 0.12;
      tr.position.set(x, y, z);
      tr.scale.setScalar(0.7 + 0.5 * Math.sin(ph * Math.PI));
    });
  }
}

// ---------- Sets ----------
const sets = {};
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// Kitchen at origin
{
  const K = group(scene); sets.kitchen = K;
  const floorTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#b8794b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#b07246' : '#bd8051'; g.fillRect(0, i * 64, w, 64); g.fillStyle = '#93603c'; g.fillRect(0, i * 64, w, 3); g.fillRect(((i * 197) % 512), i * 64, 3, 64); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 4);
  const floor = mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7 }), K, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]);
  floor.castShadow = false;
  mesh(new THREE.PlaneGeometry(60, 30), '#f3e4c6', K, [0, 15, -6.2]).castShadow = false;
  mesh(new THREE.PlaneGeometry(40, 30), '#efdcb9', K, [-16, 15, 10], [1, 1, 1], [0, Math.PI / 2, 0]).castShadow = false;
  // counters
  for (let i = 0; i < 4; i++) {
    const x = -11 + i * 3.1;
    mesh(rbox(3.0, 3.2, 2.5, 0.18), '#a9663a', K, [x, 1.6, -4.8]);
    mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 10), '#5e3a20', K, [x + 0.9, 2.6, -3.5], [1, 1, 1], [0, 0, Math.PI / 2]);
    mesh(rbox(3.0, 2.6, 1.6, 0.18), '#a9663a', K, [x, 9.2, -5.3]);
  }
  mesh(rbox(12.6, 0.35, 2.8, 0.12), '#f6f4ef', K, [-6.35, 3.35, -4.75]);
  // kettle
  mesh(rbox(1.0, 1.3, 1.0, 0.4), '#d8463c', K, [-9, 4.2, -4.8]);
  // window with night sky
  const winTex = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0f1736'); gr.addColorStop(1, '#2a3770');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff6c9'; g.beginPath(); g.arc(180, 70, 26, 0, 7); g.fill();
    g.fillStyle = '#2a3770'; g.beginPath(); g.arc(166, 62, 24, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 25; i++) g.fillRect(hash(i) * w, hash(i + 40) * h * 0.7, 2.5, 2.5);
  });
  mesh(rbox(4.6, 3.6, 0.3, 0.12), '#ffffff', K, [-4.5, 6.4, -6.1]);
  mesh(new THREE.PlaneGeometry(4.0, 3.0), new THREE.MeshBasicMaterial({ map: winTex }), K, [-4.5, 6.4, -5.94]);
  mesh(rbox(0.12, 3.0, 0.1, 0.04), '#ffffff', K, [-4.5, 6.4, -5.9]);
}

// Fridge (part of kitchen)
const fridge = {};
{
  const F = group(sets.kitchen, [5.0, 0, -4.4]); fridge.g = F;
  const w = 3.8, h = 8.2, d = 3.0;
  mesh(rbox(w, h, d, 0.35), '#e4e9ec', F, [0, h / 2, 0]);
  // inside glow plane
  fridge.inside = mesh(new THREE.PlaneGeometry(w - 0.5, h - 2.9), new THREE.MeshBasicMaterial({ color: '#dff1ff' }), F, [0, (h - 2.9) / 2 + 0.25, d / 2 + 0.01]);
  fridge.inside.castShadow = false;
  // shelves inside
  fridge.shelves = group(F);
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(w - 0.5, 0.08, 0.6), new THREE.MeshBasicMaterial({ color: '#b9d8ee' }), fridge.shelves, [0, 1.6 + i * 1.6, d / 2 + 0.1]);
  // top door (freezer)
  mesh(rbox(w - 0.1, 2.35, 0.35, 0.16), '#f2f5f7', F, [0, h - 1.3, d / 2 + 0.15]);
  mesh(cap(0.09, 0.9), '#8a959c', F, [-w / 2 + 0.5, h - 1.6, d / 2 + 0.45]);
  // main door with hinge on +x side
  const hinge = group(F, [w / 2 - 0.05, 0, d / 2 + 0.15]); fridge.hinge = hinge;
  const door = group(hinge, [-(w - 0.1) / 2, 0, 0]);
  mesh(rbox(w - 0.1, h - 2.7, 0.35, 0.16), '#f2f5f7', door, [0, (h - 2.7) / 2 + 0.08, 0]);
  mesh(cap(0.09, 1.6), '#8a959c', door, [-(w - 0.1) / 2 + 0.45, 4.3, 0.32]);
  // magnets
  mesh(rbox(0.5, 0.6, 0.08, 0.05), '#f2c230', door, [0.9, 1.4, 0.2]);
  mesh(sph(0.18), '#e04848', door, [-0.4, 1.0, 0.2], [1, 1, 0.4]);
  // face on door
  fridge.face = group(door, [0, 3.3, 0.2]);
  fridge.eyes = [];
  for (const s of [-1, 1]) {
    const eg = group(fridge.face, [s * 0.78, 0, 0]);
    mesh(sph(0.62), '#ffffff', eg, [0, 0, 0], [1, 1, 0.45]);
    const pup = mesh(sph(0.26), '#111111', eg, [0, -0.05, 0.25], [1, 1, 0.4]);
    mesh(sph(0.07), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), pup, [0.1, 0.12, 0.9], [1, 1, 1]);
    const lidP = group(eg, [0, 0, 0]);
    mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#e4e9ec', lidP, [0, 0, 0], [1, 1, 0.5]);
    const brow = mesh(cap(0.1, 0.8), '#3b3b40', eg, [0, 0.9, 0.2], [1, 1, 0.6], [0, 0, Math.PI / 2]);
    fridge.eyes.push({ eg, pup, lidP, brow, s });
  }
  fridge.setFace = (vis, { lid = 0.15, brow = 0, look = [0, 0], scale = 1 } = {}) => {
    fridge.face.visible = vis;
    fridge.face.scale.setScalar(Math.max(0.001, scale));
    for (const e of fridge.eyes) {
      e.lidP.rotation.x = (lid - 0.5) * Math.PI * 0.95;
      e.brow.rotation.z = Math.PI / 2 + e.s * brow * 0.35;
      e.brow.position.y = 0.9 - Math.max(0, -brow) * 0.15;
      e.pup.position.x = look[0] * 0.2; e.pup.position.y = -0.05 + look[1] * 0.2;
    }
  };
  fridge.open = (a) => { fridge.hinge.rotation.y = a * 1.9; fridge.inside.visible = a > 0.01; fridge.shelves.visible = a > 0.01; };
  // frost bits for inside
  fridge.frost = group(F, [0, 0, d / 2 + 0.3]);
  for (let i = 0; i < 14; i++) mesh(sph(0.12 + hash(i) * 0.15), mat('#ffffff', { emissive: '#cfe8ff', emissiveIntensity: 0.4 }), fridge.frost, [(hash(i + 3) - 0.5) * 3, 0.6 + hash(i + 7) * 4.5, 0]);
  fridge.frost.visible = false;
}

// Hallway with front door at x=60
{
  const Hh = group(scene, [60, 0, 0]); sets.hall = Hh;
  const f = mesh(new THREE.PlaneGeometry(40, 40), '#8a5a3a', Hh, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); f.castShadow = false;
  mesh(new THREE.PlaneGeometry(40, 30), '#e9d4b0', Hh, [0, 15, -3]).castShadow = false;
  mesh(rbox(4.6, 8.6, 0.4, 0.12), '#ffffff', Hh, [0, 4.3, -2.9]);
  const door = group(Hh, [0, 0, -2.6]); sets.hallDoor = door;
  mesh(rbox(3.8, 8.0, 0.35, 0.12), '#7a3f24', door, [0, 4.0, 0]);
  for (const y of [2.2, 5.8]) mesh(rbox(2.8, 2.6, 0.15, 0.1), '#8c4b2c', door, [0, y, 0.2]);
  mesh(sph(0.22), mat('#f2c230', { metalness: 0.6, roughness: 0.3 }), door, [1.4, 4.0, 0.3]);
  mesh(rbox(1.0, 0.3, 0.12, 0.05), mat('#f2c230', { metalness: 0.6, roughness: 0.3 }), door, [0, 6.6, 0.3]);
  mesh(rbox(3.6, 0.12, 2.0, 0.05), '#5a6e3a', Hh, [0, 0.06, -1.2]);
  // doorbell
  mesh(rbox(0.4, 0.6, 0.15, 0.08), '#dddddd', Hh, [2.8, 4.2, -2.9]);
  mesh(sph(0.1), '#e04848', Hh, [2.8, 4.2, -2.8]);
  // coat hook + coat
  mesh(cap(0.6, 2.0), '#3a5a8a', Hh, [-4.2, 5.0, -2.5]);
}

// Antarctica at x=300
{
  const A = group(scene, [300, 0, 0]); sets.ice = A;
  const g = mesh(new THREE.CircleGeometry(220, 64), mat('#f4f9ff', { roughness: 0.9 }), A, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); g.castShadow = false;
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 34 + (hash(i) - 0.5) * 12, z = -130 - hash(i + 2) * 40, h = 14 + hash(i + 5) * 18;
    mesh(new THREE.ConeGeometry(h * 0.7, h, 7), mat('#e3eefb', { flatShading: true, roughness: 0.8 }), A, [x, h / 2 - 1, z]);
    mesh(new THREE.ConeGeometry(h * 0.25, h * 0.36, 7), '#ffffff', A, [x, h - h * 0.18 - 1, z + 0.5]);
  }
  for (let i = 0; i < 26; i++) {
    const x = (hash(i + 11) - 0.5) * 70, z = -6 - hash(i + 21) * 45;
    mesh(sph(1.5 + hash(i) * 2.5, 20, 12), mat('#ffffff', { roughness: 0.9 }), A, [x, -0.6, z], [1.6, 0.6, 1.2]);
  }
  for (let i = 0; i < 7; i++) {
    const x = (hash(i + 51) - 0.5) * 40, z = -8 - hash(i + 61) * 25;
    mesh(rbox(2.2, 2.0 + hash(i) * 2, 2.2, 0.3), mat('#a9d6f5', { roughness: 0.15, transparent: true, opacity: 0.85 }), A, [x, 1.2, z], [1, 1, 1], [0, hash(i) * 2, 0]);
  }
  // an igloo
  mesh(new THREE.SphereGeometry(4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', A, [-14, 0, -18]);
  mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.4, 20, 1, false, 0, Math.PI), '#ffffff', A, [-14, 0.0, -14.2], [1, 1, 1], [Math.PI / 2, 0, 0]);
}
const skyTex = canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f9fe0'); gr.addColorStop(0.6, '#bfe0fb'); gr.addColorStop(1, '#eef7ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// ---------- Characters & props ----------
const hero = new Character({ sweater: '#25252b', pants: '#2d4479', hair: '#5b3a22', drunk: true, hairCover: 1.32 });
const mate = new Character({ sweater: '#e45a92', pants: '#7c7f8a', hair: '#7d4b2a', bun: true, hairCover: 1.2, shoes: '#e7e0e0' });

// penguin (original design)
const peng = {};
{
  const P = group(scene); peng.root = P;
  const b = group(P, [0, 0, 0]); peng.body = b;
  mesh(sph(1.1), '#23262e', b, [0, 1.9, 0], [1, 1.45, 0.95]);
  mesh(sph(0.95), '#fbfbf7', b, [0, 1.75, 0.3], [0.85, 1.25, 0.75]);
  const head = group(b, [0, 3.55, 0]); peng.head = head;
  mesh(sph(0.85), '#23262e', head, [0, 0, 0]);
  mesh(sph(0.68), '#fbfbf7', head, [0, -0.1, 0.32], [1, 0.85, 0.7]);
  for (const s of [-1, 1]) {
    mesh(sph(0.2), '#ffffff', head, [s * 0.3, 0.12, 0.72], [1, 1.1, 0.5]);
    mesh(sph(0.11), '#111111', head, [s * 0.3, 0.1, 0.8], [1, 1, 0.5]);
    mesh(sph(0.03), '#ffffff', head, [s * 0.3 + 0.04, 0.15, 0.85]);
    mesh(sph(0.12), mat('#ff8c9a', { transparent: true, opacity: 0.7 }), head, [s * 0.5, -0.15, 0.62], [1, 0.6, 0.3]);
  }
  mesh(new THREE.ConeGeometry(0.2, 0.55, 16), '#ff9a1e', head, [0, -0.08, 0.95], [1, 1, 0.8], [Math.PI / 2, 0, 0]);
  peng.flip = [];
  for (const s of [-1, 1]) {
    const f = group(b, [s * 1.02, 2.6, 0]);
    mesh(sph(0.4), '#23262e', f, [s * 0.1, -0.75, 0], [0.45, 1.6, 0.8]);
    peng.flip.push({ f, s });
  }
  peng.feet = [];
  for (const s of [-1, 1]) peng.feet.push(mesh(sph(0.35), '#ff9a1e', P, [s * 0.45, 0.12, 0.35], [1, 0.35, 1.5]));
  // fish held in right flipper
  peng.fishHolder = group(peng.flip[1].f, [0.2, -1.5, 0.3]);
}
function makeFish(parent) {
  const g = group(parent);
  const m = mat('#9fd3f0', { roughness: 0.25 });
  mesh(sph(0.5), m, g, [0, 0, 0], [1.3, 0.55, 0.4]);
  mesh(new THREE.ConeGeometry(0.4, 0.6, 3), m, g, [-0.85, 0, 0], [1, 1, 0.3], [0, 0, Math.PI / 2]);
  mesh(sph(0.08), '#1a1a1a', g, [0.4, 0.08, 0.17]);
  for (let i = 0; i < 6; i++) mesh(sph(0.07), '#ffffff', g, [(hash(i) - 0.5) * 1.0, (hash(i + 3) - 0.5) * 0.4, 0.18], [1, 1, 0.5]);
  return g;
}
const pengFish = makeFish(peng.fishHolder); pengFish.rotation.z = Math.PI / 2; pengFish.scale.setScalar(1.2);
const heroFish = makeFish(hero.arms[1].sh); heroFish.position.set(0, -2.1, 0.3); heroFish.rotation.set(0, Math.PI / 2, Math.PI / 2);
heroFish.scale.setScalar(1.1);

// phone in hero's left hand
const phone = {};
{
  phone.g = group(scene);
  mesh(rbox(1.05, 2.0, 0.14, 0.14), '#16161a', phone.g, [0, 0, 0]);
  phone.screenMat = new THREE.MeshBasicMaterial({});
  mesh(new THREE.PlaneGeometry(0.93, 1.86), phone.screenMat, phone.g, [0, 0, 0.075]).castShadow = false;
  const drawKebab = (g, x, y, s) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#e8c27a'; g.beginPath(); g.moveTo(-60, -40); g.lineTo(60, -40); g.lineTo(0, 90); g.closePath(); g.fill();
    g.fillStyle = '#7a3e1c'; g.beginPath(); g.ellipse(0, -40, 58, 22, 0, 0, 7); g.fill();
    g.fillStyle = '#5cb848'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-40 + i * 20, -52, 12, 0, 7); g.fill(); }
    g.fillStyle = '#e24a3a'; g.beginPath(); g.arc(-15, -58, 9, 0, 7); g.arc(22, -56, 9, 0, 7); g.fill();
    g.restore();
  };
  phone.drawOrder = (g, w, h) => {
    g.fillStyle = '#fff7ec'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e0342f'; g.fillRect(0, 0, w, 110);
    g.fillStyle = '#fff'; g.font = '900 40px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('KEBAB KING', w / 2, 72);
    drawKebab(g, w / 2, 260, 1.4);
    g.fillStyle = '#e0342f'; g.beginPath(); g.roundRect(30, 450, w - 60, 90, 45); g.fill();
    g.fillStyle = '#fff'; g.font = '900 34px Mont, sans-serif'; g.fillText('ORDER NOW', w / 2, 508);
  };
  phone.texOrder = canvasTex(300, 600, phone.drawOrder);
  phone.drawEta = (g, w, h) => {
    g.fillStyle = '#1b1f2c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd23f'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('YOUR ORDER', w / 2, 70);
    g.fillStyle = '#fff'; g.font = '900 130px Mont, sans-serif'; g.fillText('45', w / 2, 200);
    g.font = '900 40px Mont, sans-serif'; g.fillText('MINUTES', w / 2, 260);
    g.strokeStyle = '#3a4258'; g.lineWidth = 14; g.beginPath(); g.moveTo(40, 470); g.lineTo(w - 40, 470); g.stroke();
    g.strokeStyle = '#ffd23f'; g.beginPath(); g.moveTo(40, 470); g.lineTo(80, 470); g.stroke();
  };
  phone.texEta = canvasTex(300, 600, phone.drawEta);
  phone.set = (which) => { phone.screenMat.map = which === 'eta' ? phone.texEta : phone.texOrder; phone.screenMat.needsUpdate = true; };
  phone.set('order');
}

// delivery bag
const bag = group(sets.hall, [0.8, 0, -0.9]);
mesh(rbox(1.3, 1.6, 0.9, 0.12), '#c99a62', bag, [0, 0.8, 0]);
mesh(rbox(1.32, 0.35, 0.92, 0.05), '#e0342f', bag, [0, 1.0, 0]);


// ---------- generic cartoon face for objects ----------
function makeFace(parent, { pos = [0, 0, 0], eyeR = 0.3, gap = 0.42, lidColor = '#dddddd', mouth = true, browColor = '#2a2a2e' } = {}) {
  const g = group(parent, pos);
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = group(g, [s * gap, 0, 0]);
    mesh(sph(eyeR), '#ffffff', eg, [0, 0, 0], [1, 1, 0.45]);
    const pup = mesh(sph(eyeR * 0.45), '#111111', eg, [0, -eyeR * 0.08, eyeR * 0.36], [1, 1, 0.4]);
    mesh(sph(eyeR * 0.12), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), pup, [0.4, 0.45, 0.9]);
    const lidP = group(eg);
    mesh(new THREE.SphereGeometry(eyeR * 1.06, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidColor, lidP, [0, 0, 0], [1, 1, 0.5]);
    const brow = mesh(cap(eyeR * 0.15, eyeR * 1.2), browColor, eg, [0, eyeR * 1.45, eyeR * 0.2], [1, 1, 0.6], [0, 0, Math.PI / 2]);
    eyes.push({ eg, pup, lidP, brow, s });
  }
  let m = null, smileM = null;
  if (mouth) {
    m = mesh(sph(eyeR * 0.5), '#6e1a1e', g, [0, -eyeR * 1.6, eyeR * 0.1], [1.2, 0.5, 0.4]);
    smileM = mesh(new THREE.TorusGeometry(eyeR * 0.6, eyeR * 0.12, 8, 20, Math.PI), '#6e1a1e', g, [0, -eyeR * 1.4, eyeR * 0.1], [1, 0.8, 1], [0, 0, Math.PI]);
    smileM.visible = false;
  }
  const set = ({ lid = 0.1, brow = 0, look = [0, 0], open = 0.2, smile = false, frown = false, scale = 1 } = {}) => {
    g.scale.setScalar(Math.max(0.001, scale));
    for (const e of eyes) {
      e.lidP.rotation.x = (lid - 0.5) * Math.PI * 0.95;
      e.brow.rotation.z = Math.PI / 2 - e.s * brow * 0.4;
      e.brow.position.y = eyeR * 1.45 - Math.max(0, -brow) * eyeR * 0.2;
      e.pup.position.x = look[0] * eyeR * 0.3; e.pup.position.y = -eyeR * 0.08 + look[1] * eyeR * 0.3;
    }
    if (m) {
      m.visible = !(smile || frown); m.scale.y = 0.2 + open * 0.9;
      smileM.visible = smile || frown; smileM.rotation.z = frown ? 0 : Math.PI;
    }
  };
  set({});
  return { g, set };
}
// phone face + legs (hidden by default)
phone.face = makeFace(phone.g, { pos: [0, 0.35, 0.09], eyeR: 0.17, gap: 0.22, lidColor: '#16161a', browColor: '#ffffff' });
phone.legs = [];
for (const s of [-1, 1]) {
  const hip = group(phone.g, [s * 0.25, -1.0, 0]);
  mesh(cap(0.07, 0.7), '#16161a', hip, [0, -0.42, 0]);
  mesh(rbox(0.3, 0.14, 0.42, 0.06), '#f4f4f2', hip, [0, -0.85, 0.08]);
  phone.legs.push(hip);
}
phone.arms = [];
for (const s of [-1, 1]) {
  const sh = group(phone.g, [s * 0.55, 0.0, 0]);
  mesh(cap(0.06, 0.55), '#16161a', sh, [0, -0.32, 0]);
  mesh(sph(0.1), '#f4f4f2', sh, [0, -0.66, 0]);
  phone.arms.push(sh);
}
phone.extraTex = {};
phone.reset = () => {
  phone.face.g.visible = false; phone.legs.forEach(l => { l.visible = false; l.rotation.set(0, 0, 0); });
  phone.arms.forEach(a => { a.visible = false; a.rotation.set(0, 0, 0); });
  phone.g.scale.setScalar(1); phone.g.rotation.set(0, 0, 0);
};
phone.alive = (on) => { phone.face.g.visible = on; phone.legs.forEach(l => l.visible = on); phone.arms.forEach(a => a.visible = on); };
phone.setTex = (tex) => { phone.screenMat.map = tex; phone.screenMat.needsUpdate = true; };

// ---------- shot system ----------
const allChars = [hero, mate];
const extras = {};   // name -> { obj, reset }
function addExtra(name, obj, reset = () => {}) { extras[name] = { obj, reset }; obj.visible = false; }
const setInfo = {
  kitchen: { center: [0, 0, 0], bg: '#f3e4c6' },
  hall: { center: [60, 0, 0], bg: '#e9d4b0' },
  ice: { center: [300, 0, 0], sky: true },
};
function stage({ set = 'kitchen', chars = [], showPeng = false, showPhone = false, showBag = false, show = [], dark = 0 }) {
  for (const k in sets) if (k !== 'hallDoor') sets[k].visible = (k === set);
  for (const c of allChars) { c.reset(); c.root.visible = chars.includes(c); }
  peng.root.visible = showPeng || show.includes('peng'); peng.root.position.set(0, 0, 0); peng.root.rotation.set(0, 0, 0); peng.body.rotation.set(0, 0, 0);
  peng.flip.forEach(f => f.f.rotation.set(0, 0, 0)); peng.head.rotation.set(0, 0, 0); pengFish.visible = false;
  heroFish.visible = false;
  phone.g.visible = showPhone || show.includes('phone');
  phone.reset();
  bag.visible = showBag || show.includes('bag');
  for (const k in extras) { extras[k].obj.visible = show.includes(k); extras[k].reset(); }
  fridge.setFace(false); fridge.open(0); fridge.frost.visible = false; fridgeGlow.intensity = 0; fridge.g.rotation.set(0, 0, 0);
  sets.hallDoor.position.x = 0;
  scene.fog = null;
  const info = setInfo[set] || setInfo.kitchen;
  if (info.sky) {
    scene.background = info.skyTex || skyTex; scene.fog = new THREE.Fog(info.fog || '#e6f3ff', 70, 240);
    hemi.color.set('#ffffff'); hemi.groundColor.set(info.ground || '#b8cfe6'); hemi.intensity = 1.2; sun.intensity = 2.6; sun.color.set('#ffffff');
  } else {
    scene.background = new THREE.Color(info.bg || '#f3e4c6');
    hemi.color.set('#fff3e0'); hemi.groundColor.set('#9a7a5a'); hemi.intensity = 1.05; sun.intensity = 2.3; sun.color.set('#fff0dc');
  }
  if (info.night) { hemi.color.set('#9fb4ff'); hemi.groundColor.set('#3a3550'); hemi.intensity = 0.75; sun.color.set('#cdd8ff'); sun.intensity = 1.2; }
  if (dark) { hemi.intensity *= (1 - dark * 0.8); sun.intensity *= (1 - dark * 0.85); scene.environmentIntensity = 0.55 * (1 - dark * 0.8); renderer.toneMappingExposure = 1 - dark * 0.45; }
  else { scene.environmentIntensity = 0.55; renderer.toneMappingExposure = 1.0; }
  setLight(info.center);
}
function setLight(c) {
  sun.position.set(c[0] + 9, 22, c[2] + 16);
  sun.target.position.set(c[0], 0, c[2] - 2);
}
function cam(pos, look, fov = 40) {
  camera.position.set(...pos); camera.fov = fov; camera.updateProjectionMatrix();
  camera.lookAt(new THREE.Vector3(...look));
}
const V = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
function sway(c, t, amt = 1) {
  c.body.rotation.z = Math.sin(t * 2.1) * 0.06 * amt;
  c.body.rotation.x = Math.sin(t * 1.3 + 1) * 0.03 * amt;
  c.head.rotation.z = Math.sin(t * 2.1 + 0.6) * 0.1 * amt;
  c.head.rotation.x = Math.sin(t * 1.7) * 0.05 * amt;
}
function heroHead() { const v = new THREE.Vector3(); hero.head.getWorldPosition(v); return v; }

// overlay item constructors
const card = (title, value, sub, at = 0.1) => ({ type: 'card', title, value, sub, at });
const sfx = (text, x, y, color, at = 0, size = 92, rot = -0.08) => ({ type: 'sfx', text, x, y, color, at, size, rot });
const bubble = (text, x, y, at = 0, tail = 'down') => ({ type: 'bubble', text, x, y, at, tail });

// ---------- 2D overlay drawing ----------
const FONT = (s, w = 900) => `${w} ${s}px Mont, sans-serif`;
function outlinedText(text, x, y, size, fill, { stroke = '#0b0b0b', sw = null, rot = 0, scale = 1, shadow = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  const lw = sw ?? size * 0.2;
  if (shadow) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = lw; ctx.strokeText(text, 0, size * 0.08); }
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = fill; ctx.fillText(text, 0, 0);
  ctx.restore();
}
function fitSize(text, size, maxW) {
  ctx.font = FONT(size); const w = ctx.measureText(text).width;
  return w > maxW ? size * maxW / w : size;
}
function drawCard(o, age) {
  const s = backOut(clamp(age / 0.28));
  if (s <= 0) return;
  const cx = W / 2, cy = 150, w = 330, h = 168;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 4, -h / 2 + 8, w, h, 20); ctx.fill();
  const th = window.THEME || {};
  ctx.fillStyle = th.cardBg || '#1d2233'; ctx.strokeStyle = th.accent || '#f2c230'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 20); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = th.accent || '#f2c230'; ctx.font = FONT(24, 800); ctx.fillText(o.title, 0, -50);
  ctx.fillStyle = '#ffffff'; ctx.font = FONT(fitSize(o.value, 70, w - 40)); ctx.fillText(o.value, 0, 2);
  ctx.fillStyle = '#ffffff'; ctx.font = FONT(fitSize(o.sub, 19, w - 40), 800); ctx.fillText(o.sub, 0, 55);
  ctx.restore();
}
function drawBubble(o, age) {
  const s = backOut(clamp(age / 0.25));
  if (s <= 0) return;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  const size = 40; ctx.font = FONT(size);
  const tw = ctx.measureText(o.text).width; const w = Math.min(tw + 60, 640), h = 90;
  const fs = fitSize(o.text, size, w - 50);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 40);
  ctx.moveTo(-20, h / 2 - 2); ctx.lineTo(-40, h / 2 + 40); ctx.lineTo(10, h / 2 - 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(-18, h / 2 - 8, 26, 10);
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = FONT(fs); ctx.fillText(o.text, 0, 3);
  ctx.restore();
}
function heart(x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-26, -6, -14, -26, 0, -12); ctx.bezierCurveTo(14, -26, 26, -6, 0, 12);
  ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 3 / s; ctx.strokeStyle = '#3a0a14'; ctx.stroke();
  ctx.restore();
}
function drawOverlays(list, lt, gt) {
  for (const o of list) {
    if (!o) continue;
    const age = lt - (o.at || 0);
    if (age < 0) continue;
    if (o.type === 'card') drawCard(o, age);
    else if (o.type === 'sfx') {
      const s = backOut(clamp(age / 0.2));
      const wob = Math.sin(age * 12) * 0.03;
      outlinedText(o.text, o.x, o.y + Math.sin(age * 5) * 6, o.size, o.color, { rot: o.rot + wob, scale: s });
    } else if (o.type === 'bubble') drawBubble(o, age);
    else if (o.type === 'custom') o.draw(ctx, age, gt, W, H);
    else if (o.type === 'flash') { if (o.a > 0) { ctx.fillStyle = `rgba(255,255,255,${o.a})`; ctx.fillRect(0, 0, W, H); } }
    else if (o.type === 'qmarks') {
      for (let i = 0; i < 3; i++) {
        const a = clamp((age - i * 0.15) / 0.15); if (a <= 0) continue;
        outlinedText('?', o.x + i * 62, o.y - i * 30 + Math.sin(age * 4 + i) * 8, 84, '#ffffff', { rot: -0.15 + i * 0.12, scale: backOut(a) });
      }
    } else if (o.type === 'snow') {
      for (let i = 0; i < 110; i++) {
        const sp = 60 + hash(i + 7) * 120;
        const x = (hash(i) * W + Math.sin(gt * 1.3 + i) * 25 + gt * 20) % W;
        const y = (hash(i + 3) * H + gt * sp) % H;
        const r = 2 + hash(i + 5) * 5;
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
    } else if (o.type === 'hearts') {
      for (let i = 0; i < 7; i++) {
        const ph = (age * 0.6 + i / 7) % 1;
        const x = 200 + hash(i) * 330 + Math.sin(age * 3 + i) * 20;
        const y = 640 - ph * 420;
        const s = (0.9 + hash(i + 2) * 0.9) * Math.sin(ph * Math.PI);
        heart(x, y, s * 1.6, '#ff4d6d');
      }
    } else if (o.type === 'zzz') {
      for (let i = 0; i < 3; i++) {
        const ph = (age * 0.55 + i / 3) % 1;
        outlinedText('Z', 460 + ph * 140, 520 - ph * 300, 40 + ph * 60, '#ffffff', { rot: -0.2 + ph * 0.3, scale: Math.sin(ph * Math.PI) * 1.1 + 0.1 });
      }
    } else if (o.type === 'follow') {
      const s = backOut(clamp(age / 0.3));
      ctx.save(); ctx.translate(W / 2, 170); ctx.scale(s, s);
      ctx.fillStyle = '#ff2d55'; ctx.strokeStyle = '#111'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-210, -52, 420, 104, 52); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = FONT(50); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ FOLLOW', 0, 4);
      ctx.restore();
    }
  }
}
function drawCaption(word, age, hl) {
  if (!word) return;
  const s = 1 + 0.28 * (1 - easeOut(clamp(age / 0.1)));
  const th = window.THEME || {};
  const size = fitSize(word, th.capSize || 82, W - 80);
  outlinedText(word, W / 2, th.capY || 735, size, hl ? (th.hl || '#ffe94a') : '#ffffff', { scale: s, sw: size * 0.22 });
}

const outline = TOON ? new OutlineEffect(renderer, { defaultThickness: 0.009, defaultColor: [0.06, 0.05, 0.08], defaultAlpha: 1 }) : null;
// retro: read back the low-res frame, quantise to 5 bits/channel with ordered dither, scale up with hard pixels
const lowC = document.createElement('canvas'); lowC.width = RW; lowC.height = RH; const lowX = lowC.getContext('2d', { willReadFrequently: true });
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function drawRetro() {
  lowX.drawImage(renderer.domElement, 0, 0, RW, RH);
  const im = lowX.getImageData(0, 0, RW, RH), a = im.data, L = 8;   // 32 levels per channel
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
    const i = (y * RW + x) * 4, b = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * L;
    for (let c = 0; c < 3; c++) a[i + c] = Math.max(0, Math.min(255, Math.round((a[i + c] + b) / L) * L));
  }
  lowX.putImageData(im, 0, 0);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(lowC, 0, 0, W, H); ctx.imageSmoothingEnabled = true;
}
// noir: collapse the frame to ink / halftone / paper, keeping strong reds as a spot colour
function inkPass() {
  const im = ctx.getImageData(0, 0, W, H), a = im.data, k = Math.PI / 5.5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, r = a[i], g = a[i + 1], b = a[i + 2];
    const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (r > 95 && r > g * 1.9 && r > b * 1.7) { const d = l < 0.16 ? 0.6 : 1; a[i] = 178 * d; a[i + 1] = 28 * d; a[i + 2] = 36 * d; continue; }
    const pat = 0.5 + 0.5 * Math.cos((x + y) * k) * Math.cos((x - y) * k);
    if (l + (pat - 0.5) * 0.42 < 0.3) { a[i] = 13; a[i + 1] = 13; a[i + 2] = 16; } else { a[i] = 236; a[i + 1] = 231; a[i + 2] = 218; }
  }
  ctx.putImageData(im, 0, 0);
  ctx.strokeStyle = '#ece7da'; ctx.lineWidth = 26; ctx.strokeRect(0, 0, W, H); ctx.strokeStyle = '#0d0d10'; ctx.lineWidth = 6; ctx.strokeRect(16, 16, W - 32, H - 32);
}
// vhs: washed-out camcorder tape with colour bleed, scanlines, noise and an on-screen display
function vhsPass(t) {
  const im = ctx.getImageData(0, 0, W, H), a = im.data, src = new Uint8ClampedArray(a), f = Math.floor(t * 30);
  const band = (f * 37) % (H + 400) - 200;
  for (let y = 0; y < H; y++) {
    const tear = Math.abs(y - band) < 14 ? Math.round(10 * Math.sin(y * 0.9 + f)) : 0, sl = y % 3 === 0 ? 0.82 : 1;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, xr = Math.min(W - 1, Math.max(0, x - 4 + tear)), xb = Math.min(W - 1, Math.max(0, x + 4 + tear)), xg = Math.min(W - 1, Math.max(0, x + tear));
      const r = src[(y * W + xr) * 4], g = src[(y * W + xg) * 4 + 1], b = src[(y * W + xb) * 4 + 2], l = 0.299 * r + 0.587 * g + 0.114 * b;
      const n = (hash(x * 0.37 + y * 1.71 + f * 3.3) - 0.5) * 34;
      a[i] = ((r * 0.55 + l * 0.45) * 1.02 + 10 + n) * sl; a[i + 1] = ((g * 0.55 + l * 0.45) * 1.06 + 14 + n) * sl; a[i + 2] = ((b * 0.55 + l * 0.45) * 0.96 + 12 + n) * sl;
    }
  }
  ctx.putImageData(im, 0, 0);
  const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 820); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.7)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.font = FONT(30, 800); ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.textAlign = 'left';
  if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(64, 290, 12, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.92)'; }
  ctx.fillText('REC', 88, 292);
  ctx.textAlign = 'right'; ctx.fillText((window.VHS_STAMP || 'DAY 12') + '   02:4' + (Math.floor(t) % 10) + ' AM', W - 110, 292);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
  for (const [x, y, dx, dy] of [[36, 236, 1, 1], [W - 36, 236, -1, 1], [36, 1080, 1, -1], [W - 36, 1080, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + dx * 44, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * 44); ctx.stroke(); }
}
let SHOTS = {};
function setShots(s) { SHOTS = s; }
// ---------- frame API ----------
let TL = null;
window.setTimeline = (tl) => { TL = tl; return true; };
window.ready = async () => { await document.fonts.load(FONT(80)); await document.fonts.load(FONT(24, 800)); 
  for (const [tex, fn] of [[phone.texOrder, phone.drawOrder], [phone.texEta, phone.drawEta]]) { const c = tex.image; fn(c.getContext('2d'), c.width, c.height); tex.needsUpdate = true; }
  return true; };
// redraw phone textures after font load
async function redrawPhone() {}

window.frame = (t, quality = 0.92) => {
  const lines = TL.lines;
  let li = lines.findIndex(l => t >= l.start && t < l.end);
  if (li < 0) li = t < lines[0].start ? 0 : lines.length - 1;
  const L = lines[li];
  const lt = t - L.start, d = L.end - L.start;
  const fn = SHOTS[L.shot];
  if (!fn) throw new Error('missing shot ' + L.shot);
  // clay: animate "on twos" (12 fps poses) with a little plasticine boil
  const st = STYLE === 'clay' ? Math.floor(lt * 12) / 12 : lt;
  const res = fn(st, d) || {};
  if (res.shake) { camera.position.x += res.shake; }
  if (STYLE === 'clay') { const k = Math.floor(t * 6); clayBump.offset.set(hash(k) * 0.3, hash(k + 9) * 0.3); }
  if (TOON) { renderer.toneMappingExposure *= 1.3; outline.render(scene, camera); } else renderer.render(scene, camera);
  if (STYLE === 'retro') drawRetro(); else ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (STYLE === 'noir') inkPass(); else if (STYLE === 'vhs') vhsPass(t);
  if (STYLE === 'clay') { const g = ctx.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 860); g.addColorStop(0, 'rgba(40,20,0,0)'); g.addColorStop(1, 'rgba(40,20,0,0.38)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  drawOverlays(res.overlays || [], lt, t);
  // caption: current word
  let cw = null, cage = 0, chl = false;
  for (const l of lines) for (const w of l.words) if (w.t <= t) { cw = w.w; cage = t - w.t; chl = w.hl; }
  // hide caption during long tail of last line
  if (cage < 1.2 || li === lines.length - 1) drawCaption(cw, cage, chl);
  return out.toDataURL('image/jpeg', quality);
};
window.shotAt = (t) => { const l = TL.lines.find(l => t >= l.start && t < l.end); return l ? l.shot : null; };



export { STYLE, THREE, scene, camera, renderer, hemi, sun, fridgeGlow, clamp, lerp, ease, easeOut, backOut, hash, mat, mesh, sph, rbox, cap, group, onSphere,
  Character, SKIN, sets, setInfo, canvasTex, fridge, skyTex, hero, mate, peng, makeFish, pengFish, heroFish, phone, bag, allChars, extras, addExtra,
  stage, setLight, cam, V, sway, card, sfx, bubble, makeFace, setShots, outlinedText, heart, FONT };
