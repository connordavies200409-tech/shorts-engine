// Shared sets/props for the longer Gary stories (ep27..): corner shop, night street + bus, Gary's props.
import * as E from '../engine.js';
const { THREE, clamp, lerp, hash, stage, scene, sets, setInfo, mesh, mat, sph, rbox, cap, group, addExtra, peng, hero, mate, fridge,
  Character, allChars } = E;

// canvas texture that is drawn on first use (fonts are only ready after window.ready())
export function lazyCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  let done = false;
  t.ensure = () => { if (!done) { done = true; draw(c.getContext('2d'), w, h); t.needsUpdate = true; } return t; };
  t.redraw = (fn) => { fn(c.getContext('2d'), w, h); t.needsUpdate = true; return t; };
  return t;
}
const labelMats = [];
export function labelMat(tex) { const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }); labelMats.push([m, tex]); return m; }
export function ensureLabels() { for (const [, t] of labelMats) t.ensure(); }

// ---------- Gary props ----------
const clipTex = lazyCanvas(128, 170, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c8202f'; g.font = '900 17px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('INSPECTION', w / 2, 26);
  g.fillStyle = '#333'; for (let i = 0; i < 6; i++) { g.fillRect(14, 46 + i * 20, 70, 4); g.strokeStyle = '#333'; g.lineWidth = 2; g.strokeRect(96, 40 + i * 20, 12, 12); }
});
export const clipboard = group(peng.flip[0].f, [-0.35, -1.05, 0.5]);
mesh(rbox(1.0, 1.35, 0.06, 0.04), '#8a5a2a', clipboard, [0, 0, 0]);
mesh(new THREE.PlaneGeometry(0.85, 1.12), labelMat(clipTex), clipboard, [0, -0.06, 0.035]).castShadow = false;
mesh(rbox(0.4, 0.14, 0.1, 0.03), mat('#c9ccd1', { metalness: 0.7, roughness: 0.3 }), clipboard, [0, 0.62, 0.05]);
clipboard.rotation.set(0.2, 0.3, 0.2);
addExtra('clipboard', clipboard);

export const gown = group(peng.body);
mesh(new THREE.CylinderGeometry(1.08, 1.3, 2.5, 32, 1, true, 0.55, Math.PI * 2 - 1.1), mat('#7fb0e0', { side: THREE.DoubleSide }), gown, [0, 1.55, 0]);
mesh(new THREE.TorusGeometry(1.12, 0.09, 8, 32), '#5a86c0', gown, [0, 1.75, 0], [1, 1, 0.95], [Math.PI / 2, 0, 0]);
mesh(new THREE.TorusGeometry(0.95, 0.18, 10, 32), '#9cc4ec', gown, [0, 2.8, 0], [1, 1, 0.9], [Math.PI / 2, 0, 0]);
addExtra('gown', gown);

export const gSuit = group(scene);
mesh(rbox(1.5, 1.9, 0.75, 0.18), '#4aa39d', gSuit, [0, 0.95, 0]);
mesh(cap(0.08, 0.7), '#333', gSuit, [0, 2.05, 0], [1, 1, 1], [0, 0, Math.PI / 2]);
mesh(rbox(0.6, 0.4, 0.05, 0.04), '#f2c230', gSuit, [0.25, 1.2, 0.39]);
for (const x of [-0.5, 0.5]) mesh(sph(0.13), '#222', gSuit, [x, 0.1, 0]);
addExtra('gSuit', gSuit);

// shoes held by Gary (deposit) + socks on the hero
export const heldShoes = group(scene);
for (const s of [-1, 1]) mesh(rbox(0.9, 0.48, 1.25, 0.22), '#f4f4f2', heldShoes, [s * 0.6, 0, 0], [1, 1, 1], [0.3, 0, s * 0.3]);
addExtra('heldShoes', heldShoes);
const socks = hero.legs.map((l, i) => { const g = group(l.hip, [0, -1.95, 0.12]); mesh(rbox(0.75, 0.4, 1.05, 0.18), '#8f96a0', g, [0, 0, 0]); addExtra('sock' + i, g); return g; });
export function socksOn() { socks.forEach(s => s.visible = true); hero.legs.forEach(l => l.shoe.visible = false); }

// fish fingers box
const ffTex = lazyCanvas(256, 160, (g, w, h) => {
  g.fillStyle = '#ff8a1e'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1d3a8a'; g.fillRect(0, 0, w, 44);
  g.fillStyle = '#fff'; g.font = '900 28px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('FISH FINGERS', w / 2, 32);
  g.fillStyle = '#e8b04a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(30 + i * 52, 66, 40, 70, 10); g.fill(); }
  g.fillStyle = '#1d3a8a'; g.font = '900 30px Mont, sans-serif'; g.fillText('x12', w - 40, 150);
});
export function makeFF(parent) {
  const g = group(parent);
  mesh(rbox(1.5, 0.94, 0.3, 0.05), '#ff8a1e', g, [0, 0, 0]);
  mesh(new THREE.PlaneGeometry(1.46, 0.9), labelMat(ffTex), g, [0, 0, 0.16]).castShadow = false;
  return g;
}

// upright hoover, iron, ironing board, toast
export const hoover = group(scene);
mesh(rbox(1.5, 0.45, 1.0, 0.15), '#d8333a', hoover, [0, 0.22, 0]);
mesh(rbox(0.75, 2.6, 0.6, 0.2), '#d8333a', hoover, [0, 1.8, -0.15]);
mesh(rbox(0.55, 0.8, 0.5, 0.15), mat('#9fd3f0', { transparent: true, opacity: 0.7 }), hoover, [0, 1.7, 0.08]);
mesh(cap(0.08, 1.4), '#333', hoover, [0, 3.9, -0.15]);
mesh(cap(0.1, 0.5), '#333', hoover, [0, 4.6, -0.15], [1, 1, 1], [0, 0, Math.PI / 2]);
for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 16), '#222', hoover, [s * 0.65, 0.15, -0.35], [1, 1, 1], [0, 0, Math.PI / 2]);
addExtra('hoover', hoover);
export const mini = group(scene);    // a second hoover, being hoovered
mesh(rbox(1.5, 0.45, 1.0, 0.15), '#3a7ad8', mini, [0, 0.22, 0]); mesh(rbox(0.75, 2.6, 0.6, 0.2), '#3a7ad8', mini, [0, 1.8, -0.15]);
addExtra('mini', mini);
export const iron = group(hero.arms[1].sh, [0, -2.25, 0.35]);
mesh(rbox(0.6, 0.3, 1.0, 0.1), '#e0e4e8', iron, [0, -0.1, 0.1]); mesh(rbox(0.18, 0.35, 0.6, 0.06), '#3a7ad8', iron, [0, 0.18, 0.0]);
addExtra('iron', iron);
export const board = group(scene);
mesh(rbox(4.2, 0.12, 1.3, 0.06), '#7fb0e0', board, [0, 3.2, 0]);
for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 8), '#9aa0a8', board, [s * 0.9, 1.6, 0], [1, 1, 1], [0, 0, s * 0.45]);
const toasts = [];
for (let i = 0; i < 4; i++) toasts.push(mesh(rbox(0.75, 0.08, 0.75, 0.05), i % 2 ? '#d39a52' : '#e0b070', board, [-1.4 + i * 0.9, 3.3, 0]));
addExtra('board', board);

// ---------- corner shop at x = -800 ----------
export const SX = -800;
const shop = group(scene, [SX, 0, 0]); sets.shop = shop;
setInfo.shop = { center: [SX, 0, 0], bg: '#e6e1d2' };
const signTex = lazyCanvas(256, 80, (g, w, h) => { g.fillStyle = '#c8202f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 40px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('OPEN 24/7', w / 2, 56); });
{
  const f = mesh(new THREE.PlaneGeometry(40, 40), '#cfc8b8', shop, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); f.castShadow = false;
  mesh(new THREE.PlaneGeometry(40, 20), '#efe6cf', shop, [0, 10, -6.2]).castShadow = false;
  const cols = ['#e0342f', '#f2c230', '#3a7ad8', '#35b06a', '#ff8fa3', '#8a5a2a', '#ffffff', '#6a4ad8'];
  for (const sx of [-6, 0, 6]) {
    mesh(rbox(5.2, 8.0, 1.4, 0.1), '#9a7a5a', shop, [sx, 4.0, -5.4]);
    for (let r = 0; r < 4; r++) {
      mesh(rbox(5.0, 0.12, 1.5, 0.04), '#c9b08a', shop, [sx, 1.0 + r * 1.9, -4.9]);
      for (let k = 0; k < 6; k++) { const hh = 0.7 + hash(sx + r * 7 + k) * 0.6; mesh(rbox(0.65, hh, 0.6, 0.05), cols[(k + r * 3 + sx) & 7], shop, [sx - 2.1 + k * 0.84, 1.06 + r * 1.9 + hh / 2, -4.8]); }
    }
  }
  mesh(rbox(7.0, 3.4, 2.0, 0.12), '#7a5236', shop, [2.5, 1.7, 1.4]);       // counter
  mesh(rbox(7.1, 0.15, 2.1, 0.05), '#d9cfb8', shop, [2.5, 3.45, 1.4]);
  mesh(rbox(1.2, 0.9, 1.0, 0.1), '#2a2a30', shop, [4.6, 3.95, 1.2]);       // till
  mesh(new THREE.PlaneGeometry(4.0, 1.25), labelMat(signTex), shop, [0, 9.4, -6.1]).castShadow = false;
}
export const keeper = new Character({ sweater: '#3a6ad8', pants: '#333340', hair: '#1e1a18', hairCover: 1.2 });
allChars.push(keeper); keeper.root.visible = false;

// ---------- night street with a bus stop, x = -1100 ----------
export const BX = -1100;
const street = group(scene, [BX, 0, 0]); sets.street = street;
setInfo.street = { center: [BX, 0, 0], bg: '#121833', night: true };
const destTex = lazyCanvas(256, 48, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb000'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('N29  ANTARCTICA', w / 2, 35); });
export const bus = group(street, [0, 0, -4.5]);
{
  const road = mesh(new THREE.PlaneGeometry(200, 14), '#2c2f38', street, [0, 0.01, -5], [1, 1, 1], [-Math.PI / 2, 0, 0]); road.castShadow = false;
  const pave = mesh(new THREE.PlaneGeometry(200, 20), '#6e6a66', street, [0, 0.0, 6], [1, 1, 1], [-Math.PI / 2, 0, 0]); pave.castShadow = false;
  mesh(new THREE.PlaneGeometry(200, 40), '#1b2140', street, [0, 18, -14]).castShadow = false;
  for (let i = 0; i < 12; i++) mesh(rbox(5 + hash(i) * 4, 8 + hash(i + 3) * 10, 2, 0.1), '#262c4a', street, [-30 + i * 6, 6, -13]);
  for (let i = 0; i < 30; i++) mesh(new THREE.PlaneGeometry(0.8, 1.0), mat('#ffe7a0', { emissive: '#ffcf6a', emissiveIntensity: 0.9 }), street, [-32 + hash(i) * 66, 3 + hash(i + 9) * 12, -11.9]);
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 7, 10), '#444', street, [-6, 3.5, 2.5]);   // bus stop
  mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.15, 24), '#d8333a', street, [-6, 7.0, 2.5], [1, 1, 1], [Math.PI / 2, 0, 0]);
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 9, 10), '#444', street, [5, 4.5, 3.0]);   // lamp post
  mesh(rbox(1.4, 0.4, 0.8, 0.1), mat('#fff3c0', { emissive: '#ffd97a', emissiveIntensity: 1.5 }), street, [5, 9, 3.0]);
  // the bus
  mesh(rbox(16, 4.6, 4.2, 0.5), '#d8333a', bus, [0, 2.9, 0]);
  mesh(rbox(15.6, 1.4, 4.3, 0.2), mat('#ffe9a8', { emissive: '#ffd97a', emissiveIntensity: 0.6 }), bus, [-0.3, 3.6, 0]);
  mesh(rbox(0.3, 2.2, 3.6, 0.1), mat('#ffe9a8', { emissive: '#ffd97a', emissiveIntensity: 0.6 }), bus, [7.95, 3.4, 0]);
  mesh(new THREE.PlaneGeometry(3.2, 0.6), labelMat(destTex), bus, [8.12, 4.85, 0], [1, 1, 1], [0, Math.PI / 2, 0]).castShadow = false;
  for (const x of [-5, 5]) for (const z of [-2.1, 2.1]) mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.5, 24), '#151515', bus, [x, 0.8, z], [1, 1, 1], [Math.PI / 2, 0, 0]);
  mesh(rbox(1.8, 2.8, 0.1, 0.05), '#2a2f3a', bus, [5.2, 2.0, 2.12]);   // door
}
const streetLight = new THREE.PointLight(0xffd28a, 0, 30, 1.2); streetLight.position.set(BX + 5, 8, 4); scene.add(streetLight);
export function streetStage(chars = [], show = []) { stage({ set: 'street', chars, show }); streetLight.intensity = 40; busLight.intensity = 0; }

// ---------- bus interior, x = -1300 ----------
export const IX = -1300;
const inside = group(scene, [IX, 0, 0]); sets.businside = inside;
setInfo.businside = { center: [IX, 0, 0], bg: '#2a2c3a' };
const winTex = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#0c1028'; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 40; i++) { g.fillStyle = hash(i) > 0.5 ? '#ffcf6a' : '#9fc8ff'; g.fillRect(hash(i + 3) * 512, 20 + hash(i + 5) * 90, 10 + hash(i + 7) * 30, 4); }
  return c; })());
winTex.wrapS = THREE.RepeatWrapping; winTex.colorSpace = THREE.SRGBColorSpace;
{
  const f = mesh(new THREE.PlaneGeometry(30, 12), '#4a4a58', inside, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); f.castShadow = false;
  mesh(new THREE.PlaneGeometry(30, 12), '#d9d4c8', inside, [0, 6, -3.6]).castShadow = false;
  mesh(new THREE.PlaneGeometry(26, 2.6), new THREE.MeshBasicMaterial({ map: winTex }), inside, [0, 5.4, -3.55]).castShadow = false;
  for (let i = 0; i < 6; i++) {
    const x = -10 + i * 3.6;
    mesh(rbox(2.6, 1.0, 2.2, 0.2), '#3a4a8a', inside, [x, 2.0, -2.2]);
    mesh(rbox(2.6, 2.8, 0.5, 0.2), '#3a4a8a', inside, [x, 3.6, -3.2]);
  }
  for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(0.08, 0.08, 9, 10), '#f2c230', inside, [-9 + i * 6, 4.5, 0.6]);
  // driver's cab at +x end
  mesh(new THREE.TorusGeometry(0.8, 0.1, 10, 28), '#222', inside, [11.4, 3.6, 0.8], [1, 1, 1], [-0.9, Math.PI / 2, 0]);
  mesh(rbox(0.2, 6, 6, 0.05), mat('#16203a', { roughness: 0.2 }), inside, [13.2, 4.5, 0]);
}
const busLight = new THREE.PointLight(0xfff2d0, 0, 30, 1.2); busLight.position.set(IX, 8, 1); scene.add(busLight);
export const driver = new Character({ sweater: '#2a3a5a', pants: '#2a2a30', hair: '#8a8a90', hairCover: 1.1 });
allChars.push(driver); driver.root.visible = false;
const dcap = group(driver.head, [0, 0.72, 0.05]);
mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.5, 28), '#2a3a5a', dcap, [0, 0, 0]);
mesh(rbox(1.3, 0.08, 0.7, 0.04), '#1a1a20', dcap, [0, -0.2, 0.75]);
export function busInside(chars = [], show = [], t = 0) {
  stage({ set: 'businside', chars, show }); busLight.intensity = 45; streetLight.intensity = 0;
  winTex.offset.x = t * 0.35;
}
export function seat(c, x) { c.root.position.set(IX + x, 0.1, -2.1); c.root.rotation.set(0, 0, 0); c.legs[0].hip.rotation.x = -1.45; c.legs[1].hip.rotation.x = -1.45; }

// ---------- Antarctica: igloo door, puddle, a fridge of his own ----------
const IGX = 300 - 14, IGZ = -12.9;
export const IGLOO = [IGX, IGZ];
mesh(new THREE.CircleGeometry(1.15, 24, 0, Math.PI), '#1a2230', sets.ice, [-14, 0.02, -12.95]).castShadow = false;
export const iceFridge = fridge.g.clone(true);
iceFridge.position.set(-8.5, 0, -11.5); iceFridge.rotation.y = 0.35; sets.ice.add(iceFridge);
addExtra('iceFridge', iceFridge);

// open-able front door (hinge on the left edge) with a sky behind it
export const doorway = mesh(new THREE.PlaneGeometry(3.8, 8.0), new THREE.MeshBasicMaterial({ color: '#1b2140' }), sets.hall, [0, 4.0, -2.69]);
doorway.castShadow = false; addExtra('doorway', doorway);
export function openDoor(a) {
  const th = -1.45 * a, d = sets.hallDoor;
  d.rotation.y = th; d.position.x = -1.9 + 1.9 * Math.cos(th); d.position.z = -2.6 - 1.9 * Math.sin(th);
}
export function quiet() { streetLight.intensity = 0; busLight.intensity = 0; }
