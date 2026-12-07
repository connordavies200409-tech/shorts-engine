import * as E from '../engine.js';
import { makeYou, mood, warmMood, vignette, grain, lightning, blackFade, tint, bigText, badge, std, makeDog } from './hkit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, sets, setInfo, scene, hemi, sun,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, Character, allChars } = E;

// ---------- bedroom (x = 1800) ----------
const RX = 1800;
const bed = group(scene, [RX, 0, 0]); sets.bedr = bed;
setInfo.bedr = { center: [RX, 0, 0], bg: '#0a0c12' };
mesh(new THREE.PlaneGeometry(40, 40), '#4a4258', bed, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]).castShadow = false;
mesh(new THREE.PlaneGeometry(40, 20), '#6a6480', bed, [0, 10, -6]).castShadow = false;
mesh(new THREE.PlaneGeometry(40, 20), '#625c78', bed, [-8, 10, 0], [1, 1, 1], [0, Math.PI / 2, 0]).castShadow = false;
// bed frame with a dark gap underneath
mesh(rbox(5.4, 0.4, 9.2, 0.1), '#3a2a22', bed, [0, 1.9, -1.2]);
for (const [x, z] of [[-2.5, -5.6], [2.5, -5.6], [-2.5, 3.2], [2.5, 3.2]]) mesh(rbox(0.3, 1.9, 0.3, 0.05), '#3a2a22', bed, [x, 0.95, z]);
mesh(rbox(5.6, 4.4, 0.4, 0.15), '#3a2a22', bed, [0, 2.2, -5.9]);
mesh(rbox(5.2, 0.7, 8.8, 0.3), '#e6e2ee', bed, [0, 2.45, -1.2]);
mesh(rbox(3.2, 0.7, 1.6, 0.35), '#ffffff', bed, [0, 3.0, -4.6]);
const duvet = mesh(rbox(5.3, 0.6, 6.0, 0.3), '#2f4a7a', bed, [0, 3.0, 0.2]);
mesh(rbox(5.3, 1.6, 0.06, 0.03), '#0b0b10', bed, [0, 0.95, 3.35]);        // shadow under the bed (front skirt gap)
const underDark = mesh(new THREE.BoxGeometry(5.0, 1.7, 8.8), new THREE.MeshBasicMaterial({ color: '#030305' }), bed, [0, 0.86, -1.2]);
underDark.castShadow = false;
// window with moon + curtains
const moonTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#0d1430'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8eeff'; g.beginPath(); g.arc(84, 40, 16, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 18; i++) g.fillRect(hash(i) * w, hash(i + 3) * h * 0.8, 1.5, 1.5); });
mesh(rbox(4, 3.6, 0.2, 0.1), '#d8d4e0', bed, [5.5, 6.5, -5.85]);
mesh(new THREE.PlaneGeometry(3.4, 3.0), new THREE.MeshBasicMaterial({ map: moonTex }), bed, [5.5, 6.5, -5.72]);
for (const s of [-1, 1]) mesh(rbox(0.9, 4.6, 0.2, 0.1), '#5a3a5a', bed, [5.5 + s * 2.3, 6.4, -5.6]);
const moon = new THREE.PointLight(0x9fb4ff, 0, 30, 1.2); moon.position.set(RX + 5.5, 7, -3); scene.add(moon);
// bedside clock
const clockC = document.createElement('canvas'); clockC.width = 256; clockC.height = 96;
const clockT = new THREE.CanvasTexture(clockC); clockT.colorSpace = THREE.SRGBColorSpace;
mesh(rbox(2.0, 2.0, 1.8, 0.1), '#3a2a22', bed, [-4.0, 1.0, -4.6]);
mesh(rbox(1.2, 0.6, 0.5, 0.1), '#111', bed, [-4.0, 2.3, -4.4]);
mesh(new THREE.PlaneGeometry(1.0, 0.4), new THREE.MeshBasicMaterial({ map: clockT }), bed, [-4.0, 2.3, -4.14]);
function setClock(t) { const g = clockC.getContext('2d'); if (clockC.dataset.t === t) return; g.fillStyle = '#050505'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#ff2a2a'; g.font = '900 70px Mont, sans-serif'; g.textAlign = 'center'; g.fillText(t, 128, 74); clockC.dataset.t = t; clockT.needsUpdate = true; }
// bedroom door (to the hallway/bathroom), ajar
const bdoor = group(bed, [-7.9, 0, -1]);
mesh(rbox(0.25, 7.4, 3.6, 0.05), '#d8d4e0', bdoor, [0, 3.7, 0]);
mesh(new THREE.PlaneGeometry(3.2, 7.0), new THREE.MeshBasicMaterial({ color: '#020203' }), bed, [-7.95, 3.5, -1], [1, 1, 1], [0, Math.PI / 2, 0]);
// eyes under the bed (ambiguous glint)
const glint = group(bed, [1.4, 0.8, 3.5]);
for (const s of [-1, 1]) mesh(sph(0.1), new THREE.MeshBasicMaterial({ color: '#d8e0e8' }), glint, [s * 0.22, 0, 0]);
addExtra('glint', glint);

// ---------- bathroom (x = 1900) ----------
const BX = 1900;
const bath = group(scene, [BX, 0, 0]); sets.bath = bath;
setInfo.bath = { center: [BX, 0, 0], bg: '#0a0c12' };
const tileTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c8d4d8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9aa8ae'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(8, 5);
const tileM = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.4 });
mesh(new THREE.PlaneGeometry(30, 30), '#8a949a', bath, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]).castShadow = false;
mesh(new THREE.PlaneGeometry(30, 20), tileM, bath, [0, 10, -5]).castShadow = false;
mesh(new THREE.PlaneGeometry(30, 20), tileM, bath, [-7, 10, 5], [1, 1, 1], [0, Math.PI / 2, 0]).castShadow = false;
// sink + tap + mirror
mesh(rbox(3.2, 0.6, 2.0, 0.25), '#f2f4f6', bath, [-2.5, 3.6, -4.0]);
mesh(rbox(0.8, 3.3, 0.8, 0.2), '#e8eaee', bath, [-2.5, 1.65, -4.2]);
const tap = group(bath, [-2.5, 4.0, -4.75]);
mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 12), mat('#c9ccd1', { metalness: 0.8, roughness: 0.2 }), tap, [0, 0.3, 0]);
mesh(cap(0.08, 0.6), mat('#c9ccd1', { metalness: 0.8, roughness: 0.2 }), tap, [0, 0.7, 0.35], [1, 1, 1], [Math.PI / 2, 0, 0]);
const mirrorTex = canvasTex(512, 384, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#5a6670'); gr.addColorStop(1, '#2e363e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(40, 0, 60, h);
});
const mirror = mesh(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshStandardMaterial({ map: mirrorTex, roughness: 0.15, metalness: 0.3 }), bath, [-2.5, 6.4, -4.93]);
const writingTex = canvasTex(512, 384, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,10,10,0.95)'; g.fillStyle = 'rgba(120,10,10,0.95)'; g.lineCap = 'round'; g.lineJoin = 'round';
  g.font = '900 66px "Comic Sans MS", Mont, sans-serif'; g.textAlign = 'center';
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.06);
  g.fillText('HUMANS', -4, -48); g.fillText('CAN LICK', 8, 24); g.fillText('TOO', -10, 96);
  g.restore();
  for (let i = 0; i < 9; i++) { const x = 90 + hash(i) * 340, y = 120 + hash(i + 2) * 120; g.fillRect(x, y, 5, 26 + hash(i + 5) * 60); }
});
const writing = mesh(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshBasicMaterial({ map: writingTex, transparent: true }), bath, [-2.5, 6.4, -4.91]);
writing.castShadow = false;
addExtra('writing', writing);
mesh(rbox(3.6, 2.8, 0.1, 0.05), '#d8d4e0', bath, [-2.5, 6.4, -5.0]);
// shower cubicle with glass door
const SH = [3.5, 0, -2.6];
const shower = group(bath, SH);
mesh(rbox(4, 0.3, 4, 0.05), '#f2f4f6', shower, [0, 0.15, 0]);
mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), mat('#c9ccd1', { metalness: 0.8 }), shower, [0, 8.4, -1.6], [1, 1, 1], [Math.PI / 2 - 0.4, 0, 0]);
mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.2, 16), mat('#c9ccd1', { metalness: 0.8 }), shower, [0, 8.1, -1.1]);
const glass = mesh(new THREE.BoxGeometry(4, 8.5, 0.08), mat('#cfe3ee', { transparent: true, opacity: 0.45, roughness: 0.05 }), shower, [0, 4.4, 2.0]);
glass.castShadow = false;
mesh(new THREE.BoxGeometry(0.08, 8.5, 4), mat('#cfe3ee', { transparent: true, opacity: 0.45, roughness: 0.05 }), shower, [-2.0, 4.4, 0]).castShadow = false;
mesh(rbox(0.12, 1.4, 0.12, 0.04), '#c9ccd1', shower, [-1.6, 4.4, 2.08]);
// water drops
const drops = [];
for (let i = 0; i < 3; i++) { const d0 = mesh(sph(0.07, 8, 6), mat('#bfe3ff', { transparent: true, opacity: 0.9 }), scene); drops.push(d0); }
addExtra('drop0', drops[0]); addExtra('drop1', drops[1]); addExtra('drop2', drops[2]);
function drip(t, x, y0, y1, z) { drops.forEach((m, i) => { const ph = (t * 1.6 + i / 3) % 1; m.visible = true; m.position.set(x, lerp(y0, y1, ph * ph), z); }); }
const bathLight = new THREE.PointLight(0xdfe8ff, 0, 30, 1.2); bathLight.position.set(BX, 9, 2); scene.add(bathLight);

// ---------- living room TV + front door: use the hall set at x = 60 ----------
const tv = group(scene);
mesh(rbox(5.2, 3.2, 0.4, 0.15), '#111', tv, [0, 0, 0]);
const tvTex = canvasTex(512, 300, (g, w, h) => {
  g.fillStyle = '#1a2a44'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c81e1e'; g.fillRect(0, h - 90, w, 90);
  g.fillStyle = '#fff'; g.font = '900 34px Mont, sans-serif'; g.fillText('BREAKING NEWS', 20, h - 50); g.font = '800 26px Mont, sans-serif'; g.fillText('DANGEROUS MAN ESCAPES', 20, h - 16);
  g.fillStyle = '#9aa8be'; g.beginPath(); g.arc(w / 2, 100, 50, 0, 7); g.fill(); g.fillRect(w / 2 - 80, 150, 160, 70);
  g.fillStyle = '#0a0a0a'; g.font = '900 60px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('?', w / 2, 122);
});
mesh(new THREE.PlaneGeometry(4.8, 2.8), new THREE.MeshBasicMaterial({ map: tvTex }), tv, [0, 0, 0.21]).castShadow = false;
addExtra('tv', tv);
const chain = group(sets.hallDoor, [1.0, 5.2, 0.3]);
for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12), mat('#c9ccd1', { metalness: 0.8 }), chain, [i * 0.16, -Math.sin(i / 5 * Math.PI) * 0.25, 0], [1, 1, 1], [0, i % 2 ? Math.PI / 2 : 0, 0]);

// ---------- you + the dog ----------
const you = makeYou({ sweater: '#7a6a9a', pants: '#5a5a7a', hair: '#4a3020', shoes: '#e8e4ee' });
const dog = makeDog({ color: '#8a5a2a', scale: 0.85 });
addExtra('dog', dog, () => { dog.userData.reset(); dog.position.set(0, 0, 0); dog.scale.setScalar(0.85); });
// your arm hanging off the side of the bed (prop, so it hangs properly)
const hang = group(bed, [2.75, 3.05, 1.6]);
mesh(cap(0.3, 1.3), '#7a6a9a', hang, [0, -0.85, 0]);
mesh(sph(0.26), E.SKIN, hang, [0, -1.85, 0], [0.9, 1.1, 0.8]);
addExtra('hang', hang, () => { hang.rotation.set(0, 0, 0); });
const tongue = mesh(sph(0.24, 14, 10), mat('#d86a7a', { roughness: 0.4 }), scene, [0, 0, 0], [0.7, 0.3, 1.2]);
addExtra('tongue', tongue);

// ---------- staging ----------
function bedroom(chars = [you], show = [], o = {}) {
  stage({ set: 'bedr', chars, show });
  mood({ fog: null, hemiI: 0.28, sunI: 0.12, exposure: 1.0, bg: '#0a0c12', ...o });
  E.setLight([RX, 0, 0]);
  moon.intensity = 20; bathLight.intensity = 0; setClock('00:00');
  drops.forEach(d => d.visible = false);
  you.arms[1].sh.visible = true;
}
function inBed() {
  you.root.position.set(RX, 3.0, 1.2); you.root.rotation.x = -Math.PI / 2;
  you.arm(0, 0.15, 0.1); you.arm(1, 0.15, 0.1);
}
function bathroom(chars = [], show = [], o = {}) {
  stage({ set: 'bath', chars, show });
  mood({ fog: null, hemiI: 0.4, sunI: 0.15, exposure: 1.0, bg: '#0a0c12', ...o });
  E.setLight([BX, 0, 0]);
  moon.intensity = 0; bathLight.intensity = 22;
}

export const SHOTS = {
  legend(lt, d) {
    bedroom([you], [], { hemiI: 0.2 }); inBed(); you.face({ lid: 1 });
    cam([RX + 6, 8, 12 - lt * 0.3], [RX, 2, -1], 44);
    return { overlays: [...std(), vignette(0.95), bigText('HUMANS CAN\nLICK TOO', 520, 72, '#ffffff', 0.2), badge('URBAN LEGEND', 0.8)] };
  },
  alone(lt, d) {
    stage({ set: 'hall', chars: [you], show: [] });
    mood({ fog: null, hemiI: 0.45, sunI: 0.3, exposure: 1.0, sunCol: '#ffd9a8', bg: '#1a1410' });
    you.root.position.set(60.5, 0, 1.2); you.root.rotation.y = 0.2;
    you.face({ lid: 0.25, brow: 0.3, look: [0.3, 0] });
    cam([61, 5.5, 11 - lt * 0.3], [60.5, 4.2, 0], 42);
    return { overlays: [...std(), card('HOME', 'ALONE', 'ALL NIGHT', 0.3)] };
  },
  news(lt, d) {
    stage({ set: 'hall', chars: [], show: ['tv'] });
    mood({ fog: null, hemiI: 0.3, sunI: 0.1, exposure: 1.0, bg: '#0a0c12' });
    tv.position.set(64, 4.5, 2); tv.rotation.set(0, 0, 0);
    cam([64, 3.4, 17.5 - lt * 0.4], [64, 2.8, 2], 40);
    return { overlays: [...std(), vignette(0.85)] };
  },
  locks(lt, d) {
    stage({ set: 'hall', chars: [you], show: [] });
    mood({ fog: null, hemiI: 0.35, sunI: 0.2, exposure: 1.0, bg: '#0a0c12' });
    you.root.position.set(61.2, 0, -0.6); you.root.rotation.y = Math.PI;
    you.arm(0, 1.6 + Math.sin(lt * 8) * 0.1, 0.2);
    cam([66, 6, 4], [61, 4.6, -2.0], 42);
    return { overlays: [...std(), card('DOORS LOCKED', String(Math.min(3, 1 + Math.floor(lt))), 'WINDOWS: CHECKED', 0.2)] };
  },
  dog(lt, d) {
    bedroom([you], ['dog']);
    you.root.position.set(RX - 3, 0, 4); you.root.rotation.y = 0.6; you.face({ lid: 0.2, smile: true, look: [0.6, -0.6] });
    const p = easeOut(clamp(lt / (d * 0.7)));
    dog.position.set(RX + lerp(3.5, 0.6, p), 0, lerp(7, 3.0, p)); dog.rotation.y = Math.PI + 0.3;
    dog.userData.run(lt, 0.5, 0.5 * (1 - p)); dog.userData.body.position.y = 1.6 - p * 0.6;
    dog.userData.tail.rotation.y = Math.sin(lt * 10) * 0.5;
    cam([RX + 6, 6, 13], [RX, 2, 1], 44);
    return { overlays: [...std(), card('YOUR DOG', 'UNDER THE BED', 'WHERE HE ALWAYS SLEEPS', 0.4)] };
  },
  wake(lt, d) {
    bedroom(); inBed(); setClock('00:03');
    you.face({ lid: lt < 0.4 ? 1 : 0.05, brow: 0.9, look: [0.5, 0.4] });
    cam([RX + 0.4, 6.4, 4.6], [RX, 3.6, -1.5], 40);
    return { overlays: [...std(), vignette(0.9)] };
  },
  drip(lt, d) {
    bathroom([], ['drop0', 'drop1', 'drop2'], { hemiI: 0.2 }); bathLight.intensity = 4;
    drip(lt, BX - 2.5, 4.3, 3.9, -4.4);
    cam([BX - 1.5, 5.0, -1.2], [BX - 2.5, 4.0, -4.4], 40);
    return { overlays: [...std(), vignette(0.95), bigText('drip.', 900, 60, '#bfe3ff', 0), bigText('drip.', 960, 60, '#bfe3ff', d * 0.3), bigText('drip.', 1020, 60, '#bfe3ff', d * 0.6)] };
  },
  tap(lt, d) {
    bedroom(); inBed(); setClock('00:04');
    you.face({ lid: 0.05, brow: 1, look: [-0.8, 0] }); you.head.rotation.y = -0.4;
    cam([RX + 3.5, 6.5, 9], [RX - 6, 3.5, -1], 44);
    return { overlays: [...std(), vignette(0.9), card('THE NOISE', 'BATHROOM', 'PROBABLY THE TAP', 0.3)] };
  },
  hand(lt, d) {
    bedroom(); inBed();
    you.face({ lid: 0.2, brow: 1 });
    const r = easeOut(clamp(lt / (d * 0.6)));
    you.arms[1].sh.visible = false; hang.visible = true; hang.rotation.z = -Math.PI / 2 * (1 - r);
    cam([RX + 7, 2.8, 6.5], [RX + 2.6, 2.0, 1.6], 44);
    return { overlays: [...std(), vignette(0.95)] };
  },
  lick(lt, d) {
    bedroom([you], ['tongue', 'hang']); inBed(); you.arms[1].sh.visible = false;
    const hp = new THREE.Vector3(RX + 2.75, 3.05 - 1.85, 1.6);
    const l = lt > 0.3 ? Math.max(0, Math.sin((lt - 0.3) * 4)) : 0;
    tongue.position.set(hp.x + 0.25, hp.y - 0.4 + l * 0.25, hp.z + 0.05); tongue.visible = l > 0.05; tongue.rotation.x = -0.6;
    cam([hp.x + 2.8, hp.y - 0.2, hp.z + 2.6], [hp.x + 0.2, hp.y - 0.25, hp.z], 40);
    return { overlays: [...std(), vignette(0.95), lt > d * 0.6 ? card('GOOD', 'BOY', '', d * 0.6) : null] };
  },
  sleep(lt, d) {
    bedroom([you], ['hang']); inBed(); setClock('00:21'); you.arms[1].sh.visible = false;
    you.face({ lid: 1, smile: true });
    cam([RX + 0.5, 7.5, 6 - lt * 0.2], [RX, 3, -1], 42);
    return { overlays: [...std(), vignette(0.9), { type: 'zzz' }] };
  },
  again(lt, d) {
    bedroom([you], ['hang']); inBed(); you.arms[1].sh.visible = false;
    const times = ['01:13', '02:02', '02:48', '03:31', '04:09'];
    const i = Math.min(4, Math.floor(lt / (d / 5)));
    setClock(times[i]);
    you.face({ lid: (lt % (d / 5)) < 0.3 ? 0.1 : 0.9, brow: 0.6 });
    cam([RX - 2.4, 3.6, -2.2], [RX - 4.0, 2.3, -4.2], 40);
    return { overlays: [...std(), vignette(0.95)] };
  },
  every(lt, d) {
    bedroom([you], ['glint', 'hang']); inBed(); you.arms[1].sh.visible = false;
    glint.visible = lt > d * 0.5 && Math.sin(lt * 6) > -0.9;
    cam([RX + 4.2, 1.6, 10 - lt * 0.3], [RX + 1.8, 1.4, 2.6], 42);
    return { overlays: [...std(), vignette(0.97)] };
  },
  morning(lt, d) {
    bathroom([you], [], { hemiI: 0.6, exposure: 1.05 });
    const p = clamp(lt / d);
    you.root.position.set(BX + 2 - p * 3, 0, 6 - p * 3); you.root.rotation.y = Math.PI + 0.6;
    you.walk(lt, 0.8, 0.4); you.face({ lid: 0.4, brow: 0.3 });
    cam([BX + 5, 6.5, 14], [BX - 1, 4, -2], 44);
    return { overlays: [...std(), card('MORNING', '7:02 AM', '', 0.3)] };
  },
  tap_off(lt, d) {
    bathroom([], [], { hemiI: 0.6 });
    cam([BX - 1.6, 5.2, -2.0], [BX - 2.5, 4.2, -4.4], 40);
    return { overlays: [...std(), vignette(0.9), card('THE TAP', 'OFF', 'BONE DRY', 0.3)] };
  },
  shower(lt, d) {
    bathroom([], ['dog', 'drop0', 'drop1', 'drop2'], { hemiI: 0.55 });
    drip(lt, BX + SH[0], 7.9, 0.4, SH[2] - 1.1);
    dog.position.set(BX + SH[0] + 0.2, 0.3, SH[2] - 0.2); dog.rotation.y = 0.5;
    dog.userData.body.position.y = 1.3; dog.userData.legs.forEach(l => l.rotation.x = -0.6);
    dog.userData.head.rotation.x = 0.3;
    dog.position.x += Math.sin(lt * 50) * 0.03;
    cam([BX + 3.6, 3.4, 8 - lt * 0.4], [BX + 3.5, 1.8, -2.6], 40);
    return { overlays: [...std(), vignette(0.9), card('YOUR DOG', 'SHUT IN', 'ALL NIGHT', d * 0.45)] };
  },
  mirror(lt, d) {
    bathroom([you], ['writing'], { hemiI: 0.55 });
    you.root.position.set(BX - 1.5, 0, 1.6); you.root.rotation.y = Math.PI - 0.3;
    you.face({ lid: 0.05, brow: 1, mouth: 0.4 });
    cam([BX + 2.6, 6.2, 6.5], [BX - 2.4, 5.8, -4.9], 42);
    return { overlays: [...std(), vignette(0.9)] };
  },
  words(lt, d) {
    bathroom([], ['writing'], { hemiI: 0.55 });
    cam([BX - 2.5, 5.9, 3.6 - lt * 0.25], [BX - 2.5, 5.0, -4.9], 40);
    return { overlays: [...std(), vignette(0.95)], shake: lt < 0.5 ? Math.sin(lt * 70) * 0.02 : 0 };
  },
  covers(lt, d) {
    bedroom([you], ['glint']); inBed();
    you.face({ lid: 0.05, brow: 1 });
    glint.visible = lt > d * 0.4;
    const fade = clamp((lt - (d - 1.2)) / 0.9);
    cam([RX + 3.5, 3.0, 9 - lt * 0.4], [RX + 0.5, 1.6, 1.5], 42);
    return { overlays: [...std(), vignette(0.97), blackFade(fade)] };
  },
};
