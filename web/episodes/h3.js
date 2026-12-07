import * as E from '../engine.js';
import { makeYou, mood, vignette, grain, rain, lightning, blackFade, tint, bigText, badge, std } from './hkit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, sets, setInfo, scene,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, Character, allChars } = E;

// ---------- the mountain (x = 1100) ----------
const MX = 1100;
const mt = group(scene, [MX, 0, 0]); sets.mt = mt;
setInfo.mt = { center: [MX, 0, 0], bg: '#8a98aa' };
const snowM = mat('#eef3f8', { roughness: 0.95 });
const g0 = mesh(new THREE.PlaneGeometry(400, 400, 60, 60), snowM, mt, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); g0.castShadow = false;
{ const p = g0.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 0.05) * 0.6 + Math.cos(y * 0.07) * 0.5 + (y > 20 ? (y - 20) * 0.18 : 0)); } g0.geometry.computeVertexNormals(); }
// far peaks
for (let i = 0; i < 9; i++) { const x = (i - 4) * 40 + (hash(i) - 0.5) * 20, h = 30 + hash(i + 3) * 30; mesh(new THREE.ConeGeometry(h * 0.9, h, 6), mat('#d9e2ec', { flatShading: true }), mt, [x, h / 2 - 2, -120 - hash(i + 1) * 40]); }
// forest downhill (+z)
const pine = (parent, x, z, s = 1) => { const t = group(parent, [x, 0, z]); t.scale.setScalar(s); mesh(new THREE.CylinderGeometry(0.25, 0.35, 2, 8), '#3a2a1e', t, [0, 1, 0]); for (let k = 0; k < 3; k++) mesh(new THREE.ConeGeometry(2.2 - k * 0.5, 3, 8), mat('#1f3a2c', { flatShading: true }), t, [0, 2.6 + k * 1.6, 0]); mesh(new THREE.ConeGeometry(1.0, 1.2, 8), '#f4f8fb', t, [0, 6.3, 0]); return t; };
for (let i = 0; i < 40; i++) pine(mt, (hash(i) - 0.5) * 90, 55 + hash(i + 9) * 60, 0.8 + hash(i + 4) * 0.8);
// the cedar
const CED = [6, 0, 62];
const cedar = pine(mt, CED[0], CED[2], 2.2);
const fire = group(mt, [CED[0] + 3, 0.2, CED[2] + 3]);
for (let i = 0; i < 5; i++) mesh(cap(0.18, 1.6), '#1e1612', fire, [0, 0.2, 0], [1, 1, 1], [Math.PI / 2, i * 0.7, 0.2]);
mesh(new THREE.CircleGeometry(1.3, 20), '#3a3a3c', fire, [0, 0.05, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]);
// tent (ridge tent, half buried)
const tent = group(mt, [0, 0, 0]);
{
  const sh = new THREE.Shape(); sh.moveTo(-1.8, 0); sh.lineTo(0, 2.3); sh.lineTo(1.8, 0); sh.lineTo(-1.8, 0);
  const tg = new THREE.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: false });
  mesh(tg, mat('#7d7a5a', { roughness: 0.95, side: THREE.DoubleSide }), tent, [0, 0, -4.5]);
  mesh(rbox(2.4, 1.0, 9.6, 0.4), snowM, tent, [-2.6, 0.3, 0], [1, 1, 1], [0, 0, 0.25]);
  for (let i = 0; i < 5; i++) mesh(sph(1.1, 12, 8), snowM, tent, [-1.6 + hash(i) * 0.6, 1.2 + hash(i + 2) * 0.4, -3.6 + i * 1.8], [1.2, 0.5, 1.1]);
}
// the slash on the downhill side (+x face)
const slash = group(tent, [0.95, 1.05, 0.5]); slash.rotation.z = -0.9;
const gash = mesh(new THREE.PlaneGeometry(0.35, 3.6), new THREE.MeshBasicMaterial({ color: '#0a0a0a', side: THREE.DoubleSide }), slash, [0, 0, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
const flap = mesh(new THREE.PlaneGeometry(0.6, 3.4), mat('#6e6b4e', { side: THREE.DoubleSide }), slash, [0.1, 0, 0.3], [1, 1, 1], [0, Math.PI / 2 - 0.5, 0]);
for (let i = 0; i < 2; i++) mesh(new THREE.PlaneGeometry(0.25, 2.2), new THREE.MeshBasicMaterial({ color: '#0a0a0a', side: THREE.DoubleSide }), tent, [0.95 - i * 0.02, 0.8, 2.4 + i * 1.1], [1, 1, 1], [0, Math.PI / 2, 0.9]);
// inside: boots, coats, food (visible through the cut)
const inside = group(tent, [0, 0, 0]);
for (let i = 0; i < 9; i++) mesh(rbox(0.5, 0.6, 0.9, 0.2), '#2a1e16', inside, [-0.6 + (i % 2) * 0.5, 0.3, -3.6 + i * 0.8]);
for (let i = 0; i < 4; i++) mesh(rbox(1.2, 0.3, 1.2, 0.15), ['#5a3a2a', '#2e3a52', '#4a4a30', '#6a2a2a'][i], inside, [0.2, 0.35, -2 + i * 1.3]);
const insideLight = new THREE.PointLight(0xbcd0ff, 0, 8, 1.5); insideLight.position.set(MX + 0.2, 1.6, 0.5); scene.add(insideLight);

// footprints: 9 tracks heading downhill
const prints = group(mt);
const printM = mat('#b9c6d4', { roughness: 1 });
for (let k = 0; k < 9; k++) for (let i = 0; i < 26; i++) {
  const z = 4 + i * 2.2, x = 2.5 + (k - 4) * 0.55 + Math.sin(i * 0.4 + k) * 0.6 + i * 0.05;
  const f = mesh(new THREE.CircleGeometry(0.22, 10), printM, prints, [x + (i % 2 ? 0.18 : -0.18), 0.62 + Math.sin(x * 0.05) * 0, z], [0.8, 1.6, 1], [-Math.PI / 2, 0, 0]);
  f.castShadow = false;
}
prints.children.forEach(f => { const x = f.position.x, z = f.position.z; f.position.y = Math.sin(x * 0.05) * 0.6 + Math.cos(-z * 0.07) * 0.5 + 0.03; });
// memorial markers (no bodies shown)
const markers = group(mt);
const markerAt = (x, z) => { const m = group(markers, [x, 0, z]); mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), '#3a2a1e', m, [0, 1.2, 0]); mesh(new THREE.PlaneGeometry(0.7, 0.45), mat('#c81e1e', { side: THREE.DoubleSide }), m, [0.38, 2.1, 0]); return m; };
const mTree = [markerAt(CED[0] + 2, CED[2] + 1.5), markerAt(CED[0] + 4.5, CED[2] + 0.5)];
const mLine = [markerAt(4.5, 46), markerAt(3.2, 30), markerAt(2.6, 16)];
// ravine (x offset, further downhill)
const RV = [-26, 0, 80];
const ravine = group(mt, RV);
for (const s of [-1, 1]) mesh(rbox(7, 8, 30, 2.0), mat('#8a96a4', { flatShading: true, roughness: 1 }), ravine, [s * 7.0, 1.5, 0], [1, 1, 1], [0, 0, s * 0.45]);
const mRav = [-1.5, -0.5, 0.5, 1.5].map((x, i) => { const m = markerAt(RV[0] + x * 1.5, RV[2] + (i - 1.5) * 2.2); m.position.y = 0.4; return m; });
// small avalanche slab
const slab = mesh(rbox(9, 1.3, 7, 0.4), mat('#b8c8da', { roughness: 0.9 }), mt, [0, 0, 0]);
addExtra('slab', slab, () => { slab.position.set(MX - 6, 3, -2); slab.rotation.set(0, 0, 0.3); });

// ---------- you + searchers ----------
const you = makeYou({ sweater: '#c2471e', pants: '#2b2f3a', hair: '#3a2a1e' });
const hatFor = (c, col = '#5a4632') => { const h = group(c.head, [0, 0.62, 0]); mesh(new THREE.CylinderGeometry(1.05, 1.12, 0.9, 20), col, h, [0, 0, 0]); for (const s of [-1, 1]) mesh(rbox(0.3, 0.9, 0.7, 0.15), col, h, [s * 1.05, -0.65, 0]); return h; };
const yourHat = hatFor(you);
const team = [new Character({ sweater: '#3a4a5a', pants: '#2b2f3a', hair: '#2a1e16', hairCover: 1.2 }), new Character({ sweater: '#5a4a3a', pants: '#2b2f3a', hair: '#6a4a2a', hairCover: 1.2 })];
team.forEach(c => { allChars.push(c); hatFor(c, '#3a3a3e'); });
const hatsOff = (k) => { [yourHat].forEach(h => h.visible = k < 0.5); };

// ---------- staging ----------
function snow(chars = [], show = [], o = {}) {
  stage({ set: 'mt', chars, show });
  mood({ fog: '#8a98aa', near: 30, far: 200, hemiI: 0.75, sunI: 0.5, sunCol: '#cfe0ff', exposure: 1.0, bg: '#8a98aa', ...o });
  hemi_();
  insideLight.intensity = 0; yourHat.visible = true; flap.rotation.y = Math.PI / 2 - 0.5;
}
function hemi_() { E.hemi.groundColor.set('#cfd8e6'); }
const night = { fog: '#1a2232', bg: '#1a2232', hemiI: 0.4, sunI: 0.25, exposure: 0.85 };
const flurries = (a = 0.85) => ({ type: 'custom', draw: (ctx, age, gt) => {
  for (let i = 0; i < 160; i++) {
    const sp = 120 + hash(i + 7) * 200;
    const x = (hash(i) * 900 - gt * 260 * (0.6 + hash(i + 2))) % 900; const xx = x < 0 ? x + 900 : x;
    const y = (hash(i + 3) * 1280 + gt * sp) % 1280;
    ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(xx - 90, y, 1.5 + hash(i + 5) * 3.5, 0, 7); ctx.fill();
  }
} });
const walkTeam = (lt, base, dir = 1) => {
  [you, ...team].forEach((c, i) => {
    c.root.position.set(base[0] + (i - 1) * 2.6, base[1], base[2] + i * 1.6 - lt * 0.9 * dir); c.root.rotation.y = dir > 0 ? Math.PI : 0;
    c.walk(lt + i * 0.3, 0.8, 0.45); c.torso.rotation.x = 0.15;
  });
};

export const SHOTS = {
  date(lt, d) {
    snow([], [], night);
    cam([MX + 20 - lt, 9, 30], [MX, 2, -6], 40);
    return { overlays: [flurries(0.7), ...std(), bigText('DYATLOV PASS', 470, 68, '#ffffff', 0.2), bigText('URAL MOUNTAINS, 1959', 560, 38, '#c81e1e', 0.6), badge('TRUE STORY', 0.8)] };
  },
  missing(lt, d) {
    snow([you, ...team]);
    walkTeam(lt, [MX + 4, 0.5, 40]);
    you.face({ lid: 0.25, brow: 0.5 });
    cam([MX + 20, 8, 60], [MX + 3, 3, 34], 44);
    return { overlays: [flurries(), ...std(), card('MISSING', '9 HIKERS', 'ALL EXPERIENCED', 0.3)] };
  },
  slope(lt, d) {
    snow([you], [], {});
    you.root.position.set(MX + 8.5, 0.4, 6.5); you.root.rotation.y = -2.0;
    you.face({ lid: 0.15, brow: 0.8, look: [0.2, 0] });
    cam([MX + 17, 6.5, 17 - lt * 0.4], [MX + 2, 1.8, 0], 42);
    return { overlays: [flurries(0.6), ...std(), card('THE LOCALS CALL IT', 'DEAD MOUNTAIN', 'KHOLAT SYAKHL', 0.3)] };
  },
  cut(lt, d) {
    snow([], [], {});
    flap.rotation.y = Math.PI / 2 - 0.5 + Math.sin(lt * 5) * 0.25;
    cam([MX + 7.5, 2.6, 2.6 - lt * 0.15], [MX + 0.9, 1.1, 0.4], 40);
    return { overlays: [flurries(0.5), ...std(), card('TENT', 'CUT OPEN', 'FROM THE INSIDE', 0.6)] };
  },
  boots(lt, d) {
    snow([], [], { fog: null });
    insideLight.intensity = 8;
    insideLight.position.set(MX + 0.3, 1.7, 2.5);
    cam([MX + 0.5, 1.6, 3.8 - lt * 0.2], [MX - 0.4, 0.3, -1.5], 52);
    return { overlays: [...std(), vignette(0.9), card('LEFT BEHIND', 'BOOTS', 'COATS. FOOD. EVERYTHING.', 0.3)] };
  },
  prints(lt, d) {
    snow([], [], {});
    cam([MX + 10, 7, -2 + lt * 0.6], [MX + 2.5, 0, 26], 44);
    return { overlays: [flurries(0.5), ...std(), card('FOOTPRINTS', '9 SETS', 'WALKING. NOT RUNNING.', 0.3)] };
  },
  socks(lt, d) {
    snow([], [], {});
    cam([MX + 3.6, 2.6, 18 + lt * 0.2], [MX + 2.4, 0.5, 23], 40);
    return { overlays: [flurries(0.5), ...std(), card('ON THEIR FEET', 'SOCKS', 'SOME BAREFOOT', 0.3)] };
  },
  cold(lt, d) {
    snow([], [], night);
    cam([MX + 6, 3, 30 - lt * 0.3], [MX + 2, 2, 0], 40);
    return { overlays: [flurries(1), tint('rgba(120,160,255,0.12)'), ...std(), bigText('-30°C', 560, 130, '#bfe0ff', 0.2)] };
  },
  tree(lt, d) {
    snow([], [], {});
    cam([MX + CED[0] + 20, 7, CED[2] + 22 - lt * 0.4], [MX + CED[0] + 2, 4, CED[2]], 42);
    return { overlays: [flurries(0.5), ...std(), card('A CEDAR TREE', '1.5 KM', 'FROM THE TENT', 0.3)] };
  },
  two(lt, d) {
    snow([you, ...team], [], {});
    [you, ...team].forEach((c, i) => { c.root.position.set(MX + CED[0] + 1 + i * 2.4, 0.5, CED[2] + 6.5 + (i % 2)); c.root.rotation.y = Math.PI + (i - 1) * 0.2; c.head.rotation.x = 0.35; c.face({ lid: 0.55, brow: 0.9 }); });
    hatsOff(clamp(lt / (d * 0.6)));
    you.arm(1, lt > d * 0.6 ? 1.0 : 0.2, 0.2);
    cam([MX + CED[0] + 16, 7, CED[2] + 26], [MX + CED[0] + 3, 3, CED[2] + 3], 42);
    return { overlays: [flurries(0.4), ...std(), vignette(0.9)] };
  },
  three(lt, d) {
    snow([], [], {});
    cam([MX + 6, 3.2, 54 - lt * 0.6], [MX + 1, 1.2, 0], 40);
    return { overlays: [flurries(0.5), ...std(), card('FOUND', '3 MORE', 'FACING THE TENT', 0.4)] };
  },
  may(lt, d) {
    snow([], [], { fog: '#a8b4c0', bg: '#a8b4c0', hemiI: 0.9, sunCol: '#fff2d8' });
    cam([MX + RV[0] + 3, 9, RV[2] + 26 - lt * 0.4], [MX + RV[0], 0.5, RV[2]], 42);
    return { overlays: [...std(), card('MAY 1959', 'THE LAST 4', 'DEEP IN A RAVINE', 0.3)] };
  },
  injuries(lt, d) {
    snow([], [], night);
    cam([MX + 12, 4, 18 - lt * 0.3], [MX, 1.5, 0], 38);
    return { overlays: [flurries(0.7), ...std(), vignette(0.95), card('INJURIES', 'UNEXPLAINED', 'NO OTHER FOOTPRINTS', 0.3)] };
  },
  avalanche(lt, d) {
    snow([], ['slab'], {});
    const p = easeOut(clamp(lt / (d * 0.7)));
    slab.position.set(MX - 9 + p * 6, 3.5 - p * 2.2, -2); slab.rotation.z = 0.3 - p * 0.25;
    cam([MX + 13, 7, 16], [MX - 2, 1.6, 0], 42);
    return { overlays: [...std(), badge('OFFICIAL EXPLANATION', 0.2), card('CAUSE', 'AVALANCHE?', 'A SMALL SNOW SLAB', 0.6)] };
  },
  but(lt, d) {
    snow([], [], night);
    flap.rotation.y = Math.PI / 2 - 0.5 + Math.sin(lt * 4) * 0.3;
    insideLight.intensity = 2;
    cam([MX + 5.5, 1.8, 2.5 - lt * 0.25], [MX + 0.9, 1.1, 0.3], 40);
    return { overlays: [flurries(0.6), ...std(), vignette(0.95)] };
  },
  safer(lt, d) {
    snow([], [], night);
    const fade = clamp((lt - (d - 1.6)) / 1.2);
    cam([MX + 3 + lt * 0.2, 9 + lt * 0.4, -10 - lt * 0.4], [MX + 3, 0, 40], 44);
    return { overlays: [flurries(0.8), ...std(), vignette(0.95), bigText('WHAT DID THEY SEE?', 480, 56, '#ff3b3b', d * 0.55), blackFade(fade)] };
  },
};
