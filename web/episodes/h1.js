import * as E from '../engine.js';
import { makeYou, mood, warmMood, vignette, grain, rain, lightning, blackFade, tint, bigText, badge, std, makeSea } from './hkit.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, sets, setInfo, scene,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, Character, allChars } = E;

// ---------- the island (x = 500) ----------
const IX = 500;
const isl = group(scene, [IX, 0, 0]); sets.isle = isl;
setInfo.isle = { center: [IX, 0, 0], bg: '#2a3442' };
const sea = makeSea(isl, '#1b2a3a', 700);
const rockM = mat('#4a5048', { flatShading: true, roughness: 0.95 });
const grassM = mat('#4f6a3e', { flatShading: true, roughness: 1 });
for (let i = 0; i < 14; i++) {
  const a = i / 14 * Math.PI * 2, r = 9 + hash(i) * 5;
  if (Math.abs(a - 0.9) < 0.55) continue;
  mesh(new THREE.DodecahedronGeometry(5 + hash(i + 3) * 3, 1), rockM, isl, [Math.sin(a) * r, 2 + hash(i + 5) * 3, Math.cos(a) * r - 2], [1.2, 0.9 + hash(i + 7) * 0.6, 1.1], [hash(i) * 3, hash(i + 1) * 3, 0]);
}
mesh(new THREE.CylinderGeometry(13, 16, 8, 14, 1), rockM, isl, [0, 4, -2]);
mesh(new THREE.CylinderGeometry(12.6, 13, 0.6, 14, 1), grassM, isl, [0, 8.2, -2]);
// lighthouse
const LH = group(isl, [-1, 8.5, -6]);
mesh(new THREE.CylinderGeometry(1.6, 2.2, 10, 24), mat('#e9e6dc', { roughness: 0.8 }), LH, [0, 5, 0]);
mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.35, 24), '#2a2a2e', LH, [0, 10.1, 0]);
mesh(new THREE.CylinderGeometry(1.3, 1.3, 1.8, 16, 1, true), mat('#b9d6e8', { transparent: true, opacity: 0.35, side: THREE.DoubleSide }), LH, [0, 11.2, 0]);
mesh(new THREE.ConeGeometry(1.6, 1.4, 16), '#2a2a2e', LH, [0, 12.8, 0]);
const lampM = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd36a', emissiveIntensity: 0 });
mesh(sph(0.6), lampM, LH, [0, 11.2, 0]).castShadow = false;
const lampLight = new THREE.PointLight(0xffd36a, 0, 60, 1.2); lampLight.position.set(IX - 1, 19.7, -6); scene.add(lampLight);
const beam = mesh(new THREE.ConeGeometry(3.2, 40, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1b8', transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }), group(LH, [0, 11.2, 0]), [0, 0, 20], [1, 1, 1], [Math.PI / 2, 0, 0]);
beam.castShadow = false;
function lamp(on, t = 0) {
  const k = on ? 0.6 + 0.4 * Math.max(0, Math.sin(t * 2.2)) : 0;
  lampM.emissiveIntensity = on ? 2.5 * k + 0.3 : 0; lampLight.intensity = on ? 40 * k : 0;
  beam.material.opacity = on ? 0.16 * k : 0; beam.parent.rotation.y = t * 0.9;
}
// keepers' cottage + door
const cot = group(isl, [6, 8.5, -3]);
mesh(rbox(7, 3.6, 4.6, 0.15), mat('#d9d4c6', { roughness: 0.9 }), cot, [0, 1.8, 0]);
mesh(new THREE.CylinderGeometry(0.01, 3.2, 1.8, 4, 1), '#3a3f46', cot, [0, 4.5, 0], [1.55, 1, 1.0], [0, Math.PI / 4, 0]);
const cdoor = group(cot, [-1.0, 0, 2.32]);
mesh(rbox(1.3, 2.5, 0.15, 0.06), '#5a2e1e', cdoor, [0.65, 1.25, 0]);
for (const x of [1.6, 2.6]) mesh(rbox(0.9, 0.9, 0.1, 0.05), mat('#1d2633', { emissive: '#000', roughness: 0.2 }), cot, [x, 2.2, 2.32]);
// landing: steps down to the sea + railings + crane
const LX = 15.5, LZ = 10.5;
const land = group(isl, [LX, 0, LZ]);
for (let i = 0; i < 9; i++) mesh(rbox(3.2, 0.5, 1.2, 0.05), '#6d6f6a', land, [-i * 0.55, 0.5 + i * 0.9, -i * 0.9], [1, 1, 1], [0, 0.5, 0]);
mesh(rbox(5, 1, 4, 0.1), '#6d6f6a', land, [1.5, 0.5, 1.5]);
const rails = [];
for (let i = 0; i < 7; i++) {
  const r = group(land, [2.6 + (i % 2) * 0.1, 1, -0.5 + i * 0.8]);
  mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), mat('#2a2a2e', { metalness: 0.6 }), r, [0, 0.8, 0]);
  rails.push(r);
}
const topRail = mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 8), mat('#2a2a2e', { metalness: 0.6 }), land, [2.6, 2.6, 1.9], [1, 1, 1], [Math.PI / 2, 0, 0]);
function bendRails(k) { rails.forEach((r, i) => { r.rotation.set(k * (0.6 + hash(i) * 0.8), 0, k * (hash(i + 3) - 0.5) * 1.6); }); topRail.visible = k < 0.5; }
const flagpole = mesh(new THREE.CylinderGeometry(0.07, 0.07, 6, 8), '#ddd', isl, [3, 11.5, 2]);

// ---------- relief boat (moves) ----------
const boat = group(scene);
mesh(rbox(5, 2.2, 14, 0.8), '#1d1f24', boat, [0, 0.6, 0]);
mesh(rbox(5.1, 0.25, 14.1, 0.1), '#8a2222', boat, [0, 0.1, 0]);
mesh(rbox(4.6, 0.2, 13, 0.1), '#7a5a3a', boat, [0, 1.75, 0]);
mesh(rbox(3, 2.2, 3.4, 0.2), '#e9e6dc', boat, [0, 2.9, -2.5]);
mesh(new THREE.CylinderGeometry(0.55, 0.6, 3, 16), '#c22', boat, [0, 4.8, -3.6]);
mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.5, 16), '#111', boat, [0, 6.3, -3.6]);
mesh(new THREE.CylinderGeometry(0.12, 0.12, 8, 8), '#5a4632', boat, [0, 5.5, 3.5]);
addExtra('boat', boat, () => { boat.position.set(IX + 26, 0, 46); boat.rotation.set(0, Math.PI * 0.82, 0); });
const flare = mesh(sph(0.5), new THREE.MeshBasicMaterial({ color: '#ff3a2a' }), scene); flare.castShadow = false;
const flareLight = new THREE.PointLight(0xff3a2a, 0, 80, 1.2); flare.add(flareLight);
addExtra('flare', flare);

// ---------- you (relief keeper) + the three keepers ----------
const you = makeYou({ sweater: '#24324a', pants: '#2b2b30', hair: '#3a2a1e' });
const flatcap = group(you.head, [0, 0.72, 0.05]);
mesh(new THREE.CylinderGeometry(1.08, 1.12, 0.38, 24), '#3a3a3e', flatcap, [0, 0, 0]);
mesh(rbox(1.5, 0.12, 0.9, 0.06), '#3a3a3e', flatcap, [0, -0.12, 0.95]);
const ghosts = [0, 1, 2].map(i => new Character({ sweater: '#5d6876', pants: '#4a525e', hair: '#30343c', hairCover: 1.2, shoes: '#6d7480', irisColor: '#0a0a0a' }));
const keeper = new Character({ sweater: '#d8d0bc', pants: '#3a3a40', hair: '#2a1e16', hairCover: 1.2 }); allChars.push(keeper);
const ghostLight = new THREE.PointLight(0x9fc4ff, 0, 30, 1.4); ghostLight.position.set(IX + LX + 3, 6, LZ + 5); scene.add(ghostLight);
ghosts.forEach(g => allChars.push(g));
function ghostPose(t, k = 1) {
  ghosts.forEach((g, i) => {
    g.root.position.set(IX + LX + 1.4 + (i - 1) * 2.7, 1.0, LZ + 1.5 + [0.4, -0.9, 0.6][i]);
    g.root.rotation.y = 0.6 + (i - 1) * 0.1;
    g.face({ lid: 0.3, brow: 0.4, mouth: 0.05, look: [0, 0] });
    g.head.rotation.z = Math.sin(t * 0.8 + i) * 0.03;
  });
}

// ---------- interior (x = 650) ----------
const RX = 650;
const room = group(scene, [RX, 0, 0]); sets.room = room;
setInfo.room = { center: [RX, 0, 0], bg: '#15181c' };
{
  const stoneTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8f8a80'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6e6a62'; g.lineWidth = 4; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } });
  stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping; stoneTex.repeat.set(4, 3);
  const wallM = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95 });
  mesh(new THREE.PlaneGeometry(30, 20), wallM, room, [0, 10, -5]).castShadow = false;
  mesh(new THREE.PlaneGeometry(30, 20), wallM, room, [-8, 10, 5], [1, 1, 1], [0, Math.PI / 2, 0]).castShadow = false;
  const fl = mesh(new THREE.PlaneGeometry(30, 30), '#4a3a2c', room, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); fl.castShadow = false;
  // table + chairs
  mesh(rbox(4.5, 0.25, 2.6, 0.06), '#6a4a30', room, [1.5, 3.0, 0]);
  for (const [x, z] of [[-0.5, -1], [3.5, -1], [-0.5, 1], [3.5, 1]]) mesh(rbox(0.25, 3.0, 0.25, 0.05), '#5a3a22', room, [x, 1.5, z]);
  for (const x of [0.2, 2.8]) { mesh(rbox(1.3, 0.2, 1.3, 0.05), '#5a3a22', room, [x, 1.8, 1.9]); mesh(rbox(1.3, 2.0, 0.15, 0.05), '#5a3a22', room, [x, 2.8, 2.5]); }
  mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.6, 16), '#d8d2c2', room, [0.8, 3.4, 0.2]);
  // fireplace (cold)
  mesh(rbox(4, 4, 1.2, 0.1), '#5d574e', room, [-4.6, 2, -4.4]);
  mesh(rbox(2.4, 2.2, 0.6, 0.1), '#0c0c0e', room, [-4.6, 1.4, -3.85]);
  for (let i = 0; i < 4; i++) mesh(cap(0.12, 1.0), '#1e1a16', room, [-4.6 + (i - 1.5) * 0.35, 0.6, -3.7], [1, 1, 1], [0, 0, Math.PI / 2 + (hash(i) - 0.5)]);
  // window with storm
  mesh(rbox(2.6, 3.0, 0.2, 0.08), '#e0ddd2', room, [4.8, 6.0, -4.9]);
  mesh(new THREE.PlaneGeometry(2.2, 2.6), new THREE.MeshBasicMaterial({ color: '#33414f' }), room, [4.8, 6.0, -4.78]);
}
// the clock (stopped)
const clockG = group(room, [0.6, 7.2, -4.85]);
mesh(rbox(1.9, 2.6, 0.35, 0.2), '#5a3a22', clockG, [0, 0, 0.18]);
const clockTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#efe8d6'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#2a2a2e'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#2a2a2e'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 4, 8, 8); }
});
mesh(new THREE.CircleGeometry(0.75, 32), new THREE.MeshBasicMaterial({ map: clockTex }), clockG, [0, 0.45, 0.37]);
const hourH = group(clockG, [0, 0.45, 0.4]); mesh(rbox(0.08, 0.42, 0.03, 0.01), '#111', hourH, [0, 0.2, 0]); hourH.rotation.z = -0.4;
const minH = group(clockG, [0, 0.45, 0.41]); mesh(rbox(0.05, 0.62, 0.03, 0.01), '#111', minH, [0, 0.3, 0]); minH.rotation.z = -2.6;
const pend = group(clockG, [0, -0.3, 0.4]); mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), '#c9a84a', pend, [0, -0.4, 0]); mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16), mat('#c9a84a', { metalness: 0.7 }), pend, [0, -0.85, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
// coat hooks: one oilskin left
const hooks = group(room, [-7.85, 6.2, 1.5]);
for (let i = 0; i < 3; i++) mesh(cap(0.06, 0.4), '#2a2a2e', hooks, [0.25, 0, -1.2 + i * 1.2], [1, 1, 1], [0, 0, Math.PI / 2]);
const coat = group(hooks, [0.55, -0.1, 1.2]);
mesh(cap(0.55, 2.4), mat('#d6b42a', { roughness: 0.35 }), coat, [0, -1.6, 0], [0.5, 1, 1]);
mesh(sph(0.45), mat('#d6b42a', { roughness: 0.35 }), coat, [0, -0.25, 0], [0.5, 0.6, 1]);
// slate with chalk
const slateTex = canvasTex(256, 192, (g, w, h) => {
  g.fillStyle = '#2b2f33'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a44'; g.lineWidth = 14; g.strokeRect(0, 0, w, h);
  g.fillStyle = 'rgba(235,235,230,0.9)'; g.font = '700 30px serif'; g.fillText('15th Dec', 30, 60);
  g.font = '700 22px serif'; g.fillText('Wind  S.W.', 30, 100); g.fillText('Light lit 4.30', 30, 135); g.fillText('...', 30, 165);
});
const slate = mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: slateTex }), room, [3.2, 3.14, 0.3], [1, 1, 1], [-Math.PI / 2, 0, 0]);
const youPos = () => {};

// ---------- staging ----------
function outside(chars = [], show = [], o = {}) {
  stage({ set: 'isle', chars, show });
  mood({ fog: '#26303c', near: 30, far: 190, hemiI: 0.55, sunI: 0.6, exposure: 1.0, bg: '#26303c', ...o });
  lamp(false); bendRails(0); flareLight.intensity = 0; flatcap.visible = true; cdoor.rotation.y = 0; ghostLight.intensity = 0;
}
function inside(chars = [], show = []) {
  stage({ set: 'room', chars, show });
  mood({ fog: '#0d1014', near: 14, far: 40, hemiI: 0.32, sunI: 0.35, exposure: 0.9, bg: '#15181c' });
  E.setLight([RX, 0, 0]);
}
const wave = (t) => sea.userData.animate(t, 0.7);

export const SHOTS = {
  date(lt, d) {
    outside(); wave(lt); lamp(true, lt + 1);
    cam([IX + 40 - lt * 2, 14, 70 - lt * 3], [IX, 9, -3], 40);
    return { overlays: [...std(), rain(0.25), bigText('FLANNAN ISLES', 470, 70, '#ffffff', 0.2), bigText('SCOTLAND, 1900', 560, 40, '#c81e1e', 0.6), badge('TRUE STORY', 0.8)] };
  },
  sailing(lt, d) {
    outside([you], ['boat']); wave(lt + 3);
    const bob = Math.sin(lt * 1.4) * 0.25;
    boat.position.set(IX + 26, bob, 46); boat.rotation.z = Math.sin(lt * 1.1) * 0.04;
    you.root.position.set(boat.position.x - 0.6, 1.85 + bob, boat.position.z - 3.0); you.root.rotation.y = Math.PI * 0.82 + Math.PI;
    sway(you, lt, 0.4);
    you.face({ lid: 0.3, brow: 0.5, look: [0, 0.2] });
    cam([IX + 31, 8.5 + bob, 58], [IX + 20, 5, 34], 46);
    return { overlays: [...std(), card('RELIEF BOAT', '26 DEC', 'ARRIVING AT NOON', 0.3)] };
  },
  three(lt, d) {
    outside(); wave(lt + 6); lamp(true, lt);
    cam([IX + 10, 16 + lt * 0.2, 22], [IX - 1, 16, -6], 40);
    return { overlays: [...std(), card('KEEPERS ON THE ROCK', '3', 'SHIFTS OF 2 WEEKS', 0.3)] };
  },
  no_light(lt, d) {
    outside([], [], { hemiI: 0.22, sunI: 0.25, exposure: 0.7, fog: '#0d131c', bg: '#0d131c' }); wave(lt + 9);
    cam([IX + 14, 12, 32 - lt * 0.5], [IX - 1, 14, -6], 40);
    return { overlays: [...std(), vignette(0.9), card('LIGHT LAST SEEN', '15 DEC', 'BY A PASSING SHIP', 0.4)] };
  },
  landing(lt, d) {
    outside(); wave(lt + 12);
    cam([IX + LX + 16, 5, LZ + 14 - lt * 0.4], [IX + LX, 2.5, LZ], 42);
    return { overlays: [...std(), rain(0.2), card('ON THE LANDING', 'NOBODY', 'NO FLAG. NO BOXES.', 0.3)] };
  },
  horn(lt, d) {
    outside([], ['boat', 'flare']); wave(lt + 15);
    boat.position.set(IX + 26, Math.sin(lt * 1.4) * 0.25, 40);
    const p = clamp((lt - d * 0.55) / (d * 0.45));
    flare.visible = p > 0; flare.position.set(IX + 26, 6 + p * 30, 38 - p * 4); flareLight.intensity = p > 0 ? 60 : 0;
    cam([IX + 46, 8, 58], [IX + 20, 10, 26], 44);
    return { overlays: [...std(), p > 0 ? tint(`rgba(200,30,20,${0.12 * Math.sin(p * Math.PI)})`) : null] };
  },
  nothing(lt, d) {
    outside(); wave(lt + 18);
    cam([IX + 26, 12, 48 - lt * 0.8], [IX, 10, -2], 38);
    return { overlays: [...std(), vignette(0.95)] };
  },
  climb(lt, d) {
    outside([you]); wave(lt + 20);
    const p = clamp(lt / d);
    you.root.position.set(IX + 9.5 - p * 3, 8.5, 6.5 - p * 3.5); you.root.rotation.y = Math.PI + 0.7;
    you.walk(lt, 1.0, 0.45); you.face({ lid: 0.25, brow: 0.6 });
    cam([IX + 19, 13, 17], [IX + 7, 10, 2], 42);
    return { overlays: [...std(), rain(0.2)] };
  },
  door(lt, d) {
    inside([you]);
    const p = easeOut(clamp(lt / (d * 0.5)));
    you.root.position.set(RX + 4 - p * 2, 0, 4.5 - p * 1); you.root.rotation.y = Math.PI + 0.7;
    you.walk(lt, 1, 0.4 * (1 - p)); you.face({ lid: 0.2, brow: 0.8, look: [-0.6, 0] });
    cam([RX + 6, 6.2, 10.5], [RX - 2.5, 3.0, -3.5], 44);
    return { overlays: [...std(), vignette(0.85), card('FIRE', 'COLD', 'FOR DAYS', 0.6)] };
  },
  clock(lt, d) {
    inside();
    cam([RX + 0.6, 6.9, -0.8 - lt * 0.15], [RX + 0.6, 7.0, -4.8], 40);
    return { overlays: [...std(), vignette(0.9), card('CLOCK', 'STOPPED', '', 0.5)] };
  },
  coats(lt, d) {
    inside([you]);
    you.root.position.set(RX - 4.2, 0, 3.4); you.root.rotation.y = -Math.PI / 2 - 0.3;
    you.face({ lid: 0.2, brow: 0.8, look: [0.4, 0.3] });
    coat.rotation.z = Math.sin(lt * 1.3) * 0.03;
    cam([RX - 1.2, 6.0, 9.5], [RX - 7.2, 5.0, 1.5], 44);
    return { overlays: [...std(), vignette(0.85), card('OILSKIN COATS', '2 GONE', '1 LEFT BEHIND', 0.6)] };
  },
  one_man(lt, d) {
    outside([keeper], [], { hemiI: 0.35, sunI: 0.3, exposure: 0.85, fog: '#11161e', bg: '#11161e' }); wave(lt + 24);
    // flashback: a figure running from the cottage into the storm
    keeper.root.position.set(IX + 5 + lt * 1.8, 8.5, 0.5 + lt * 1.0); keeper.root.rotation.y = 1.1;
    keeper.walk(lt, 2.2, 0.8); keeper.torso.rotation.x = 0.3; keeper.face({ lid: 0.1, brow: 1, mouth: 0.6 });
    cdoor.rotation.y = -1.3 + Math.sin(lt * 7) * 0.15;
    cam([IX + 19, 13.5, 17], [IX + 8, 10, 1], 44);
    return { overlays: [tint('rgba(40,60,90,0.25)'), rain(0.6, 0.4), lightning([0.4, 1.9]), vignette(0.9), grain(0.08)] };
  },
  west(lt, d) {
    outside([], [], { hemiI: 0.7, exposure: 1.1 }); wave(lt + 27); bendRails(1); ghostLight.intensity = 25;
    cam([IX + LX + 6, 4.2, LZ + 6.5 - lt * 0.3], [IX + LX + 2.3, 1.8, LZ + 1.2], 40);
    return { overlays: [...std(), rain(0.3), card('IRON RAILINGS', 'BENT', 'BY SOMETHING HUGE', 0.6)] };
  },
  slate(lt, d) {
    inside();
    cam([RX + 3.2, 6.4, 1.2 - lt * 0.1], [RX + 3.2, 3.1, 0.25], 34);
    return { overlays: [...std(), vignette(0.9)] };
  },
  names(lt, d) {
    outside([], [], { exposure: 0.6, hemiI: 0.2 }); wave(lt + 30);
    cam([IX + 40, 10, 60], [IX, 9, -3], 36);
    return { overlays: [vignette(0.95), grain(), blackFade(0.55), bigText('JAMES DUCAT', 480, 52, '#ffffff', 0.0), bigText('THOMAS MARSHALL', 560, 52, '#ffffff', d * 0.3), bigText('DONALD MACARTHUR', 640, 52, '#ffffff', d * 0.6)] };
  },
  never(lt, d) {
    outside([], [], { exposure: 0.7, hemiI: 0.2, fog: '#0d131c', bg: '#0d131c' }); wave(lt + 33); lamp(true, lt);
    cam([IX + 34, 9, 52 - lt], [IX, 10, -3], 38);
    return { overlays: [...std(), vignette(0.95), bigText('NEVER FOUND', 560, 76, '#c81e1e', 0.3)] };
  },
  legend(lt, d) {
    outside(ghosts, [], { hemiI: 0.16, sunI: 0.15, exposure: 0.7, fog: '#0b1018', bg: '#0b1018', near: 10, far: 80 }); wave(lt + 36); lamp(true, lt + 3);
    ghostPose(lt); bendRails(1); ghostLight.intensity = 14;
    const reveal = lt > d * 0.45;
    ghosts.forEach(g => g.root.visible = reveal || Math.sin(lt * 40) > 0.97);
    cam([IX + LX + 14, 6, LZ + 19 - lt * 0.4], [IX + LX + 1.4, 3.6, LZ + 1.5], 40);
    return { overlays: [rain(0.5, 0.35), lightning([d * 0.45, d * 0.8]), vignette(0.95), grain(0.08), badge('LOCAL LEGEND', 0.4)] };
  },
  waiting(lt, d) {
    outside(ghosts, [], { hemiI: 0.16, sunI: 0.15, exposure: 0.7, fog: '#0b1018', bg: '#0b1018', near: 8, far: 60 }); wave(lt + 40);
    ghostPose(lt); bendRails(1); ghostLight.intensity = 14;
    const turn = easeOut(clamp((lt - d * 0.35) / 1.2));
    ghosts.forEach((g, i) => { g.root.rotation.y = lerp(0.6, 1.25 + (i - 1) * 0.08, turn); g.face({ lid: 0.15, brow: -0.2, mouth: 0.05, look: [0, 0] }); });
    const fade = clamp((lt - (d - 1.4)) / 1.0);
    cam([IX + LX + 8 - lt * 0.3, 5.2, LZ + 13 - lt * 0.5], [IX + LX + 1.4, 5.0, LZ + 1.5], 38);
    return { overlays: [rain(0.5, 0.35), lightning([0.3, d * 0.6]), vignette(0.95), grain(0.08), blackFade(fade)] };
  },
};
