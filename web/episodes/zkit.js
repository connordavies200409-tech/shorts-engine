// Shared kit for the zombie series "DEAD AIR" (z1, z2a, z2b, ...): found-footage look (STYLE = "vhs"),
// the street, the house (bedroom / stairs / kitchen), the cast and the A/B "comments decide" overlay.
import * as E from '../engine.js';
import { mood, blackFade } from './hkit.js';
const { THREE, STYLE, clamp, lerp, easeOut, backOut, hash, stage, cam, sets, setInfo, scene, camera, hemi, sun, renderer,
  mesh, mat, sph, rbox, cap, group, canvasTex, Character, allChars, addExtra, setLight, FONT } = E;

window.THEME = { cardBg: '#0d0d10', accent: '#c81e1e', hl: '#ff5a4a', capY: 880, capSize: 60 };
window.VHS_STAMP = 'DAY 12';
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const noShadow = m => { m.castShadow = false; return m; };

// ===================== street (x = 2000) =====================
export const ZX = 2000;
const st = group(scene, [ZX, 0, 0]); sets.zstreet = st;
setInfo.zstreet = { center: [ZX, 0, -8], bg: '#131922', night: true };
{
  noShadow(mesh(new THREE.PlaneGeometry(260, 320), '#2b2e35', st, [0, 0, -60], [1, 1, 1], [-Math.PI / 2, 0, 0]));
  for (const s of [-1, 1]) mesh(rbox(7, 0.35, 260, 0.1), '#474a52', st, [s * 11, 0.17, -60]);
  for (let i = 0; i < 14; i++) noShadow(mesh(new THREE.PlaneGeometry(0.5, 4), '#b9b9a8', st, [0, 0.02, 10 - i * 9], [1, 1, 1], [-Math.PI / 2, 0, 0]));
  const cols = ['#5d3f36', '#4a4f5a', '#6a5a48', '#3f4650', '#584038', '#4d5560'];
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const h = 20 + hash(i + (s > 0 ? 10 : 0)) * 14, z = 14 - i * 16, b = group(st, [s * 22, 0, z]);
    mesh(rbox(15, h, 15.6, 0.1), cols[(i + (s > 0 ? 3 : 0)) % 6], b, [0, h / 2, 0]);
    for (let fl = 0; fl < Math.floor(h / 5.5); fl++) for (let k = 0; k < 3; k++) {
      const lit = hash(i * 7 + fl * 3 + k + s) > 0.9, wz = -5 + k * 5, wy = 4.2 + fl * 5.4;
      noShadow(mesh(new THREE.PlaneGeometry(2.4, 3.2), lit ? mat('#ffcf7a', { emissive: '#ffb040', emissiveIntensity: 1.4 }) : '#0e1218', b, [-s * 7.53, wy, wz], [1, 1, 1], [0, -s * Math.PI / 2, 0]));
      if (!lit && hash(i + fl + k * 5) > 0.55) for (const r of [-0.3, 0.25]) mesh(rbox(0.12, 0.5, 3.0, 0.03), '#6a4a2e', b, [-s * 7.6, wy + r * 3, wz], [1, 1, 1], [r, 0, 0]);
    }
  }
  const sign = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#b3202a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3ead8'; g.font = '900 78px sans-serif'; g.textAlign = 'center'; g.fillText('MINI MAR  ET', w / 2, 92); });
  mesh(new THREE.PlaneGeometry(10, 2.4), new THREE.MeshStandardMaterial({ map: sign, roughness: 0.8 }), st, [-14.4, 8.2, -2], [1, 1, 1], [0.05, Math.PI / 2, 0.03]);
  mesh(rbox(0.3, 6.4, 9, 0.05), '#0b0e12', st, [-14.4, 3.4, -2]);
  const car = group(st, [5.2, 0, -7]); car.rotation.y = 0.35;
  mesh(rbox(4.4, 1.5, 9.4, 0.5), '#8f2d25', car, [0, 1.45, 0]); mesh(rbox(4.0, 1.5, 4.8, 0.5), '#7a2520', car, [0, 2.85, -0.4]);
  mesh(rbox(3.7, 1.0, 0.1, 0.05), '#0e1218', car, [0, 2.9, 2.03]);
  for (const [x, z] of [[-2.2, 2.9], [2.2, 2.9], [-2.2, -2.9], [2.2, -2.9]]) mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.6, 20), '#15171b', car, [x, 0.95, z], [1, 1, 1], [0, 0, Math.PI / 2]);
  mesh(rbox(0.15, 1.5, 2.6, 0.05), '#8f2d25', car, [-3.1, 1.6, 0.9], [1, 1, 1], [0, -0.9, 0]);
  for (const x of [-1.5, 1.5]) mesh(sph(0.3), mat('#fff3c4', { emissive: '#ffe08a', emissiveIntensity: 1.5 }), car, [x, 1.5, 4.72], [1, 0.7, 0.3]);
  mesh(new THREE.CylinderGeometry(0.16, 0.22, 14, 10), '#22262c', st, [-8.2, 7, -16]); mesh(rbox(3.2, 0.25, 0.4, 0.1), '#22262c', st, [-6.8, 13.9, -16]);
  mesh(rbox(1.3, 0.3, 0.7, 0.1), mat('#fff0c0', { emissive: '#ffd98a', emissiveIntensity: 2.2 }), st, [-5.6, 13.7, -16]);
  for (let i = 0; i < 12; i++) noShadow(mesh(new THREE.PlaneGeometry(0.9, 1.2), '#c9c7bd', st, [(hash(i) - 0.5) * 16, 0.03 + i * 0.001, 6 - hash(i + 4) * 40], [1, 1, 1], [-Math.PI / 2, 0, hash(i + 8) * 6]));
  for (const [x, z] of [[9.2, 2], [9.8, -20], [-9.4, -9]]) mesh(new THREE.CylinderGeometry(0.9, 0.8, 2.6, 14), '#2f4a3a', st, [x, 1.6, z]);
  for (const [x, z, r] of [[1.2, 1, 1.6], [-3.4, -11, 2.2], [2.6, -19, 1.4], [-1, 6.5, 0.9]]) noShadow(mesh(new THREE.CircleGeometry(r, 20), '#b3202a', st, [x, 0.04, z], [1, 0.7, 1], [-Math.PI / 2, 0, 0]));
  noShadow(mesh(sph(13, 32, 20), basic('#e8ecf0', { fog: false }), st, [9, 47, -170]));
  mesh(rbox(60, 30, 10, 0.1), '#3a3f48', st, [0, 15, -112]);
  mesh(new THREE.CylinderGeometry(4, 4, 6, 12), '#2c3038', st, [-12, 36, -112]); for (const x of [-15, -9]) mesh(rbox(0.5, 6, 0.5, 0.1), '#2c3038', st, [x, 31, -112]);
}
const lamp = new THREE.PointLight(0xffd9a0, 0, 46, 1.2); lamp.position.set(ZX - 5.6, 13, -16); scene.add(lamp);

// window boards right in front of the lens (peeking out through a gap)
const slats = group(scene);
{
  const wood = basic('#241a10', { fog: false }), edge = basic('#4a3622', { fog: false });
  for (const [y, h, r] of [[0.63, 0.66, 0.035], [-0.5, 0.76, -0.03]]) {
    noShadow(mesh(new THREE.PlaneGeometry(1.8, h), wood, slats, [0, y, -1.5], [1, 1, 1], [0, 0, r]));
    noShadow(mesh(new THREE.PlaneGeometry(1.8, 0.018), edge, slats, [0, y - Math.sign(y) * h / 2, -1.49], [1, 1, 1], [0, 0, r]));
  }
}
addExtra('slats', slats);

// ===================== cast =====================
export const brian = new Character({ sweater: '#4b5d3a', pants: '#3a3d46', hair: '#3a2a1e', hairCover: 1.25, shoes: '#3a3530' }); allChars.push(brian);
mesh(rbox(1.7, 2.0, 0.8, 0.25), '#8a6a34', brian.torso, [0, -0.95, -0.95]);
{ const bat = group(brian.arms[0].sh, [0, -1.85, 0.1]); mesh(new THREE.CylinderGeometry(0.11, 0.22, 4.0, 12), '#c9a26a', bat, [0, -1.7, 0.2], [1, 1, 1], [0.25, 0, 0]); }

export const maya = new Character({ sweater: '#b08a2e', pants: '#2f3d55', hair: '#1c1512', hairCover: 1.3, bun: true, irisColor: '#3a2a1a', shoes: '#4a2a2a' }); allChars.push(maya);
mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.75, 18), '#5a1418', maya.arms[1].sh, [0, -1.05, 0]);          // the sleeve she keeps hiding
mesh(sph(0.2), '#7a1a1e', maya.arms[1].sh, [0.1, -1.5, 0.22], [1, 1.4, 0.5]);
mesh(sph(0.16), '#3a2a22', maya.head, [-0.5, -0.3, 0.8], [1.6, 0.8, 0.3]);                                    // dirt on her cheek

export const zs = [];
const zc = [['#4a5560', '#2e3238', '#2a2018'], ['#6a4a3a', '#33303a', '#5a3a22'], ['#3d4a3a', '#2b2b30', '#1a1410'], ['#74747e', '#3a3540', '#6a4a2a'], ['#5a3a4a', '#2e3238', '#2a1e16'], ['#b9b4a6', '#3a3d46', '#3a2a1e'], ['#31465e', '#2b2b30', '#8a6a3a']];
const zp = [[-3.4, -8], [1.6, -11], [5.0, -13.5], [-6.0, -15], [-0.8, -17], [3.4, -20], [-4.2, -22], [6.4, -24], [0.6, -26], [-6.6, -29], [3.8, -31], [-1.8, -34], [5.6, -37], [-4.6, -40], [1.8, -43], [-7.2, -46], [7.0, -48], [-2.6, -51]];
zp.forEach((_, i) => {
  const [sw, pa, ha] = zc[i % zc.length];
  const z = new Character({ skin: '#8d9f8a', nose: '#76897a', sweater: sw, pants: pa, hair: ha, hairCover: 0.85 + hash(i) * 0.45, irisColor: '#eef2ea', shoes: '#2a2a2e' });
  allChars.push(z); zs.push(z);
  for (const e of z.eyes) noShadow(mesh(sph(0.34), '#2c382f', e.g, [0, 0, -0.02], [1, 1.05, 0.3]));
  mesh(sph(0.34), '#b3202a', z.torso, [(hash(i + 3) - 0.5) * 1.0, -0.7 - hash(i + 5) * 0.8, 0.62], [1.3, 1, 0.25]);
  mesh(sph(0.22), '#b3202a', z.head, [(hash(i + 7) - 0.5) * 0.5, -0.66, 0.72], [1.5, 0.9, 0.3]);
});
// shamble the horde up the street. pack: 1 = spread down the road, <1 = bunched up near the house
export function horde(lt, { n = zs.length, pack = 1, adv = 0, speed = 0.6, xs = 1, face = 0 } = {}) {
  zs.forEach((z, i) => {
    if (i >= n) { z.root.visible = false; return; }
    const [x, zz] = zp[i], t = lt + i * 0.7;
    z.root.position.set(ZX + x * xs + Math.sin(t * 0.8) * 0.3, 0, zz * pack - 4 + adv + lt * speed); z.root.rotation.y = face + (hash(i + 2) - 0.5) * 0.5;
    z.walk(t * 0.45, 1, 0.3);
    z.arm(0, 1.25 + Math.sin(t * 1.3) * 0.15, 0.15); z.arm(1, i % 3 ? 1.45 : 0.4, 0.1);
    z.body.rotation.z = (hash(i) - 0.5) * 0.3; z.head.rotation.z = (hash(i + 9) - 0.5) * 0.8; z.head.rotation.x = 0.15;
    z.face({ lid: 0.05, brow: -0.7, mouth: 1.0, look: [0, 0] });
  });
}
export function street(chars = [], show = [], bright = 1) {
  stage({ set: 'zstreet', chars: [...chars, ...zs], show });
  scene.fog = new THREE.Fog('#1a2230', 26, 150); scene.background = new THREE.Color('#1a2230');
  const b = (STYLE === 'noir' ? 2.3 : STYLE === 'vhs' ? 1.5 : 1.25) * bright;
  hemi.intensity = 0.6 * b; sun.intensity = 1.7 * b; sun.color.set('#b9ccff');
  sun.position.set(ZX + 10, 30, -60); sun.target.position.set(ZX, 0, 0);
  lamp.intensity = 170; cracks(0); torch.intensity = 0; lantern.intensity = 0; moonL.intensity = 0; kglow.intensity = 0;
}
export function lampFlicker(lt) { lamp.intensity = 170 * (0.8 + 0.2 * Math.sin(lt * 31) * Math.sin(lt * 7)); }

// ===================== the house =====================
const wallTex = (c1, c2) => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 13, 0, 5, h); g.fillStyle = 'rgba(0,0,0,0.16)'; for (let i = 0; i < 40; i++) g.fillRect(hash(i) * w, hash(i + 3) * h, 8 + hash(i + 5) * 30, 3 + hash(i + 7) * 22); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const floorTex = (() => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a4634'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#52402f' : '#604b38'; g.fillRect(i * 32, 0, 30, h); g.fillStyle = '#2e2218'; g.fillRect(i * 32 + 30, 0, 2, h); g.fillRect(i * 32, (hash(i) * h) | 0, 30, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; })();
const wallM = (rx, ry, c1 = '#69705f', c2 = '#5d6455') => { const t = wallTex(c1, c2); t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); };
const woodM = () => new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.9 });
function boardedWindow(parent, x, y, z, w = 5.0, h = 4.6) {
  mesh(rbox(w, h, 0.3, 0.08), '#cfcabb', parent, [x, y, z + 0.05]);
  noShadow(mesh(new THREE.PlaneGeometry(w - 0.6, h - 0.6), basic('#6f8fc8'), parent, [x, y, z + 0.22]));
  [[1.35, 0.06], [0.35, -0.05], [-0.6, 0.03], [-1.45, -0.07]].forEach(([dy, r], i) => mesh(rbox(w + 0.8, 0.82, 0.16, 0.04), i % 2 ? '#5c432a' : '#6a4d30', parent, [x + (i % 2 ? 0.1 : -0.1), y + dy, z + 0.4], [1, 1, 1], [0, 0, r]));
}
function makeDoor(parent, x, z, col = '#786e5c') {     // hinge on the left edge; swing(a) opens it towards +z
  mesh(rbox(4.3, 8.1, 0.3, 0.06), '#2c2722', parent, [x, 4.0, z + 0.03]);
  noShadow(mesh(new THREE.PlaneGeometry(3.6, 7.6), basic('#020203'), parent, [x, 3.8, z + 0.2]));
  const g = group(parent, [x - 1.8, 0, z + 0.3]);
  mesh(rbox(3.6, 7.6, 0.22, 0.05), col, g, [1.8, 3.8, 0]);
  for (const y of [5.6, 2.1]) mesh(rbox(2.6, 2.7, 0.06, 0.03), '#6c6352', g, [1.8, y, 0.12]);
  const handle = group(g, [3.2, 4.3, 0.14]);
  mesh(sph(0.2), mat('#b9b39a', { metalness: 0.7, roughness: 0.3 }), handle, [0, 0, 0.05], [1, 1, 0.6]);
  mesh(rbox(0.95, 0.17, 0.17, 0.06), mat('#b9b39a', { metalness: 0.7, roughness: 0.3 }), handle, [-0.38, 0, 0.2]);
  return { g, handle, swing: a => { g.rotation.y = -a; } };
}

// ---- bedroom (x = 2200): door at x = -3.6 and boarded window at x = 4.6 on the back wall (z = -8)
export const HX = 2200;
const bed = group(scene, [HX, 0, 0]); sets.zbed = bed; setInfo.zbed = { center: [HX, 0, 0], bg: '#050608' };
noShadow(mesh(new THREE.PlaneGeometry(26, 26), woodM(), bed, [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0]));
noShadow(mesh(new THREE.PlaneGeometry(26, 13), wallM(8, 4), bed, [0, 6.5, -8]));
noShadow(mesh(new THREE.PlaneGeometry(26, 13), wallM(8, 4), bed, [-11, 6.5, 2], [1, 1, 1], [0, Math.PI / 2, 0]));
noShadow(mesh(new THREE.PlaneGeometry(26, 13), wallM(8, 4), bed, [11, 6.5, 2], [1, 1, 1], [0, -Math.PI / 2, 0]));
mesh(rbox(26, 0.7, 0.2, 0.05), '#3a3228', bed, [0, 0.35, -7.9]);
export const bdoor = makeDoor(bed, -3.6, -8);
// torchlight leaking round the door from the landing (cracks.material.opacity)
const crackM = basic('#fff2cc', { transparent: true, opacity: 0 });
for (const [x, y, w, h] of [[-1.72, 3.8, 0.15, 7.7], [-3.6, 7.66, 3.8, 0.13], [-3.6, 0.06, 3.6, 0.1]]) noShadow(mesh(new THREE.PlaneGeometry(w, h), crackM, bed, [x, y, -7.44]));
const crackL = new THREE.PointLight(0xffd9a0, 0, 18, 1.2); crackL.position.set(HX - 1.5, 5.6, -6.9); scene.add(crackL);
export function cracks(a) { crackM.opacity = clamp(a); crackL.intensity = 26 * clamp(a); }
boardedWindow(bed, 4.6, 6.2, -8);
// tally marks: six days in this room
{
  const t = canvasTex(256, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(20,16,12,0.9)'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40 + i * 26, 34 + hash(i) * 8); g.lineTo(44 + i * 26, 124 - hash(i + 2) * 8); g.stroke(); } g.beginPath(); g.moveTo(22, 108); g.lineTo(142, 46); g.stroke(); g.beginPath(); g.moveTo(182, 36); g.lineTo(186, 122); g.stroke(); });
  noShadow(mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshBasicMaterial({ map: t, transparent: true }), bed, [0.3, 5.0, -7.96]));
}
// mattress, sleeping bag, lantern, empty tins
mesh(rbox(5.4, 0.9, 9, 0.35), '#8d887d', bed, [7.2, 0.45, -2.6]); mesh(rbox(4.6, 0.6, 5.6, 0.3), '#33503f', bed, [7.2, 1.1, -1.4]); mesh(rbox(3.0, 0.6, 1.6, 0.3), '#c9c4b6', bed, [7.2, 1.2, -6.0]);
const lanternG = group(bed, [1.0, 0, -5.2]);
mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.35, 16), '#2a2d30', lanternG, [0, 0.18, 0]); mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 16), mat('#ffe9b0', { emissive: '#ffc860', emissiveIntensity: 2.6 }), lanternG, [0, 0.75, 0]); mesh(new THREE.CylinderGeometry(0.2, 0.45, 0.3, 16), '#2a2d30', lanternG, [0, 1.3, 0]);
const tinM = mat('#a9adb0', { metalness: 0.75, roughness: 0.35 });
const TINS = [[-0.9, -5.6, 0.4, 1], [-0.2, -4.4, 1.9, 1], [2.3, -4.7, 0.9, 1], [2.9, -5.9, 2.6, 1], [0.4, -6.6, 0, 0], [1.9, -6.5, 0, 0], [3.4, -4.0, 1.2, 1]];
TINS.forEach(([x, z, r, down], i) => {
  const t = group(bed, [x, down ? 0.36 : 0.5, z]); if (down) t.rotation.set(0, r, Math.PI / 2);
  mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.0, 16), tinM, t); mesh(new THREE.CylinderGeometry(0.365, 0.365, 0.62, 16), ['#a3342c', '#3f6a8a', '#c7a23a', '#4a7a4a'][i % 4], t);
  noShadow(mesh(new THREE.CircleGeometry(0.3, 14), '#1a1a1c', t, [0, 0.505, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]));
});
mesh(cap(0.3, 1.2), mat('#bcd3dc', { transparent: true, opacity: 0.55, roughness: 0.1 }), bed, [-1.6, 0.32, -4.6], [1, 1, 1], [0, 0.5, Math.PI / 2]);
// barricade: a chest of drawers shoved against the door (slide it away with dresser.position)
export const dresser = group(bed, [-3.6, 0, -6.6]);
mesh(rbox(4.0, 3.7, 1.7, 0.12), '#5b4631', dresser, [0, 1.85, 0]);
for (const y of [0.75, 1.85, 2.95]) { mesh(rbox(3.6, 0.9, 0.1, 0.04), '#6a5238', dresser, [0, y, 0.86]); for (const x of [-1, 1]) mesh(sph(0.11), '#c9b98a', dresser, [x, y, 0.95]); }
const lantern = new THREE.PointLight(0xffc070, 0, 30, 1.9); lantern.position.set(HX + 1.0, 1.4, -5.0); scene.add(lantern);
const moonL = new THREE.PointLight(0x8fb0ff, 0, 26, 1.2); moonL.position.set(HX + 4.6, 6.2, -5.6); scene.add(moonL);
// camcorder light: follows the lens (set by hcam)
const torch = new THREE.SpotLight(0xfff0dc, 0, 80, 0.4, 0.85, 0.6); scene.add(torch); scene.add(torch.target);

export function bedroom(chars = [brian], { barricade = true, open = 0, torchI = 1, lanternI = 55 } = {}) {
  stage({ set: 'zbed', chars });
  mood({ fog: null, hemiI: 0.05, sunI: 0, exposure: 1.0, bg: '#050608' }); scene.environmentIntensity = 0.03;
  lantern.intensity = lanternI; moonL.intensity = 14; moonL.position.set(HX + 4.6, 6.2, -5.6); torch.intensity = torchI * 9; lamp.intensity = 0; kglow.intensity = 0;
  dresser.position.set(barricade ? -3.6 : -7.6, 0, barricade ? -6.6 : -6.3); dresser.rotation.y = barricade ? 0 : 0.5;
  bdoor.swing(open); bdoor.handle.rotation.z = 0; cracks(0);
}

// ---- stairs + downstairs hall (x = 2300): landing at y = 7.5, ten steps down towards -z, kitchen doorway bottom-left
export const SX = 2300;
const sta = group(scene, [SX, 0, 0]); sets.zstairs = sta; setInfo.zstairs = { center: [SX, 0, -8], bg: '#030405' };
mesh(rbox(5.4, 7.5, 7, 0.05), '#4f3f30', sta, [0, 3.75, 3.5]);
for (let i = 0; i < 9; i++) { const h = 7.5 - (i + 1) * 0.75; mesh(rbox(5.4, h, 1.02, 0.03), i % 2 ? '#5a4836' : '#52412f', sta, [0, h / 2, -i - 0.5]); mesh(rbox(5.4, 0.12, 0.14, 0.03), '#2a2018', sta, [0, h, -i - 0.04]); }
noShadow(mesh(new THREE.PlaneGeometry(24, 22), woodM(), sta, [-3, 0, -19], [1, 1, 1], [-Math.PI / 2, 0, 0]));
noShadow(mesh(new THREE.PlaneGeometry(36, 22), wallM(10, 6), sta, [2.7, 9, -10], [1, 1, 1], [0, -Math.PI / 2, 0]));           // right wall
noShadow(mesh(new THREE.PlaneGeometry(21, 22), wallM(6, 6), sta, [-2.7, 9, -2.5], [1, 1, 1], [0, Math.PI / 2, 0]));           // left wall down to the doorway
noShadow(mesh(new THREE.PlaneGeometry(10, 22), wallM(3, 6), sta, [-2.7, 9, -23], [1, 1, 1], [0, Math.PI / 2, 0]));
noShadow(mesh(new THREE.PlaneGeometry(5, 14), wallM(2, 4), sta, [-2.7, 15, -15.5], [1, 1, 1], [0, Math.PI / 2, 0]));          // above the doorway
mesh(rbox(0.3, 8.2, 0.4, 0.05), '#2c2722', sta, [-2.65, 4.1, -13.1]); mesh(rbox(0.3, 8.2, 0.4, 0.05), '#2c2722', sta, [-2.65, 4.1, -17.9]); mesh(rbox(0.3, 0.4, 5.2, 0.05), '#2c2722', sta, [-2.65, 8.2, -15.5]);
noShadow(mesh(new THREE.PlaneGeometry(14, 22), wallM(4, 6), sta, [-4, 9, -28]));                                              // end of the hall
const fdoor = makeDoor(sta, 0, -28, '#3d4a44');
for (const [y, r] of [[5.4, 0.1], [3.2, -0.12], [1.5, 0.05]]) mesh(rbox(4.8, 0.7, 0.16, 0.04), '#6a4d30', sta, [0, y, -27.4], [1, 1, 1], [0, 0, r]);
mesh(new THREE.CylinderGeometry(0.09, 0.09, 12.4, 10), '#2a2018', sta, [2.45, 6.8, -4.4], [1, 1, 1], [Math.atan2(7.5, 10) + Math.PI / 2, 0, 0]);   // handrail
for (let i = 0; i < 4; i++) noShadow(mesh(new THREE.PlaneGeometry(1.5, 2.0), basic(['#2a2d2a', '#33302a', '#262a30', '#2f2a2a'][i]), sta, [2.66, 9.6 - i * 1.9, -1.5 - i * 2.6], [1, 1, 1], [0, -Math.PI / 2, (hash(i) - 0.5) * 0.3]));   // crooked family photos
noShadow(mesh(new THREE.PlaneGeometry(10, 22), wallM(3, 6, '#6a6a5e', '#5e5e54'), sta, [-12, 9, -15.5], [1, 1, 1], [0, Math.PI / 2, 0]));   // kitchen far wall, seen through the doorway
const kglow = new THREE.PointLight(0xffd9a0, 0, 30, 1.3); kglow.position.set(SX - 6, 3.4, -15.5); scene.add(kglow);
export function stairs(chars = [brian], { torchI = 1, glow = 40 } = {}) {
  stage({ set: 'zstairs', chars });
  mood({ fog: '#030405', near: 16, far: 64, hemiI: 0.04, sunI: 0, exposure: 1.0, bg: '#030405' }); scene.environmentIntensity = 0.03;
  cracks(0); torch.intensity = torchI * 22; kglow.intensity = glow; lantern.intensity = 0; moonL.intensity = 0; lamp.intensity = 0;
  kglow.position.set(SX - 6, 3.4, -15.5);
}
export const stepY = i => 7.5 - (i + 1) * 0.75;      // tread height of step i (0 = first step down), z = -i - 0.5
export function glowAt(x, y, z, i) { kglow.position.set(x, y, z); kglow.intensity = i; }

// ---- kitchen (x = 2400): counter + raided cupboards on the back wall (z = -6), boarded window on the right
export const KX = 2400;
const kit = group(scene, [KX, 0, 0]); sets.zkitch = kit; setInfo.zkitch = { center: [KX, 0, 0], bg: '#040506' };
{
  const tt = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#7b7f78'; g.fillRect(0, 0, w, h); g.fillStyle = '#5f635c'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(7, 7);
  noShadow(mesh(new THREE.PlaneGeometry(28, 28), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.6 }), kit, [0, 0, 4], [1, 1, 1], [-Math.PI / 2, 0, 0]));
  noShadow(mesh(new THREE.PlaneGeometry(28, 13), wallM(8, 4, '#757568', '#69695d'), kit, [0, 6.5, -6]));
  noShadow(mesh(new THREE.PlaneGeometry(28, 13), wallM(8, 4, '#757568', '#69695d'), kit, [-12, 6.5, 4], [1, 1, 1], [0, Math.PI / 2, 0]));
  noShadow(mesh(new THREE.PlaneGeometry(28, 13), wallM(8, 4, '#757568', '#69695d'), kit, [12, 6.5, 4], [1, 1, 1], [0, -Math.PI / 2, 0]));
  mesh(rbox(15, 3.4, 2.4, 0.08), '#4c443a', kit, [-2.5, 1.7, -4.8]); mesh(rbox(15.3, 0.26, 2.7, 0.06), '#8f897c', kit, [-2.5, 3.52, -4.75]);
  for (let i = 0; i < 4; i++) { mesh(rbox(3.3, 2.6, 0.08, 0.03), '#5a5145', kit, [-8.1 + i * 3.7, 1.75, -3.57]); mesh(rbox(0.9, 0.12, 0.12, 0.04), '#b9b39a', kit, [-8.1 + i * 3.7, 2.75, -3.48]); }
  // wall cupboards: dark insides, doors hanging open, almost nothing left
  for (let i = 0; i < 3; i++) {
    const cx = -6.4 + i * 3.9, c = group(kit, [cx, 7.7, -5.25]);
    mesh(rbox(3.6, 3.4, 1.5, 0.05), '#4c443a', c); noShadow(mesh(new THREE.PlaneGeometry(3.3, 3.1), basic('#0c0a08'), c, [0, 0, 0.76]));
    mesh(rbox(3.3, 0.1, 0.3, 0.02), '#3a342c', c, [0, -0.1, 0.8]);
    for (const s of [-1, 1]) { const d = group(c, [s * 1.75, 0, 0.78]); const a = [1.9, 1.3, 2.2, 0.0, 1.6, 2.0][i * 2 + (s > 0 ? 1 : 0)]; d.rotation.y = -s * a; mesh(rbox(1.7, 3.3, 0.1, 0.03), '#6f6452', d, [-s * 0.85, 0, 0]); mesh(sph(0.09), '#b9b39a', d, [-s * 1.5, -1.1, 0.1]); }
  }
  for (const [x, c] of [[-6.9, '#a3342c'], [-1.9, '#3f6a8a']]) { const t = group(kit, [x, 8.15, -4.4]); mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.85, 14), tinM, t); mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.5, 14), c, t); }
  for (const [x, z, r] of [[-4.6, -4.6, 0.6], [-0.6, -4.9, 2.2]]) { const t = group(kit, [x, 3.96, z]); t.rotation.set(0, r, Math.PI / 2); mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.85, 14), tinM, t); }
  mesh(rbox(2.6, 0.3, 1.7, 0.1), '#9aa0a3', kit, [-8.4, 3.6, -4.7]);       // sink
  boardedWindow(kit, 7.6, 6.4, -6, 4.6, 4.2);
  mesh(rbox(5.6, 0.3, 3.6, 0.1), '#5b4631', kit, [5.6, 3.3, 3.2]); for (const [x, z] of [[-2.5, -1.5], [2.5, -1.5], [-2.5, 1.5], [2.5, 1.5]]) mesh(rbox(0.3, 3.2, 0.3, 0.05), '#4c3a28', kit, [5.6 + x, 1.6, 3.2 + z]);   // table
}
export function kitchen(chars = [brian, maya], { torchI = 1 } = {}) {
  stage({ set: 'zkitch', chars });
  mood({ fog: null, hemiI: 0.05, sunI: 0, exposure: 1.0, bg: '#040506' }); scene.environmentIntensity = 0.03;
  cracks(0); torch.intensity = torchI * 10; moonL.intensity = 10; moonL.position.set(KX + 7.6, 6.4, -3.8);
  lantern.intensity = 0; lamp.intensity = 0; kglow.intensity = 0;
}

// ===================== camera =====================
// hand-held: a little wander + breathing; the camcorder light rides on the lens. amt 0 = locked off.
export function hcam(pos, look, fov, t, amt = 1) {
  const n = (f, p) => Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 2.3 + p * 1.7) * 0.4;
  const p = [pos[0] + n(1.3, 0) * 0.14 * amt, pos[1] + n(1.7, 2) * 0.1 * amt + Math.sin(t * 8) * 0.02 * amt, pos[2] + n(1.1, 4) * 0.1 * amt];
  const l = [look[0] + n(1.9, 1) * 0.22 * amt, look[1] + n(2.3, 3) * 0.18 * amt, look[2]];
  cam(p, l, fov);
  torch.position.set(p[0] + 0.3, p[1] + 0.4, p[2]); torch.target.position.set(l[0], l[1], l[2]);
  if (slats.visible) { slats.position.copy(camera.position); slats.quaternion.copy(camera.quaternion); }
}
export const whip = (lt, at = 0, dur = 0.28, amt = 3) => { const k = (lt - at) / dur; return k > 0 && k < 1 ? Math.sin(k * Math.PI) * amt * (hash(Math.floor(lt * 30)) - 0.5) * 2 : 0; };

// ===================== overlays =====================
// the vote: two boxes + "comment A or B". Captions move up to y = 770 while this is on screen (see choiceCaps).
export const choice = (A, B, head, tA = 0, tB = 0.9) => ({ type: 'custom', draw: (c, age) => {
  c.textBaseline = 'middle';
  c.font = FONT(30, 800); c.textAlign = 'left'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 10; c.fillText(head, 64, 180); c.shadowBlur = 0;
  [[A, 'A', 880], [B, 'B', 972]].forEach(([txt, L, y], i) => {
    const k = backOut(clamp((age - (i ? tB : tA)) / 0.3)); if (k <= 0) return;
    c.save(); c.translate(316, y); c.scale(k, k); c.translate(-316, -y);
    c.fillStyle = 'rgba(10,12,16,0.88)'; c.beginPath(); c.roundRect(56, y - 38, 520, 76, 12); c.fill();
    c.strokeStyle = '#f3ead8'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#b3202a'; c.beginPath(); c.roundRect(64, y - 30, 60, 60, 8); c.fill();
    c.fillStyle = '#fff'; c.font = FONT(38); c.textAlign = 'center'; c.fillText(L, 94, y + 2);
    c.textAlign = 'left'; c.font = FONT(txt.length > 18 ? 28 : 32, 800); c.fillText(txt, 142, y + 2);
    c.restore();
  });
  if (age > tB + 0.8) { c.font = FONT(26, 800); c.textAlign = 'left'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 8; c.fillText('COMMENT  A  OR  B  ↓', 64, 1046); c.shadowBlur = 0; }
} });
export const capsUp = () => { window.THEME.capY = 770; };
export const capsDown = () => { window.THEME.capY = 880; };
// series title / small top-left header
export const header = (text) => ({ type: 'custom', draw: (c) => { c.textBaseline = 'middle'; c.font = FONT(30, 800); c.textAlign = 'left'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 10; c.fillText(text, 64, 180); c.shadowBlur = 0; } });
export const title = (big, small, at = 0, until = 99) => ({ type: 'custom', draw: (c, age) => {
  if (age < at || age > until) return;
  const k = clamp((age - at) / 0.25) * clamp((until - age) / 0.25);
  c.save(); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = FONT(104); c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.strokeText(big, 360, 430); c.fillStyle = '#f3ead8'; c.fillText(big, 360, 430);
  c.font = FONT(30, 800); const w = c.measureText(small).width + 44;
  c.fillStyle = '#b3202a'; c.beginPath(); c.roundRect(360 - w / 2, 506, w, 56, 10); c.fill(); c.fillStyle = '#fff'; c.fillText(small, 360, 536);
  c.restore();
} });
// "you chose" stamp for the follow-up episodes
export const chose = (L, text, at = 0.2, until = 99) => ({ type: 'custom', draw: (c, age) => {
  if (age < at || age > until) return;
  const k = backOut(clamp((age - at) / 0.3)) * clamp((until - age) / 0.2);
  c.save(); c.translate(360, 420); c.scale(k, k); c.textBaseline = 'middle';
  c.font = FONT(30, 800); c.textAlign = 'center'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 10; c.fillText('THE COMMENTS CHOSE', 0, -70); c.shadowBlur = 0;
  c.font = FONT(34, 800); const w = Math.max(360, c.measureText(text).width + 150);
  c.fillStyle = 'rgba(10,12,16,0.9)'; c.beginPath(); c.roundRect(-w / 2, -40, w, 80, 12); c.fill(); c.strokeStyle = '#f3ead8'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#b3202a'; c.beginPath(); c.roundRect(-w / 2 + 8, -32, 64, 64, 8); c.fill();
  c.fillStyle = '#fff'; c.font = FONT(40); c.fillText(L, -w / 2 + 40, 2); c.font = FONT(34, 800); c.textAlign = 'left'; c.fillText(text, -w / 2 + 92, 2);
  c.restore();
} });
export { blackFade, torch, lantern, moonL, lamp, slats };
