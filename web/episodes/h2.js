import * as E from '../engine.js';
import { makeYou, mood, vignette, grain, rain, lightning, blackFade, tint, bigText, badge, std, makeSea } from './hkit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, sets, setInfo, scene,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, Character, allChars } = E;

// ---------- open sea (x = 800) ----------
const SX = 800;
const ocean = group(scene, [SX, 0, 0]); sets.ocean = ocean;
setInfo.ocean = { center: [SX, 0, 0], bg: '#3a4550' };
const sea = makeSea(ocean, '#203242', 800);

const wood = mat('#3e2a1c', { roughness: 0.85 });
const deckM = mat('#8a6a48', { roughness: 0.9 });
const sailM = mat('#d6ccb4', { roughness: 1, side: THREE.DoubleSide });
function makeShip({ name = null, torn = false, davits = true } = {}) {
  const s = group(scene);
  const L = 26, Wd = 7;
  mesh(rbox(Wd, 4, L, 1.4), wood, s, [0, 1.2, 0]);
  mesh(new THREE.ConeGeometry(Wd / 2, 6, 4), wood, s, [0, 1.6, L / 2 + 2.2], [1, 1, 0.9], [Math.PI / 2, Math.PI / 4, 0]);
  mesh(rbox(Wd - 0.6, 0.2, L - 0.6, 0.1), deckM, s, [0, 3.25, 0]);
  for (const x of [-1, 1]) mesh(rbox(0.2, 0.8, L - 1, 0.08), wood, s, [x * (Wd / 2 - 0.15), 3.7, 0]);
  mesh(rbox(4, 2.0, 5, 0.2), mat('#5a4030', { roughness: 0.9 }), s, [0, 4.3, -7]);   // deck house
  mesh(rbox(2.2, 0.4, 2.2, 0.1), '#2a1e14', s, [0, 3.45, 3]);                        // hatch
  s.userData.masts = [];
  for (const z of [5.5, -3]) {
    const m = group(s, [0, 3.3, z]);
    mesh(new THREE.CylinderGeometry(0.22, 0.3, 22, 10), wood, m, [0, 11, 0]);
    for (let k = 0; k < 3; k++) {
      const y = 6 + k * 5.5, w = 9 - k * 2;
      mesh(new THREE.CylinderGeometry(0.1, 0.1, w, 8), wood, m, [0, y, 0], [1, 1, 1], [0, 0, Math.PI / 2]);
      const furled = torn ? (k + (z > 0 ? 0 : 1)) % 2 === 0 : false;
      const sail = mesh(new THREE.PlaneGeometry(w - 0.6, 4.6, 6, 4), sailM, m, [0, y - 2.4, 0.15]);
      if (furled) { sail.scale.set(1, 0.12, 1); sail.position.y = y - 0.3; }
      else if (torn) { sail.rotation.z = (hash(k + z) - 0.5) * 0.4; sail.scale.set(0.9, 0.85, 1); }
      const pos = sail.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getY(i) / 4.6 + 0.5) * Math.PI) * 0.7);
      sail.geometry.computeVertexNormals();
    }
    s.userData.masts.push(m);
  }
  if (davits) for (const z of [-11]) {
    mesh(cap(0.12, 3), wood, s, [Wd / 2 + 0.3, 5, z - 1.5], [1, 1, 1], [0, 0, -0.4]);
    mesh(cap(0.12, 3), wood, s, [Wd / 2 + 0.3, 5, z + 1.5], [1, 1, 1], [0, 0, -0.4]);
  }
  if (name) {
    const t = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#2a1e14'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8dcc0'; g.font = '700 58px serif'; g.textAlign = 'center'; g.fillText(name, w / 2, 66); });
    const plate = mesh(new THREE.PlaneGeometry(5.2, 1.0), new THREE.MeshBasicMaterial({ map: t }), s, [0, 2.4, -L / 2 - 0.72], [1, 1, 1], [0, Math.PI, 0]);
    s.userData.plate = plate;
  }
  return s;
}
const celeste = makeShip({ name: 'MARY CELESTE', torn: true });
const gratia = makeShip({ name: 'DEI GRATIA' });
addExtra('celeste', celeste, () => { celeste.position.set(SX, 0, 0); celeste.rotation.set(0, 0.4, 0); });
addExtra('gratia', gratia, () => { gratia.position.set(SX + 30, 0, 70); gratia.rotation.set(0, Math.PI + 0.2, 0); });
// rowing boat
function makeRowboat() {
  const b = group(scene);
  mesh(rbox(2.8, 1.2, 7, 0.5), mat('#6a4a30', { roughness: 0.9 }), b, [0, 0.4, 0]);
  mesh(rbox(2.4, 0.15, 6.4, 0.05), '#4a3220', b, [0, 0.95, 0]);
  b.userData.oars = [];
  for (const s of [-1, 1]) { const o = group(b, [s * 1.4, 1.1, 0.5]); mesh(cap(0.07, 4.2), '#a88a5a', o, [s * 1.6, -0.4, 0], [1, 1, 1], [0, 0, s * 1.2]); b.userData.oars.push(o); }
  return b;
}
const rowboat = makeRowboat();
addExtra('rowboat', rowboat, () => { rowboat.position.set(0, 0, 0); rowboat.rotation.set(0, 0, 0); rowboat.scale.setScalar(1); });
const lifeboat = makeRowboat();
addExtra('lifeboat', lifeboat, () => { lifeboat.position.set(0, 0, 0); lifeboat.rotation.set(0, 0, 0); lifeboat.scale.setScalar(1); });
// tiny silhouettes for the lifeboat flashback (simple capsules)
const tinyPeople = group(lifeboat);
for (let i = 0; i < 10; i++) { const p = group(tinyPeople, [((i % 2) - 0.5) * 1.1, 1.0, -2.6 + Math.floor(i / 2) * 1.2]); mesh(cap(0.32, 0.7), '#14161a', p, [0, 0.6, 0]); mesh(sph(0.3), '#14161a', p, [0, 1.4, 0]); if (i === 5) p.scale.setScalar(0.6); }
addExtra('tinyPeople', tinyPeople);
// a tentacle (for the theories)
const tent = group(scene);
for (let i = 0; i < 10; i++) mesh(sph(1.2 - i * 0.09, 16, 12), mat('#1d2a2a', { roughness: 0.6 }), tent, [Math.sin(i * 0.5) * i * 0.4, i * 1.4, 0]);
addExtra('tent', tent);
// reef rocks
const reef = group(ocean, [0, 0, 0]);
for (let i = 0; i < 9; i++) mesh(new THREE.DodecahedronGeometry(2 + hash(i) * 2.5, 0), mat('#2d2c2a', { flatShading: true }), reef, [(hash(i + 1) - 0.5) * 16, 0.3, (hash(i + 2) - 0.5) * 10], [1.4, 0.6, 1], [hash(i) * 3, hash(i + 4) * 3, 0]);
addExtra('reef', reef);

// ---------- you + two crewmates ----------
const you = makeYou({ sweater: '#2d3a4a', pants: '#3b3a36', hair: '#4a3020' });
const crew = [new Character({ sweater: '#5a3a2a', pants: '#2a2a2e', hair: '#1e1612', hairCover: 1.2 }), new Character({ sweater: '#3a4a3a', pants: '#2a2a2e', hair: '#6a4a2a', hairCover: 1.2 })];
crew.forEach(c => allChars.push(c));
const hat = group(you.head, [0, 0.75, 0]);
mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.5, 20), '#1d2430', hat, [0, 0, 0]); mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.06, 24), '#1d2430', hat, [0, -0.22, 0]);

// ---------- below decks (x = 950) ----------
const BX = 950;
const below = group(scene, [BX, 0, 0]); sets.below = below;
setInfo.below = { center: [BX, 0, 0], bg: '#0e0b08' };
const plankTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a3e28'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#523822' : '#5e422a'; g.fillRect(0, i * 32, w, 32); g.fillStyle = '#3a2616'; g.fillRect(0, i * 32, w, 2); } });
plankTex.wrapS = plankTex.wrapT = THREE.RepeatWrapping; plankTex.repeat.set(3, 3);
const plankM = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.9 });
mesh(new THREE.PlaneGeometry(40, 30), plankM, below, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]).castShadow = false;
mesh(new THREE.PlaneGeometry(40, 20), plankM, below, [0, 10, -6]).castShadow = false;
mesh(new THREE.PlaneGeometry(40, 20), plankM, below, [-9, 10, 0], [1, 1, 1], [0, Math.PI / 2, 0]).castShadow = false;
for (let i = 0; i < 6; i++) mesh(rbox(0.6, 0.6, 14, 0.1), '#2e1e12', below, [-8 + i * 3.2, 9.5, 0]);
// cabin: bunk, folded clothes, boots, toy, table, pipe, log book
mesh(rbox(7, 1.2, 3, 0.1), wood, below, [-4.5, 1.6, -4.2]);
mesh(rbox(6.6, 0.5, 2.6, 0.2), '#c9c0a8', below, [-4.5, 2.4, -4.2]);
for (let i = 0; i < 3; i++) mesh(rbox(1.4, 0.3, 1.0, 0.1), ['#3a4a6a', '#8a3a3a', '#d8d0bc'][i], below, [-6.4 + i * 1.6, 2.8, -4.0]);
for (const x of [-1.6, -1.0]) mesh(rbox(0.5, 1.1, 1.0, 0.2), '#1e1610', below, [x, 0.55, -2.4]);
mesh(rbox(3.6, 0.2, 2.4, 0.05), wood, below, [3.5, 3.0, -3.0]);
for (const [x, z] of [[2, -4], [5, -4], [2, -2], [5, -2]]) mesh(rbox(0.2, 3.0, 0.2, 0.05), wood, below, [x, 1.5, z]);
mesh(cap(0.05, 0.5), '#2a1a10', below, [2.6, 3.2, -2.4], [1, 1, 1], [0, 0, Math.PI / 2]); mesh(sph(0.12), '#2a1a10', below, [2.3, 3.25, -2.4]);
const logTex = canvasTex(512, 320, (g, w, h) => {
  g.fillStyle = '#efe4c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9b892'; g.fillRect(w / 2 - 2, 0, 4, h);
  g.fillStyle = '#2a2236'; g.font = 'italic 700 22px serif';
  ['Nov 24  Wind S.W.  fine', 'Nov 25  5 a.m.  made island', '  of S. Maria bore S.S.W.', '  8 a.m.  6 miles', '', '', ''].forEach((l, i) => g.fillText(l, 20, 40 + i * 34));
  g.fillStyle = '#b4a684'; for (let i = 0; i < 8; i++) g.fillRect(w / 2 + 20, 34 + i * 34, w / 2 - 40, 2);
});
const logbook = mesh(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshStandardMaterial({ map: logTex, roughness: 0.9 }), below, [4.0, 3.13, -3.0], [1, 1, 1], [-Math.PI / 2, 0, 0]);
// toy: a little wooden horse
const toy = group(below, [-1.0, 0, 0.8]);
mesh(rbox(1.0, 0.45, 0.4, 0.15), '#c9884a', toy, [0, 0.8, 0]); mesh(rbox(0.35, 0.5, 0.35, 0.1), '#c9884a', toy, [0.5, 1.2, 0]);
for (const [x, z] of [[-0.35, -0.12], [0.35, -0.12], [-0.35, 0.12], [0.35, 0.12]]) mesh(cap(0.06, 0.4), '#9a6a3a', toy, [x, 0.35, z]);
mesh(new THREE.TorusGeometry(0.25, 0.04, 8, 16), '#b22', toy, [0, 0.15, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
// food stores + barrels
for (let i = 0; i < 6; i++) mesh(rbox(1.4, 1.2, 1.2, 0.08), '#8a6a42', below, [4 + (i % 3) * 1.5, 0.6 + Math.floor(i / 3) * 1.2, 2.8]);
for (let i = 0; i < 3; i++) mesh(cap(0.6, 0.6), '#d8cdb0', below, [7.8, 0.6, 1.2 + i * 1.2], [1, 0.8, 1]);
const barrels = group(below, [0, 0, 0]);
for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) {
  const b = mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.7, 16), mat('#6a4628', { roughness: 0.8 }), barrels, [-6 + i * 1.5, 0.75 + r * 1.45, 6 + (r % 2) * 0.3], [1, 1, 1], [0, 0, Math.PI / 2]);
  for (const s of [-0.55, 0.55]) mesh(new THREE.TorusGeometry(0.72, 0.05, 6, 20), '#2a2a2e', b, [0, s, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
}
const lantern = new THREE.PointLight(0xffb060, 0, 26, 1.4); E.scene.add(lantern);
const lanternMesh = mesh(rbox(0.5, 0.7, 0.5, 0.1), mat('#ffcf7a', { emissive: '#ffb050', emissiveIntensity: 2 }), scene);
addExtra('lanternMesh', lanternMesh);

// ---------- staging ----------
function sea_(chars = [], show = [], o = {}) {
  stage({ set: 'ocean', chars, show });
  mood({ fog: '#3a4550', near: 25, far: 170, hemiI: 0.6, sunI: 0.6, exposure: 1.0, bg: '#3a4550', ...o });
  lantern.intensity = 0; hat.visible = true;
}
function hold(chars = [], show = []) {
  stage({ set: 'below', chars, show: ['lanternMesh', ...show] });
  mood({ fog: '#0e0b08', near: 8, far: 34, hemiI: 0.22, sunI: 0.15, exposure: 0.95, bg: '#0e0b08' });
  E.setLight([BX, 0, 0]);
}
function swingLantern(t, x, y, z) {
  const sw = Math.sin(t * 1.6) * 0.6;
  lantern.position.set(x + sw, y, z); lantern.intensity = 34; lanternMesh.position.set(x + sw, y + 0.3, z);
}
const rock = (s, t, amt = 1) => { s.rotation.z = Math.sin(t * 0.9) * 0.05 * amt; s.rotation.x = Math.sin(t * 0.6 + 1) * 0.025 * amt; s.position.y = Math.sin(t * 0.8) * 0.3 * amt; };
const wave = (t) => sea.userData.animate(t, 0.7);

export const SHOTS = {
  date(lt, d) {
    sea_([], ['celeste']); wave(lt); rock(celeste, lt);
    cam([SX + 34 - lt, 10, 44 - lt * 1.5], [SX, 8, 0], 40);
    return { overlays: [...std(), bigText('MARY CELESTE', 470, 70, '#ffffff', 0.2), bigText('ATLANTIC, 1872', 560, 40, '#c81e1e', 0.6), badge('TRUE STORY', 0.8)] };
  },
  sailor(lt, d) {
    sea_([you], ['gratia', 'celeste']); wave(lt + 3); rock(gratia, lt, 0.6); rock(celeste, lt, 1.2);
    gratia.position.set(SX + 8, gratia.position.y, 34);
    you.root.position.set(SX + 8 - 1.6, 3.35 + gratia.position.y, 34 - 6); you.root.rotation.y = Math.PI + 0.3;
    sway(you, lt, 0.4); you.face({ lid: 0.3, brow: 0.3, look: [0, 0] });
    cam([SX + 21, 6.5, 22], [SX + 6.2, 5.8, 28.5], 42);
    return { overlays: [...std(), card('YOUR SHIP', 'DEI GRATIA', '4 DECEMBER 1872', 0.3)] };
  },
  drifting(lt, d) {
    sea_([], ['celeste']); wave(lt + 6); rock(celeste, lt, 1.4);
    celeste.rotation.y = 0.4 + lt * 0.03;
    cam([SX - 62, 10, 46], [SX, 9, 0], 34);
    return { overlays: [...std(), card('STEERING', 'NOBODY', 'SAILS TORN', 0.4)] };
  },
  name(lt, d) {
    sea_([], ['celeste']); wave(lt + 9); rock(celeste, lt, 0.8);
    celeste.rotation.y = Math.PI * 0.1;
    const pz = -13 - 0.8;
    const sternW = new THREE.Vector3(Math.sin(celeste.rotation.y) * pz, 2.4, Math.cos(celeste.rotation.y) * pz);
    cam([SX + sternW.x - 3.5, 4.0, sternW.z - 13 + lt * 0.4], [SX + sternW.x, 3.0, sternW.z], 40);
    return { overlays: [...std()] };
  },
  signal(lt, d) {
    sea_([you], ['gratia', 'celeste']); wave(lt + 12); rock(gratia, lt, 0.6); rock(celeste, lt + 2, 1.2);
    gratia.position.set(SX + 8, gratia.position.y, 34);
    you.root.position.set(SX + 6.4, 3.35 + gratia.position.y, 28); you.root.rotation.y = Math.PI + 0.3;
    you.arm(1, 2.7, 0.3 + Math.sin(lt * 9) * 0.4); you.arm(0, 2.7, 0.3 - Math.sin(lt * 9) * 0.4);
    you.face({ lid: 0.2, brow: 0.6, mouth: 0.5 });
    cam([SX + 21, 6.5, 22], [SX + 6.2, 6.2, 28.5], 44);
    return { overlays: [...std(), card('REPLY', 'NONE', '', 0.6)] };
  },
  row(lt, d) {
    sea_([you, ...crew], ['celeste', 'rowboat']); wave(lt + 15); rock(celeste, lt, 1);
    const p = lt / d;
    rowboat.position.set(SX + 9, 0.2 + Math.sin(lt * 1.5) * 0.2, lerp(22, 12, p)); rowboat.rotation.y = Math.PI + 0.25;
    rowboat.userData.oars.forEach((o, i) => { o.rotation.x = Math.sin(lt * 4) * 0.6; });
    const bp = rowboat.position;
    you.root.position.set(bp.x, bp.y + 1.0 - 1.6, bp.z - 2.0); you.root.rotation.y = Math.PI + 0.25;
    crew[0].root.position.set(bp.x - 0.4, bp.y - 0.6, bp.z + 0.3); crew[0].root.rotation.y = 0.25;
    crew[1].root.position.set(bp.x + 0.4, bp.y - 0.6, bp.z + 2.4); crew[1].root.rotation.y = 0.25;
    for (const c of crew) { c.arm(0, 1.2 + Math.sin(lt * 4) * 0.4, 0.2); c.arm(1, 1.2 + Math.sin(lt * 4) * 0.4, 0.2); }
    cam([SX + 22, 6, 26], [SX + 8, 4, 10], 44);
    return { overlays: [...std()] };
  },
  deck(lt, d) {
    sea_([you], ['celeste']); wave(lt + 18); rock(celeste, lt, 0.5);
    celeste.rotation.y = 0;
    you.root.position.set(SX + 1.2, 3.35 + celeste.position.y, -3 + lt * 0.8); you.root.rotation.y = 0;
    you.walk(lt, 0.7, 0.3); you.face({ lid: 0.2, brow: 0.7, look: [Math.sin(lt * 1.5) * 0.7, 0] });
    you.head.rotation.y = Math.sin(lt * 1.5) * 0.5;
    cam([SX + 2.5, 8.5, 14], [SX + 1.0, 5.5, 0], 46);
    return { overlays: [...std(), card('ON DECK', '0 CREW', '', 0.5)] };
  },
  below(lt, d) {
    hold([you]); swingLantern(lt, BX - 3, 7.5, 0.5);
    you.root.position.set(BX - 3, 0, 1.5); you.root.rotation.y = Math.PI - 0.3;
    you.face({ lid: 0.1, brow: 0.9, look: [-0.5, 0] });
    cam([BX + 5, 6.5, 12.5], [BX - 3, 3.6, -1.5], 44);
    return { overlays: [...std(), vignette(0.9), card('BELOW DECK', '0 CREW', '', 0.3)] };
  },
  cabin(lt, d) {
    hold(); swingLantern(lt, BX - 1, 6.0, 2.5);
    cam([BX - 1.0, 2.8, 4.2 - lt * 0.2], [BX - 1.0, 0.9, 0.8], 40);
    return { overlays: [...std(), vignette(0.9), card('ON BOARD', '10 PEOPLE', 'INCLUDING A 2 YEAR OLD', 0.8)] };
  },
  food(lt, d) {
    hold(); swingLantern(lt, BX + 5, 6.0, 4.0);
    cam([BX + 9.5, 5.0, 5.5 - lt * 0.2], [BX + 5.5, 1.4, 2.6], 42);
    return { overlays: [...std(), vignette(0.85), card('FOOD', '6 MONTHS', 'FRESH WATER: PLENTY', 0.3)] };
  },
  things(lt, d) {
    hold(); swingLantern(lt, BX - 3, 6.0, 0.5);
    cam([BX - 2.5, 5.2, 3.8 - lt * 0.2], [BX - 3.6, 2.0, -3.6], 42);
    return { overlays: [...std(), vignette(0.85), card('LEFT BEHIND', 'EVERYTHING', 'CLOTHES. BOOTS. PIPES.', 0.3)] };
  },
  cargo(lt, d) {
    hold(); swingLantern(lt, BX - 1, 7, 9.5);
    cam([BX + 6, 5.5, 15 - lt * 0.3], [BX - 1, 2.0, 6], 44);
    return { overlays: [...std(), vignette(0.85), card('CARGO', '1,701 BARRELS', 'ALCOHOL. 9 EMPTY.', 0.3)] };
  },
  lifeboat(lt, d) {
    sea_([you], ['celeste']); wave(lt + 21); rock(celeste, lt, 0.5);
    celeste.rotation.y = 0;
    you.root.position.set(SX + 1.0, 3.35 + celeste.position.y, -10.5); you.root.rotation.y = Math.PI / 2;
    you.face({ lid: 0.1, brow: 1, mouth: 0.4, look: [0, -0.4] });
    cam([SX + 13, 8, -2], [SX + 3.5, 4.2, -11], 42);
    return { overlays: [...std(), card('LIFEBOAT', 'GONE', '', 0.4)] };
  },
  log(lt, d) {
    hold(); swingLantern(lt, BX + 3, 5.5, -1.5);
    cam([BX + 4.0, 5.8, -1.8 - lt * 0.05], [BX + 4.0, 3.1, -3.0], 36);
    return { overlays: [...std(), vignette(0.9), card('LAST LOG ENTRY', '25 NOV', '9 DAYS AGO', 0.6)] };
  },
  ten(lt, d) {
    sea_([], ['celeste', 'lifeboat', 'tinyPeople'], { fog: '#2c3640', bg: '#2c3640' }); wave(lt + 24); rock(celeste, lt, 1);
    lifeboat.position.set(SX + 12 + lt * 1.2, 0.2 + Math.sin(lt * 1.6) * 0.25, 16 + lt * 2.2); lifeboat.rotation.y = 0.5;
    lifeboat.scale.setScalar(1.3);
    lifeboat.userData.oars.forEach(o => o.rotation.x = Math.sin(lt * 4) * 0.6);
    cam([SX + 30, 14, 52], [SX + 10, 3, 12], 42);
    return { overlays: [tint('rgba(60,70,90,0.25)'), ...std(), vignette(0.9), card('THE LIFEBOAT', '10 PEOPLE', '1,000 MILES OF OCEAN', 0.4)] };
  },
  never(lt, d) {
    sea_([], [], { fog: '#2c3640', bg: '#2c3640', near: 10, far: 90 }); wave(lt + 27);
    cam([SX, 5, 30 - lt * 0.5], [SX, 3, -10], 40);
    return { overlays: [...std(), vignette(0.95), bigText('NEVER SEEN AGAIN', 560, 66, '#c81e1e', 0.2)] };
  },
  theories(lt, d) {
    sea_([], ['celeste', 'tent'], { fog: '#1e2630', bg: '#1e2630', hemiI: 0.35, exposure: 0.85 }); wave(lt + 30); rock(celeste, lt, 1.2);
    const r = easeOut(clamp((lt - d * 0.25) / (d * 0.4)));
    tent.position.set(SX + 13, -14 + r * 12, 12); tent.rotation.z = 0.3 + Math.sin(lt * 1.5) * 0.2;
    const words = ['PIRATES?', 'SEA MONSTER?', 'NOBODY KNOWS.'];
    const i = Math.min(2, Math.floor(lt / (d / 3)));
    cam([SX + 30, 9, 40], [SX - 4, 7, -4], 42);
    return { overlays: [...std(), vignette(0.95), lightning([d * 0.35]), bigText(words[i], 330, 72, i === 2 ? '#ff3b3b' : '#ffffff', i * d / 3)] };
  },
  reef(lt, d) {
    sea_([], ['celeste', 'reef'], { fog: '#3a2a2a', bg: '#3a2a2a', sunCol: '#ffb08a', hemiI: 0.5 }); wave(lt + 33);
    const p = easeOut(clamp(lt / (d * 0.55)));
    celeste.position.set(SX + lerp(-20, -4, p), lerp(0, -1.2, p), 0); celeste.rotation.set(p * 0.06, Math.PI / 2, p * 0.25);
    const hit = lt > d * 0.55;
    const fade = clamp((lt - (d - 1.3)) / 1.0);
    cam([SX + 14, 8, 30], [SX - 4, 4, 0], 42);
    return { overlays: [...std(), vignette(0.9), hit ? card('JANUARY 1885', 'WRECKED', 'ON PURPOSE', d * 0.55) : null, blackFade(fade)], shake: hit && lt < d * 0.55 + 0.4 ? Math.sin(lt * 60) * 0.08 : 0 };
  },
};
