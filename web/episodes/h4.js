import * as E from '../engine.js';
import { makeYou, mood, warmMood, vignette, grain, rain, lightning, blackFade, tint, bigText, badge, std, makeDog } from './hkit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, sets, setInfo, scene, hemi, sun,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, Character, allChars } = E;

// ---------- church interior (x = 1300) ----------
const CX = 1300;
const ch = group(scene, [CX, 0, 0]); sets.church = ch;
setInfo.church = { center: [CX, 0, 0], bg: '#0d0c0b' };
const stoneTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7a7266'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5e574d'; g.lineWidth = 3; for (let y = 0; y < h; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 28) % 2 ? 0 : 30; x < w; x += 60) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 28); g.stroke(); } } });
stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping; stoneTex.repeat.set(6, 3);
const stoneM = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95 });
const NL = 44; // nave length along z (altar at -z, doors at +z)
mesh(new THREE.PlaneGeometry(16, NL), '#3e3a34', ch, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]).castShadow = false;
for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(NL, 16), stoneM, ch, [s * 8, 8, 0], [1, 1, 1], [0, -s * Math.PI / 2, 0]).castShadow = false;
mesh(new THREE.PlaneGeometry(16, 16), stoneM, ch, [0, 8, -NL / 2]).castShadow = false;
mesh(new THREE.PlaneGeometry(16, 16), stoneM, ch, [0, 8, NL / 2], [1, 1, 1], [0, Math.PI, 0]).castShadow = false;
// windows (lit by lightning)
const winM = new THREE.MeshBasicMaterial({ color: '#2a3550' });
for (const s of [-1, 1]) for (let i = 0; i < 4; i++) mesh(new THREE.PlaneGeometry(1.6, 4.4), winM, ch, [s * 7.95, 8, -14 + i * 9], [1, 1, 1], [0, -s * Math.PI / 2, 0]).castShadow = false;
// pews
for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
  const z = -12 + i * 3.6;
  mesh(rbox(5, 0.35, 1.2, 0.08), '#4a2e1c', ch, [s * 4.2, 1.6, z]);
  mesh(rbox(5, 1.8, 0.25, 0.08), '#4a2e1c', ch, [s * 4.2, 2.3, z + 0.65]);
}
// altar + candles
mesh(rbox(5, 2.6, 2, 0.1), '#d8d0bc', ch, [0, 1.3, -NL / 2 + 3]);
const flames = [];
for (const x of [-1.8, -0.6, 0.6, 1.8]) {
  mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 10), '#efe6d0', ch, [x, 3.2, -NL / 2 + 3]);
  const f = mesh(new THREE.ConeGeometry(0.12, 0.35, 10), mat('#ffcf6a', { emissive: '#ffa030', emissiveIntensity: 3 }), ch, [x, 3.95, -NL / 2 + 3]); f.castShadow = false; flames.push(f);
}
for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 10), '#efe6d0', ch, [s * 7.6, 4.5, -10 + i * 10]);
  const f = mesh(new THREE.ConeGeometry(0.1, 0.3, 10), mat('#ffcf6a', { emissive: '#ffa030', emissiveIntensity: 3 }), ch, [s * 7.6, 5.1, -10 + i * 10]); f.castShadow = false; flames.push(f);
}
const candleLights = [new THREE.PointLight(0xffb060, 0, 30, 1.3), new THREE.PointLight(0xffb060, 0, 30, 1.3)];
candleLights[0].position.set(CX, 5, -NL / 2 + 4); candleLights[1].position.set(CX, 6, 4); candleLights.forEach(l => scene.add(l));
function candles(on, t = 0) { flames.forEach((f, i) => { f.visible = on; f.scale.y = 1 + Math.sin(t * 13 + i) * 0.15; }); candleLights.forEach((l, i) => l.intensity = on ? (i ? 18 : 26) * (0.9 + Math.sin(t * 9 + i) * 0.1) : 0); }
// big doors at the back (+z)
const doorsG = group(ch, [0, 0, NL / 2 - 0.2]);
const leaves = [];
for (const s of [-1, 1]) {
  const hinge = group(doorsG, [s * 2.4, 0, 0]);
  const leaf = group(hinge, [-s * 1.2, 0, 0]);
  mesh(rbox(2.4, 7, 0.3, 0.08), '#3a2214', leaf, [0, 3.5, 0]);
  for (const y of [1.5, 5.5]) mesh(rbox(2.5, 0.25, 0.4, 0.05), '#1e1e22', leaf, [0, y, 0]);
  leaves.push({ hinge, s });
}
const doorLight = new THREE.PointLight(0xc8d8ff, 0, 40, 1.2); doorLight.position.set(CX, 5, NL / 2 + 2); scene.add(doorLight);
const outsideGlow = mesh(new THREE.PlaneGeometry(4.6, 7), new THREE.MeshBasicMaterial({ color: '#5a6a8a' }), ch, [0, 3.5, NL / 2 + 0.3], [1, 1, 1], [0, Math.PI, 0]);
function doors(a) { leaves.forEach(({ hinge, s }) => hinge.rotation.y = s * a * 1.4); }
// congregation (simple kneeling figures)
const folk = [];
const folkCols = ['#5a4a3a', '#6a5a4a', '#4a3a2e', '#6a4a3a', '#3e4a3a', '#7a6a50'];
for (let i = 0; i < 6; i++) { const c = new Character({ sweater: folkCols[i], pants: '#3a3028', hair: ['#2a1e16', '#6a4a2a', '#1a1410', '#8a6a3a', '#3a2a1e', '#5a3a22'][i], hairCover: 1.2, shoes: '#2a2018' }); allChars.push(c); folk.push(c); }
const folkSpots = [[-4.8, -8.4], [-3.2, -8.4], [4.0, -8.4], [-4.0, -1.2], [3.2, -1.2], [4.8, -1.2]];
const kneelers = [folk[3], folk[4]];   // the two men by the aisle
function placeFolk(t, k = 0) {
  folk.forEach((c, i) => {
    const [x, z] = folkSpots[i];
    c.root.position.set(CX + x, -0.4, z); c.root.rotation.y = Math.PI;
    c.legs[0].hip.rotation.x = -1.3; c.legs[1].hip.rotation.x = -1.3; c.body.position.y = 4.4;
    c.head.rotation.x = 0.4; c.arm(0, 1.0, -0.5); c.arm(1, 1.0, -0.5);
    c.face({ lid: 0.9, brow: 0.3 });
  });
}
// you
const you = makeYou({ sweater: '#5e4a36', pants: '#3a3028', hair: '#3a2a1e', shoes: '#2a2018' });
// Black Shuck
const dog = makeDog({ color: '#0a0a0c', glow: true, scale: 1.7 });
addExtra('dog', dog, () => { dog.userData.reset(); dog.position.set(0, 0, 0); dog.scale.setScalar(1.7); });

// ---------- outside: second church with spire (x = 1450) ----------
const BX = 1450;
const yard = group(scene, [BX, 0, 0]); sets.yard = yard;
setInfo.yard = { center: [BX, 0, 0], bg: '#151a24' };
mesh(new THREE.PlaneGeometry(300, 300), '#24301e', yard, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]).castShadow = false;
const kirk = group(yard, [0, 0, -10]);
mesh(rbox(12, 9, 26, 0.2), stoneM, kirk, [0, 4.5, 0]);
mesh(new THREE.CylinderGeometry(0.01, 9, 5, 4, 1), '#3a3632', kirk, [0, 11.5, 0], [1, 1, 2.0], [0, Math.PI / 4, 0]);
const tower = group(kirk, [0, 0, 14]);
mesh(rbox(6, 16, 6, 0.2), stoneM, tower, [0, 8, 0]);
const spire = group(tower, [0, 16, 0]);
mesh(new THREE.ConeGeometry(3.6, 12, 4), '#3a3632', spire, [0, 6, 0], [1, 1, 1], [0, Math.PI / 4, 0]);
addExtra('spireG', spire, () => { spire.position.set(0, 16, 0); spire.rotation.set(0, 0, 0); });
for (let i = 0; i < 6; i++) { const g = group(yard, [-14 + (i % 3) * 3, 0, 14 + Math.floor(i / 3) * 4]); mesh(rbox(1.4, 2.2, 0.35, 0.3), '#5a5a58', g, [0, 1.1, 0], [1, 1, 1], [0, 0, (hash(i) - 0.5) * 0.2]); }
// the church door with scorch marks
const doorTex = canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) { g.fillStyle = x % 64 ? '#52341e' : '#5e3e26'; g.fillRect(x, 0, 30, h); }
  g.strokeStyle = 'rgba(15,10,8,0.92)'; g.lineCap = 'round';
  for (let k = 0; k < 4; k++) { g.lineWidth = 16 - k * 2; g.beginPath(); g.moveTo(70 + k * 34, 150 + k * 6); g.bezierCurveTo(80 + k * 34, 230, 60 + k * 36, 300, 85 + k * 32, 380 - k * 10); g.stroke(); }
  g.fillStyle = 'rgba(20,14,10,0.25)'; g.beginPath(); g.ellipse(130, 270, 90, 140, 0, 0, 7); g.fill();
});
const sdoor = mesh(new THREE.PlaneGeometry(3.4, 6.8), new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.9 }), kirk, [-6.02, 3.4, -4], [1, 1, 1], [0, -Math.PI / 2, 0]);
// dig site with the skeleton
const dig = group(yard, [30, 0, 20]);
mesh(rbox(10, 0.4, 6, 0.1), '#3a2a1c', dig, [0, 0.1, 0]);
const boneM = mat('#e8dcc0', { roughness: 0.7 });
{
  const sk = group(dig, [0, 0.45, 0]);
  for (let i = 0; i < 12; i++) mesh(sph(0.22), boneM, sk, [-2.6 + i * 0.42, 0.1, 0], [1.1, 0.8, 0.9]);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) mesh(cap(0.05, 1.0), boneM, sk, [-2.0 + i * 0.4, 0.1, s * 0.6], [1, 1, 1], [Math.PI / 2, 0, s * 0.3]);
  mesh(sph(0.7), boneM, sk, [3.0, 0.3, 0], [1.4, 0.8, 0.9]);
  mesh(rbox(1.1, 0.4, 0.6, 0.2), boneM, sk, [3.9, 0.2, 0]);
  for (const [x, z] of [[-1.8, 1.3], [-1.8, -1.3], [1.6, 1.3], [1.6, -1.3]]) mesh(cap(0.08, 1.6), boneM, sk, [x, 0.1, z], [1, 1, 1], [Math.PI / 2, 0, 0.4]);
}
mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 8), '#c9a84a', dig, [-4.5, 1, 3.5]);
// night lane
const lane = group(scene, [1600, 0, 0]); sets.lane = lane;
setInfo.lane = { center: [1600, 0, 0], bg: '#0b0e14' };
mesh(new THREE.PlaneGeometry(200, 200), '#1a2216', lane, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]).castShadow = false;
mesh(new THREE.PlaneGeometry(5, 200), '#3a3630', lane, [0, 0.02, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]).castShadow = false;
for (let i = 0; i < 30; i++) for (const s of [-1, 1]) mesh(sph(1.6, 10, 8), mat('#1a2a18', { flatShading: true }), lane, [s * (4 + hash(i) * 1.5), 1.2, -60 + i * 4], [1, 1.2, 1]);
const moonLight = () => { hemi.color.set('#6a7aa0'); };

// ---------- staging ----------
function inChurch(chars = [], show = [], o = {}) {
  stage({ set: 'church', chars, show });
  mood({ fog: '#0d0c0b', near: 20, far: 70, hemiI: 0.28, sunI: 0.1, exposure: 1.0, bg: '#0d0c0b', ...o });
  E.setLight([CX, 0, 0]);
  candles(true, 0); doors(0); doorLight.intensity = 0; winM.color.set('#2a3550'); outsideGlow.visible = false;
}
function storm(lt, times) {
  let a = 0;
  for (const t of times) { const k = lt - t; if (k > 0 && k < 0.5) a = Math.max(a, k < 0.06 ? 1 : k < 0.12 ? 0.25 : k < 0.18 ? 0.7 : 0.7 * (1 - (k - 0.18) / 0.32)); }
  winM.color.setRGB(0.16 + a * 0.8, 0.2 + a * 0.8, 0.31 + a * 0.69);
  doorLight.intensity = Math.max(doorLight.intensity, a * 30);
  return a;
}
function outside(set, chars = [], show = [], o = {}) {
  stage({ set, chars, show });
  mood({ fog: '#151a24', near: 20, far: 120, hemiI: 0.4, sunI: 0.3, exposure: 0.95, bg: '#151a24', ...o });
}

export const SHOTS = {
  date(lt, d) {
    outside('yard', [], ['spireG']);
    cam([BX + 26 - lt, 8, 40 - lt], [BX, 9, -6], 42);
    return { overlays: [rain(0.5, 0.3), lightning([0.8, 2.6]), ...std(), bigText('BLACK SHUCK', 470, 72, '#ffffff', 0.2), bigText('SUFFOLK, 1577', 560, 40, '#c81e1e', 0.6), badge('TRUE STORY + FOLKLORE', 0.8)] };
  },
  church(lt, d) {
    inChurch([you, ...folk]); placeFolk(lt); candles(true, lt);
    you.root.position.set(CX - 4.2, -0.4, 2.4); you.root.rotation.y = Math.PI; you.legs[0].hip.rotation.x = -1.3; you.legs[1].hip.rotation.x = -1.3; you.body.position.y = 4.4;
    cam([CX + 1.5, 7, 18 - lt * 0.4], [CX, 3.5, -10], 44);
    return { overlays: [...std(), card('SUNDAY MORNING', '4 AUG 1577', 'ST MARY\'S, BUNGAY', 0.3)] };
  },
  storm(lt, d) {
    outside('yard', [], ['spireG'], { hemiI: 0.3, fog: '#0d1018', bg: '#0d1018' });
    cam([BX + 30, 5, 34], [BX, 12, -6], 44);
    return { overlays: [rain(0.7, 0.4), lightning([0.4, d * 0.7]), ...std(), card('THE STORM', 'WORST EVER', 'THE SKY WENT BLACK', 0.3)] };
  },
  dark(lt, d) {
    inChurch([you, ...folk]); placeFolk(lt);
    const out = lt > d * 0.4; candles(!out, lt);
    storm(lt, [0.15]);
    you.root.position.set(CX - 4.2, -0.4, 2.4); you.root.rotation.y = Math.PI; you.legs[0].hip.rotation.x = -1.3; you.legs[1].hip.rotation.x = -1.3; you.body.position.y = 4.4;
    cam([CX - 1.5, 6, 14], [CX - 1, 3.6, -12], 42);
    return { overlays: [...std(), lightning([0.15]), vignette(0.95)], shake: lt < 0.6 ? Math.sin(lt * 50) * 0.05 : 0 };
  },
  doors(lt, d) {
    inChurch([you]); candles(false);
    const p = easeOut(clamp((lt - d * 0.35) / 0.25));
    doors(p); outsideGlow.visible = p > 0.05; doorLight.intensity = p * 25;
    storm(lt, [d * 0.35]);
    you.root.position.set(CX - 3, 0, 8); you.root.rotation.y = 0.2; you.face({ lid: 0.05, brow: 1, mouth: 0.6 });
    cam([CX - 0.5, 5, 6], [CX, 4, NL / 2], 46);
    return { overlays: [...std(), lightning([d * 0.35]), vignette(0.9)], shake: p > 0 && p < 1 ? Math.sin(lt * 60) * 0.06 : 0 };
  },
  dog(lt, d) {
    inChurch([], ['dog']); candles(false); doors(1); outsideGlow.visible = true; doorLight.intensity = 8;
    storm(lt, [d * 0.6]);
    const p = easeOut(clamp(lt / d));
    dog.position.set(CX, 0, NL / 2 + 1 - p * 4); dog.rotation.y = Math.PI;
    dog.userData.run(lt, 0.35, 0.4); dog.userData.head.rotation.x = 0.2;
    cam([CX + 0.6, 2.2, NL / 2 - 17], [CX, 3.6, NL / 2], 42);
    return { overlays: [...std(), lightning([d * 0.6]), vignette(0.95)] };
  },
  aisle(lt, d) {
    inChurch([...folk], ['dog']); placeFolk(lt); candles(false); doors(1); outsideGlow.visible = true; doorLight.intensity = 18;
    storm(lt, [0.5]);
    const p = clamp(lt / d);
    dog.position.set(CX, 0, lerp(NL / 2 - 4, -8, p)); dog.rotation.y = Math.PI;
    dog.userData.run(lt, 1.4, 0.9);
    cam([CX + 2.5, 4.5, lerp(NL / 2 - 14, -18, p)], [CX, 2.0, dog.position.z], 50);
    return { overlays: [...std(), lightning([0.5]), vignette(0.9)] };
  },
  two_men(lt, d) {
    inChurch([...folk], ['dog']); placeFolk(lt); candles(false); doors(1); doorLight.intensity = 14;
    const p = clamp(lt / (d * 0.6));
    dog.position.set(CX, 0, lerp(4, -6, p)); dog.rotation.y = Math.PI; dog.userData.run(lt, 1.4, 0.9 * (1 - (p >= 1 ? 1 : 0)));
    dog.visible = p < 1;
    const fall = easeOut(clamp((lt - d * 0.55) / 0.5));
    kneelers.forEach((c, i) => { c.root.rotation.z = (i ? -1 : 1) * fall * 1.3; c.root.position.y = -0.4 - fall * 0.6; c.face({ lid: 1, brow: 0.6 }); });
    cam([CX + 8, 5, 6], [CX - 0.5, 2.2, -2], 46);
    return { overlays: [...std(), vignette(0.95), fall > 0 ? tint(`rgba(120,0,0,${0.18 * fall})`) : null] };
  },
  another(lt, d) {
    inChurch([folk[2]]); candles(false); doorLight.intensity = 10;
    const c = folk[2];
    c.root.position.set(CX + 1, 0, 0); c.root.rotation.y = 0.3;
    const sh = easeOut(clamp(lt / (d * 0.6)));
    c.root.scale.set(1 - sh * 0.15, 1 - sh * 0.3, 1 - sh * 0.15); c.torso.rotation.x = sh * 0.6; c.head.rotation.x = sh * 0.5;
    c.face({ lid: 0.1, brow: 1, mouth: 0.7 });
    cam([CX + 1, 5, 9], [CX + 1, 3.5, 0], 42);
    return { overlays: [...std(), tint(`rgba(60,30,10,${0.25 * sh})`), vignette(0.95)] };
  },
  gone(lt, d) {
    inChurch([...folk]); placeFolk(lt); candles(false); doors(1); outsideGlow.visible = true; doorLight.intensity = 8;
    storm(lt, [0.2]);
    cam([CX, 5.5, -16 + lt * 0.3], [CX, 3, NL / 2], 44);
    return { overlays: [...std(), lightning([0.2]), vignette(0.95)] };
  },
  blythburgh(lt, d) {
    outside('yard', [], ['spireG'], { hemiI: 0.3, fog: '#0d1018', bg: '#0d1018' });
    cam([BX - 30, 7, 30 - lt * 0.6], [BX, 12, -2], 44);
    return { overlays: [rain(0.7, 0.4), lightning([d * 0.55]), ...std(), card('SAME MORNING', 'BLYTHBURGH', 'HOLY TRINITY CHURCH', 0.3)] };
  },
  spire(lt, d) {
    outside('yard', [], ['spireG'], { hemiI: 0.3, fog: '#0d1018', bg: '#0d1018' });
    const p = clamp((lt - d * 0.25) / (d * 0.4));
    const pe = p * p;
    spire.rotation.z = pe * 1.2; spire.position.set(-pe * 6, 16 - pe * 10, -pe * 12);
    cam([BX + 26, 8, 36], [BX, 12, -2], 44);
    return { overlays: [rain(0.7, 0.4), lightning([d * 0.2]), ...std(), card('THE SPIRE', 'FELL', 'THROUGH THE ROOF', d * 0.6)], shake: p > 0.9 && lt < d * 0.8 ? Math.sin(lt * 50) * 0.06 : 0 };
  },
  marks(lt, d) {
    outside('yard', [], [], { hemiI: 1.0, sunI: 0.8, exposure: 1.25, fog: null });
    cam([BX - 14 - lt * 0.2, 4.0, -12.5], [BX - 6, 3.4, -14], 40);
    return { overlays: [...std(), card('NORTH DOOR', 'STILL THERE', 'THE DEVIL\'S FINGERPRINTS', 0.4)] };
  },
  bones(lt, d) {
    outside('yard', [], [], { hemiI: 0.8, sunI: 1.0, sunCol: '#fff0d8', fog: '#7a8a9a', bg: '#7a8a9a', exposure: 1.05 });
    cam([BX + 30 + 2, 6.5, 20 + 7 - lt * 0.3], [BX + 30, 0.4, 20], 42);
    return { overlays: [...std(), card('LEISTON ABBEY, 2014', 'GIANT DOG', 'SKELETON DUG UP', 0.3)] };
  },
  shuck(lt, d) {
    outside('lane', [], ['dog'], { hemiI: 0.2, sunI: 0.15, exposure: 0.9, fog: '#06080c', bg: '#06080c', near: 6, far: 40 });
    dog.position.set(1600, 0, -14 + lt * 0.4); dog.rotation.y = 0;
    dog.userData.head.rotation.x = 0.15;
    cam([1600, 3.5, 4], [1600, 3.2, -14], 40);
    return { overlays: [...std(), vignette(0.95), card('IF YOU SEE HIM', '1 YEAR', 'THAT\'S ALL YOU GET', d * 0.5)] };
  },
  end(lt, d) {
    outside('lane', [you], [], { hemiI: 0.3, sunI: 0.2, exposure: 0.9, fog: '#06080c', bg: '#06080c', near: 8, far: 50 });
    you.root.position.set(1600, 0, 6 - lt * 1.2); you.root.rotation.y = Math.PI;
    you.walk(lt, 0.8, 0.4); you.face({ lid: 0.3, brow: 0.7 });
    cam([1600 + 1.5, 6, 20 - lt * 1.2], [1600, 3.5, -4 - lt * 1.2], 44);
    return { overlays: [...std(), vignette(0.95), badge('SUFFOLK', 0.3)] };
  },
  dont(lt, d) {
    outside('lane', [you], ['dog'], { hemiI: 0.3, sunI: 0.2, exposure: 0.9, fog: '#06080c', bg: '#06080c', near: 8, far: 50 });
    you.root.position.set(1600, 0, -6); you.root.rotation.y = Math.PI; you.face({ lid: 0.05, brow: 1, mouth: 0.4, look: [0.8, 0] });
    you.head.rotation.y = lerp(0, 0.5, easeOut(clamp(lt / 1.0)));
    dog.position.set(1601.8, 0, -1.5); dog.rotation.y = Math.PI;
    dog.visible = lt > d * 0.45;
    const fade = clamp((lt - (d - 0.9)) / 0.6);
    cam([1601.5, 4.6, -16], [1600.6, 3.6, -3], 44);
    return { overlays: [...std(), vignette(0.95), blackFade(fade)] };
  },
};
