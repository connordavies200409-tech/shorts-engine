import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 720, H = 1280;
const out = document.getElementById('out');
const ctx = out.getContext('2d');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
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
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache[key]) matCache[key] = new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...opts });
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
const SKIN = '#f1c9a0';
class Character {
  constructor(o) {
    this.o = o;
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
    mesh(sph(0.22), '#efb991', H_, [0, -0.12, 0.98]);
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

// ---------- shot system ----------
const allChars = [hero, mate];
function stage({ set = 'kitchen', chars = [], showPeng = false, showPhone = false, showBag = false }) {
  for (const k in sets) if (k !== 'hallDoor') sets[k].visible = (k === set);
  for (const c of allChars) { c.reset(); c.root.visible = chars.includes(c); }
  peng.root.visible = showPeng; peng.root.position.set(0, 0, 0); peng.root.rotation.set(0, 0, 0); peng.body.rotation.set(0, 0, 0);
  peng.flip.forEach(f => f.f.rotation.set(0, 0, 0)); peng.head.rotation.set(0, 0, 0); pengFish.visible = false;
  heroFish.visible = false;
  phone.g.visible = showPhone;
  bag.visible = showBag;
  fridge.setFace(false); fridge.open(0); fridge.frost.visible = false; fridgeGlow.intensity = 0;
  sets.hallDoor.position.x = 0;
  scene.fog = null;
  if (set === 'ice') {
    scene.background = skyTex; scene.fog = new THREE.Fog('#e6f3ff', 70, 240);
    hemi.color.set('#ffffff'); hemi.groundColor.set('#b8cfe6'); hemi.intensity = 1.2; sun.intensity = 2.6; sun.color.set('#ffffff');
    setLight([300, 0, 0]);
  } else {
    scene.background = new THREE.Color('#f3e4c6');
    hemi.color.set('#fff3e0'); hemi.groundColor.set('#9a7a5a'); hemi.intensity = 1.05; sun.intensity = 2.3; sun.color.set('#fff0dc');
    setLight(set === 'hall' ? [60, 0, 0] : [0, 0, 0]);
  }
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

// Each shot: (lt, d) => { overlays: [...], shake }
const SHOTS = {
  arrive(lt, d) {
    stage({ chars: [hero] });
    const p = lt / d;
    hero.root.position.set(lerp(-8.5, -3.2, easeOut(p)), 0, 1.5);
    hero.root.rotation.y = 0.55 - p * 0.3;
    hero.walk(lt, 1.3, 0.45);
    sway(hero, lt, 2.2);
    hero.body.rotation.z += Math.sin(lt * 5) * 0.08;
    hero.face({ lid: 0.6, mouth: 0.35, brow: 0.3, look: [0.4, 0] });
    cam([-1.5, 5.2, 17], [-2.5, 4.2, 0]);
    return { overlays: [card('TIME', '3:07 AM', 'ON A TUESDAY')] };
  },
  face_drunk(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(-2, 0, 0);
    sway(hero, lt, 2.4);
    const hic = clamp((lt - d * 0.62) / 0.15);
    const hicK = hic > 0 && hic < 1 ? Math.sin(hic * Math.PI) : 0;
    hero.head.position.y = hicK * 0.18;
    hero.face({ lid: 0.58 - hicK * 0.4, mouth: 0.3 + hicK * 0.6, brow: 0.2, look: [Math.sin(lt * 1.5) * 0.6, 0] });
    cam([-2 + Math.sin(lt) * 0.2, 5.2, 5.6 - lt * 0.25], [-2, 5.15, 0], 38);
    return { overlays: [card('ALCOHOL LEVEL', '97%', 'MOSTLY TEQUILA'), sfx('HIC!', 560, 360, '#ffd23f', d * 0.62, 100, 0.12)] };
  },
  phone(lt, d) {
    stage({ chars: [hero], showPhone: true }); phone.set('order');
    hero.root.position.set(-2, 0, 0);
    sway(hero, lt, 1.2);
    hero.face({ lid: 0.62, mouth: 0.1, smile: true, look: [0, -0.8] });
    hero.head.rotation.x += 0.25;
    phone.g.position.set(-2 + Math.sin(lt * 2) * 0.1, 4.0 + Math.sin(lt * 1.5) * 0.08, 2.4);
    phone.g.rotation.set(-0.25, Math.sin(lt * 1.2) * 0.12, Math.sin(lt * 2) * 0.12);
    hero.arm(1, 1.5, -0.35, 0);
    cam([-1.1, 4.6, 6.2], [-1.9, 4.4, 0], 40);
    return { overlays: [] };
  },
  phone_eta(lt, d) {
    stage({ chars: [hero], showPhone: true }); phone.set('eta');
    hero.root.position.set(-2, 0, 0);
    hero.face({ lid: 0.62, mouth: 0.4, look: [0, -0.8] });
    phone.g.position.set(-2, 4.2, 2.4); phone.g.rotation.set(0, 0, Math.sin(lt * 2) * 0.05);
    cam([-2, 4.15, 6.0 - lt * 0.3], [-2, 4.2, 2.4], 34);
    return { overlays: [] };
  },
  face_think(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(-2, 0, 0);
    sway(hero, lt, 1.2);
    const nah = clamp((lt - d * 0.62) / (d * 0.3));
    hero.head.rotation.y = nah > 0 && nah < 1 ? Math.sin(nah * Math.PI * 4) * 0.3 : 0;
    hero.face({ lid: 0.55, brow: lt < d * 0.6 ? 0.8 : -0.9, mouth: 0.2, look: lt < d * 0.6 ? [0.6, 0.6] : [0, 0], frown: lt >= d * 0.6 });
    cam([-2.6, 5.0, 6.6], [-2, 4.6, 0], 40);
    return { overlays: [lt < d * 0.6 ? { type: 'qmarks', x: 520, y: 270, at: 0 } : sfx('NAH.', 360, 260, '#ffffff', d * 0.6, 110, -0.05)] };
  },
  walk(lt, d) {
    stage({ chars: [hero] });
    const p = lt / d;
    hero.root.position.set(lerp(-3, 2.4, p), 0, lerp(1.5, -0.2, p));
    hero.root.rotation.y = 1.2;
    hero.walk(lt, 1.7, 0.65);
    hero.body.rotation.z += Math.sin(lt * 6) * 0.06;
    hero.face({ lid: 0.5, brow: -0.9, mouth: 0.1, frown: true });
    hero.torso.rotation.x = 0.12;
    cam([lerp(-4, 0.5, p), 4.8, 13], [lerp(-2, 2.5, p), 4.0, 0], 42);
    return { overlays: [sfx('DETERMINED', 360, 230, '#ffd23f', 0.1, 70, -0.04)] };
  },
  door_back(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(4.2, 0, 1.4); hero.root.rotation.y = Math.PI + 0.25;
    sway(hero, lt, 1);
    const reach = easeOut(lt / (d * 0.7));
    hero.arm(0, reach * 1.45, 0.1);
    cam([2.0, 7.6, 7.8 - lt * 0.3], [5.0, 4.8, -2.5], 42);
    return { overlays: [] };
  },
  door_back2(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(4.2, 0, 1.4); hero.root.rotation.y = Math.PI + 0.25;
    hero.arm(0, 1.45, 0.1);
    sway(hero, lt, 0.6);
    const sh = lt > d * 0.5 ? Math.sin(lt * 40) * 0.03 : 0;
    fridge.g.rotation.z = sh;
    cam([3.0, 6.6, 6.2], [5.0, 5.0, -2.5], 38);
    return { overlays: [sfx('*RATTLE*', 470, 280, '#ffffff', d * 0.5, 60, 0.1)] };
  },
  fridge_eyes(lt, d) {
    stage({ chars: [] });
    fridge.g.rotation.z = 0;
    const pop = backOut(clamp(lt / 0.3));
    fridge.setFace(true, { lid: lerp(0.95, 0.05, clamp(lt / 0.25)), brow: 0.6, scale: pop });
    cam([5.0, 3.6, 5.2 + lt * 0.3], [5.0, 3.5, -2.8], 40);
    return { overlays: [sfx('BLINK', 520, 250, '#ffffff', 0.05, 70, 0.1)] };
  },
  fridge_stare(lt, d) {
    stage({ chars: [] });
    const lidv = lt < d * 0.45 ? 0.15 : 0.55;
    fridge.setFace(true, { lid: lidv, brow: lt < d * 0.45 ? 0 : -0.8, look: [0, 0] });
    cam([5.0, 3.7, 4.4 - lt * 0.25], [5.0, 3.45, -2.8], 40);
    return { overlays: [card('TIMES THIS WEEK', '4', 'FRIDGE IS TIRED', 0.2), lt > d * 0.45 ? bubble('MATE. NOT AGAIN.', 360, 330, d * 0.45) : null] };
  },
  climb_in(lt, d) {
    stage({ chars: [hero] });
    const op = easeOut(lt / (d * 0.35));
    fridge.open(op); fridgeGlow.position.set(5, 4, -1.5); fridgeGlow.intensity = op * 30;
    fridge.setFace(true, { lid: 0.55, brow: -0.8 });
    const p = clamp((lt - d * 0.3) / (d * 0.6));
    hero.root.position.set(lerp(3.8, 5.0, p), lerp(0, 1.2, p), lerp(2.6, -2.8, easeOut(p)));
    hero.root.rotation.y = Math.PI;
    hero.root.scale.setScalar(lerp(1, 0.35, p * p));
    hero.torso.rotation.x = p * 0.6;
    hero.arm(0, 2.6 * Math.min(1, p * 2), 0.2); hero.arm(1, 2.6 * Math.min(1, p * 2), 0.2);
    hero.walk(lt, 2, 0.5 * (1 - p));
    const flash = clamp((lt - d * 0.85) / (d * 0.15));
    cam([3.5, 6.2, 9.5], [5, 4.0, -2.5], 42);
    return { overlays: [sfx('WHOOSH', 300, 260, '#ff8a1f', d * 0.35, 100, -0.1), { type: 'flash', a: flash }] };
  },
  antarctica(lt, d) {
    stage({ set: 'ice', chars: [hero] });
    hero.root.position.set(300, 0, 0);
    hero.face({ lid: 0.4, brow: 0.9, mouth: 0.7, look: [0, 0.3] });
    hero.head.rotation.y = Math.sin(lt * 2) * 0.4;
    hero.body.position.y = 5.55;
    const flashIn = 1 - clamp(lt / 0.25);
    cam([300 + lt * 0.8, 9 + lt * 0.5, 24 + lt * 1.2], [300, 4.5, -4], 44);
    return { overlays: [card('TEMPERATURE', '-40°C', 'FEELS LIKE -60', 0.35), { type: 'snow' }, { type: 'flash', a: flashIn }] };
  },
  boxers(lt, d) {
    stage({ set: 'ice', chars: [hero] });
    hero.setBoxers(true);
    hero.root.position.set(300, 0, 0);
    hero.root.position.x += Math.sin(lt * 60) * 0.04;
    hero.face({ lid: 0.35, brow: 0.9, mouth: 0.25, look: [0, -0.6] });
    hero.head.rotation.x = 0.35;
    hero.arm(0, 1.0, -0.5, 0.3); hero.arm(1, 1.0, -0.5, -0.3);
    hero.legs[0].hip.rotation.z = 0.06; hero.legs[1].hip.rotation.z = -0.06;
    cam([300.5, 4.8, 12.5 - lt * 0.6], [300, 3.3, 0], 42);
    return { overlays: [card('OUTFIT', 'BOXERS', '+ ONE (1) SOCK', 0.15), { type: 'snow' }, sfx('SHIVER', 520, 300, '#9fd3ff', 0.1, 64, 0.1)] };
  },
  penguin_arrive(lt, d) {
    stage({ set: 'ice', chars: [hero], showPeng: true });
    hero.setBoxers(true);
    hero.root.position.set(298.2, 0, 0); hero.root.rotation.y = 0.5;
    hero.face({ lid: 0.55, brow: 0.5, mouth: 0.4, look: [0.8, -0.3] });
    hero.arm(0, 1.0, -0.5, 0.3); hero.arm(1, 1.0, -0.5, -0.3);
    const p = easeOut(lt / (d * 0.8));
    peng.root.position.set(lerp(310, 302.5, p), 0, 0.6); peng.root.rotation.y = -0.6;
    peng.body.rotation.z = Math.sin(lt * 10) * 0.12 * (1 - p * 0.7);
    peng.flip[0].f.rotation.z = -0.3 - Math.abs(Math.sin(lt * 10)) * 0.3; peng.flip[1].f.rotation.z = 0.3 + Math.abs(Math.sin(lt * 10)) * 0.3;
    cam([300.5, 4.8, 15], [300.3, 3.4, 0], 42);
    return { overlays: [{ type: 'snow' }, bubble('YOU ALRIGHT MATE?', 470, 420, d * 0.3)] };
  },
  hug(lt, d) {
    stage({ set: 'ice', chars: [hero], showPeng: true });
    hero.setBoxers(true);
    hero.root.position.set(299.3, 0, 0); hero.root.rotation.y = 0.75;
    hero.torso.rotation.x = 0; hero.body.rotation.x = 0.28;
    hero.body.position.y = 5.2;
    hero.arm(0, 1.35, -0.55); hero.arm(1, 1.35, -0.55);
    hero.face({ lid: 0.92, smile: true, brow: 0.6 });
    peng.root.position.set(301.4, 0, 1.3); peng.root.rotation.y = -0.9;
    peng.body.rotation.z = Math.sin(lt * 3) * 0.05;
    peng.flip[0].f.rotation.z = -0.8; peng.flip[1].f.rotation.z = 0.8;
    cam([302, 5.0, 11.5 - lt * 0.5], [300.4, 3.4, 0.5], 40);
    return { overlays: [{ type: 'snow' }, { type: 'hearts' }, bubble('ILY BRO', 260, 330, 0.2)] };
  },
  fish_give(lt, d) {
    stage({ set: 'ice', chars: [hero], showPeng: true });
    hero.setBoxers(true);
    hero.root.position.set(298.6, 0, 0); hero.root.rotation.y = 0.6;
    hero.face({ lid: 0.3, brow: 0.6, mouth: 0.75, look: [0.6, -0.4] });
    hero.arm(1, 0.9 * easeOut(lt / d), 0.0);
    hero.arm(0, 0.2, 0.1);
    peng.root.position.set(302, 0, 1.0); peng.root.rotation.y = -0.8;
    pengFish.visible = true;
    const raise = backOut(clamp(lt / 0.5));
    peng.flip[1].f.rotation.set(-1.5 * raise, 0, 0.3);
    cam([300.8, 4.0, 11], [300.6, 3.2, 0.3], 40);
    return { overlays: [{ type: 'snow' }, sfx('*FISH*', 520, 300, '#9fd3ff', 0.2, 72, 0.12)] };
  },
  fish_cry(lt, d) {
    stage({ set: 'ice', chars: [hero] });
    hero.setBoxers(true);
    hero.root.position.set(300, 0, 0);
    heroFish.visible = true;
    hero.arm(1, 1.55, -0.35, 0); // hold fish up
    const sob = Math.sin(lt * 14) * 0.5 + 0.5;
    hero.face({ lid: 0.35, brow: 1, mouth: 0.4 + sob * 0.35, look: [0, 0.2] });
    hero.cry(lt);
    hero.head.position.y = sob * 0.06;
    cam([300.2, 5.3, 5.4 - lt * 0.2], [300.2, 5.0, 0], 42);
    return { overlays: [{ type: 'snow' }, card('KEBAB RATING', '11/10', "IT'S A FISH", 0.25), sfx('SOB!', 560, 330, '#7ec4ff', 0.1, 84, 0.12)] };
  },
  flatmate_open(lt, d) {
    stage({ chars: [hero, mate] });
    const op = easeOut(clamp((lt - 0.3) / (d * 0.4)));
    fridge.open(op); fridgeGlow.position.set(5, 4, -1); fridgeGlow.intensity = op * 30;
    fridge.frost.visible = true;
    // hero crammed inside
    hero.root.position.set(5.0, 2.95, -2.6); hero.root.scale.setScalar(0.42);
    hero.legs[0].hip.rotation.x = -1.45; hero.legs[1].hip.rotation.x = -1.45;
    hero.body.position.y = 3.3;
    heroFish.visible = true; hero.arm(1, 1.1, -0.6); hero.arm(0, 1.1, -0.6);
    hero.face({ lid: 0.5, smile: true, look: [-0.4, 0] });
    hero.setBoxers(true);
    // flatmate
    mate.root.position.set(1.7, 0, 1.4); mate.root.rotation.y = 2.2;
    mate.arm(0, 1.2 * (1 - op * 0.6), 0.2);
    mate.face({ lid: 0.05, brow: 0.6, mouth: 0.5 * op, look: [0, 0] });
    cam([0.0, 6.2, 11.8], [3.6, 4.0, -2], 42);
    return { overlays: [] };
  },
  flatmate_face(lt, d) {
    stage({ chars: [mate] });
    mate.root.position.set(1.0, 0, 1.0); mate.root.rotation.y = 0.0;
    mate.face({ lid: 0.12, brow: -1, look: [0.3, 0] });
    mate.talk(lt, 11, 0.9);
    mate.head.rotation.z = Math.sin(lt * 3) * 0.05;
    cam([1.0, 5.0, 6.4 - lt * 0.3], [1.0, 5.0, 1.0], 40);
    return { overlays: [sfx('?!', 560, 250, '#ffd23f', 0.05, 110, 0.12)] };
  },
  doorbell(lt, d) {
    stage({ set: 'hall', chars: [], showBag: true });
    const shake = lt < 0.7 ? Math.sin(lt * 50) * 0.05 * (1 - lt / 0.7) : 0;
    sets.hallDoor.position.x = shake;
    cam([60.5, 4.6, 9.5 - lt * 0.5], [60, 3.8, -2.6], 44);
    return { overlays: [sfx('DING DONG!', 360, 290, '#ff8a1f', 0, 100, -0.07), card('DELIVERY', '45:00', 'EXACTLY ON TIME', 0.5)], shake: shake * 2 };
  },
  asleep(lt, d) {
    stage({ chars: [hero] });
    fridge.open(1); fridgeGlow.position.set(5, 4, -1); fridgeGlow.intensity = 30;
    fridge.frost.visible = true;
    hero.setBoxers(true);
    hero.root.position.set(5.0, 2.95, -2.6); hero.root.scale.setScalar(0.42);
    hero.legs[0].hip.rotation.x = -1.45; hero.legs[1].hip.rotation.x = -1.45;
    hero.body.position.y = 3.3;
    heroFish.visible = true; hero.arm(1, 1.1, -0.6); hero.arm(0, 1.1, -0.6);
    hero.head.rotation.z = 0.35; hero.head.rotation.x = 0.15;
    hero.face({ lid: 1, smile: true });
    hero.body.scale.setScalar(1 + Math.sin(lt * 3) * 0.015);
    cam([5.0, 4.4, 4.4 - lt * 0.25], [5.0, 3.9, -2.6], 40);
    return { overlays: [{ type: 'zzz' }] };
  },
  follow(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(-1, 0, 0);
    sway(hero, lt, 1.5);
    hero.arm(1, 0.3, 2.6 + Math.sin(lt * 9) * 0.35);
    hero.face({ lid: 0.55, smile: true, brow: 0.2 });
    cam([-1, 5.0, 13.5], [-1, 3.8, 0], 42);
    return { overlays: [{ type: 'follow', at: 0.2 }] };
  },
};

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
  ctx.fillStyle = '#1d2233'; ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 20); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2c230'; ctx.font = FONT(24, 800); ctx.fillText(o.title, 0, -50);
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
  const size = fitSize(word, 82, W - 80);
  outlinedText(word, W / 2, 735, size, hl ? '#ffe94a' : '#ffffff', { scale: s, sw: size * 0.22 });
}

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
  const res = fn(lt, d) || {};
  if (res.shake) { camera.position.x += res.shake; }
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  drawOverlays(res.overlays || [], lt, t);
  // caption: current word
  let cw = null, cage = 0, chl = false;
  for (const l of lines) for (const w of l.words) if (w.t <= t) { cw = w.w; cage = t - w.t; chl = w.hl; }
  // hide caption during long tail of last line
  if (cage < 1.2 || li === lines.length - 1) drawCaption(cw, cage, chl);
  return out.toDataURL('image/jpeg', quality);
};
window.shotAt = (t) => { const l = TL.lines.find(l => t >= l.start && t < l.end); return l ? l.shot : null; };
window.loaded = true;
