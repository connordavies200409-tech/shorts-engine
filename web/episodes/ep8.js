import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk, mateClose, lazyTex } from './kit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, fridge, fridgeGlow, sets,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, onSphere } = E;

// ---------- microwave on the counter ----------
const MX = -1.8, MY = 3.53, MZ = -4.6;
const mw = group(sets.kitchen, [MX, MY, MZ]);
mesh(rbox(3.0, 1.8, 2.0, 0.15), '#e9ecef', mw, [0, 0.9, 0]);
mesh(rbox(0.7, 1.5, 0.08, 0.04), '#2b2f36', mw, [1.05, 0.9, 1.0]);
// cavity (seen when the door is open)
const cavity = mesh(new THREE.PlaneGeometry(1.9, 1.4), new THREE.MeshBasicMaterial({ color: '#ffe7a8' }), mw, [-0.35, 0.9, 1.005]);
cavity.castShadow = false;
// display
const dispC = document.createElement('canvas'); dispC.width = 256; dispC.height = 96;
const dispT = new THREE.CanvasTexture(dispC); dispT.colorSpace = THREE.SRGBColorSpace;
mesh(new THREE.PlaneGeometry(0.6, 0.24), new THREE.MeshBasicMaterial({ map: dispT }), mw, [1.05, 1.4, 1.05]).castShadow = false;
function setDisplay(text) {
  if (dispC.dataset.t === text) return;
  const g = dispC.getContext('2d');
  g.fillStyle = '#0d1a12'; g.fillRect(0, 0, 256, 96);
  g.fillStyle = '#5cff8a'; g.font = '900 72px Mont, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 52);
  dispC.dataset.t = text; dispT.needsUpdate = true;
}
for (let i = 0; i < 3; i++) mesh(sph(0.09), '#c9ccd1', mw, [1.05, 0.95 - i * 0.28, 1.06], [1, 1, 0.5]);
// door with rotating-pizza window
const hingeG = group(mw, [-1.45, 0, 1.02]);
const door = group(hingeG, [1.1, 0, 0]);
mesh(rbox(2.2, 1.6, 0.1, 0.05), '#d7dbe0', door, [0, 0.9, 0.02]);
const winC = document.createElement('canvas'); winC.width = 256; winC.height = 256;
{
  const g = winC.getContext('2d');
  g.fillStyle = '#ffd36a'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#f7f1e3'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill();
  g.fillStyle = '#e8a33c'; g.beginPath(); g.arc(128, 128, 86, 0, 7); g.fill();
  g.fillStyle = '#f2d06b'; g.beginPath(); g.arc(128, 128, 76, 0, 7); g.fill();
  g.fillStyle = '#c8322a'; [[100, 100], [160, 110], [120, 160], [165, 165], [90, 140], [135, 120]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); });
}
const winT = new THREE.CanvasTexture(winC); winT.colorSpace = THREE.SRGBColorSpace; winT.center.set(0.5, 0.5);
const winMat = new THREE.MeshBasicMaterial({ map: winT, color: '#ffffff' });
mesh(new THREE.PlaneGeometry(1.25, 1.25), winMat, door, [-0.15, 0.9, 0.08]).castShadow = false;
mesh(cap(0.06, 0.9), '#8a959c', door, [0.85, 0.9, 0.12]);
const mwLight = new THREE.PointLight(0xffc35a, 0, 10, 1.6); mwLight.position.set(MX - 0.3, MY + 0.9, MZ + 2.0); E.scene.add(mwLight);
function mwState({ open = 0, on = false, t = 0, disp = '2:00' } = {}) {
  mw.position.y = MY; hingeG.rotation.y = -open * 1.7;
  winT.rotation = on ? t * 2.2 : 0;
  winMat.color.set(on ? '#ffffff' : '#8c8c8c');
  mwLight.intensity = on ? 14 + Math.sin(t * 30) * 1.5 : 0;
  setDisplay(disp);
}
const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

// pizza on a plate
const pizza = group(E.scene);
mesh(new THREE.CylinderGeometry(0.85, 0.75, 0.08, 32), '#ffffff', pizza, [0, 0, 0]);
mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.1, 32), '#e8a33c', pizza, [0, 0.07, 0]);
mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.04, 32), '#f2d06b', pizza, [0, 0.13, 0]);
for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16), '#c8322a', pizza, [Math.sin(i * 2.1) * 0.35, 0.16, Math.cos(i * 2.1) * 0.35]);
addExtra('pizza', pizza, () => { pizza.position.set(0, 0, 0); pizza.rotation.set(0, 0, 0); pizza.scale.setScalar(1); });

// growing beard
const beard = group(hero.head);
const beardM = mesh(sph(0.75, 24, 16), '#6b4528', beard, [0, -0.85, 0.45], [1.15, 0.8, 0.7]);
const tache = mesh(cap(0.12, 0.7), '#6b4528', beard, [0, -0.32, 0.92], [1, 1, 0.7], [0, 0, Math.PI / 2]);
addExtra('beard', beard, () => setBeard(1));
function setBeard(k) { // k: 0..2.5 length
  beardM.scale.set(1.15, 0.55 + k * 0.55, 0.7); beardM.position.y = -0.75 - k * 0.38;
  beard.scale.setScalar(Math.max(0.001, Math.min(1, k * 2)));
}

// flatmate holiday kit
const shades = group(mate.head);
for (const s of [-1, 1]) {
  const g = onSphere(shades, 1.0, s * 0.36, 0.14);
  mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 24), mat('#141414', { roughness: 0.2 }), g, [0, 0, 0.02], [1, 1, 0.85], [Math.PI / 2, 0, 0]);
}
mesh(cap(0.04, 0.3), '#141414', shades, [0, 0.14, 1.0], [1, 1, 1], [0, 0, Math.PI / 2]);
addExtra('shades', shades);
const suitcase = group(E.scene);
mesh(rbox(1.7, 2.3, 0.9, 0.2), '#2bb3a6', suitcase, [0, 1.35, 0]);
mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), '#555', suitcase, [-0.5, 3.1, 0]);
mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), '#555', suitcase, [0.5, 3.1, 0]);
mesh(cap(0.08, 1.0), '#333', suitcase, [0, 3.8, 0], [1, 1, 1], [0, 0, Math.PI / 2]);
for (const s of [-1, 1]) mesh(sph(0.15), '#222', suitcase, [s * 0.6, 0.15, 0]);
mesh(rbox(0.9, 0.5, 0.05, 0.05), '#f2c230', suitcase, [0.2, 1.8, 0.47]);
addExtra('suitcase', suitcase, () => { suitcase.position.set(0, 0, 0); suitcase.rotation.set(0, 0, 0); });

// heroes standing at the microwave, back to camera-ish
function atMicrowave(show = []) {
  kitchen([hero], show);
  hero.root.position.set(MX - 1.7, 0, MZ + 3.3); hero.root.rotation.y = Math.PI + 0.4;
}
const seasonCols = [['SPRING', '#ffb3d1'], ['SUMMER', '#ffd23f'], ['AUTUMN', '#e9762b'], ['WINTER', '#ffffff']];

export const SHOTS = {
  put_in(lt, d) {
    atMicrowave(['pizza']);
    const push = easeOut(clamp(lt / (d * 0.55)));
    const shut = easeOut(clamp((lt - d * 0.62) / 0.2));
    pizza.position.set(lerp(MX - 1.0, MX - 0.35, push), MY + 0.3 + (1 - push) * 0.9, lerp(MZ + 2.4, MZ + 0.2, push));
    pizza.visible = push < 0.98 || shut < 0.5;
    hero.arm(0, 1.4 - push * 0.2, 0.1); hero.arm(1, 1.4 - push * 0.2, 0.1);
    mwState({ open: 1 - shut, on: shut > 0.9, t: lt, disp: shut > 0.9 ? '2:00' : '0:00' });
    sway(hero, lt, 1.2);
    cam([MX + 4.2, 6.4, MZ + 9.5], [MX - 0.6, 4.3, MZ + 1.2], 42);
    return { overlays: [lt > d * 0.7 ? card('MICROWAVE', '2:00', 'EASY', d * 0.7) : null] };
  },
  watch(lt, d) {
    kitchen([hero]);
    hero.root.position.set(MX - 0.2, 0, MZ + 3.6); hero.root.rotation.y = Math.PI + 0.5;
    mwState({ on: true, t: lt + 2, disp: clock(119 - lt * 0.4) });
    hero.face({ lid: 0.35, brow: 0.5, mouth: 0.45, look: [0, -0.6] });
    hero.head.rotation.x = 0.2;
    // over the microwave looking back at the hero
    cam([MX - 5.0, 5.8, MZ + 0.4], [MX - 0.2, 4.9, MZ + 3.6], 40);
    return { overlays: [card('TIME LEFT', clock(119 - lt * 0.4), 'FEELS LIKE A YEAR', 0.3)] };
  },
  beard(lt, d) {
    kitchen([hero], ['beard']);
    hero.root.position.set(MX - 0.2, 0, MZ + 3.6); hero.root.rotation.y = Math.PI + 0.75;
    setBeard(lerp(0.05, 1.2, easeOut(clamp(lt / (d * 0.65)))));
    mwState({ on: true, t: lt + 6, disp: '1:00' });
    hero.face({ lid: 0.4, brow: 0.6, mouth: 0.2, look: [0.6, -0.4] });
    cam([MX - 5.6, 5.6, MZ + 0.9 + lt * 0.15], [MX - 0.2, 4.5, MZ + 3.6], 40);
    return { overlays: [card('BEARD', lt > d * 0.6 ? 'FULL' : 'GROWING', 'TIME PASSED: 1 MIN', 0.2)] };
  },
  seasons(lt, d) {
    kitchen([hero], ['beard']);
    hero.root.position.set(MX - 0.2, 0, MZ + 3.6); hero.root.rotation.y = Math.PI + 0.75;
    setBeard(1.2 + lt * 0.25);
    mwState({ on: true, t: lt + 9, disp: '0:59' });
    hero.face({ lid: 0.45, brow: 0.6, mouth: 0.2, look: [0.6, -0.4] });
    const si = Math.min(3, Math.floor(lt / (d / 4)));
    const [name, col] = seasonCols[si];
    const parts = { type: 'custom', draw: (ctx, age) => {
      for (let i = 0; i < 40; i++) {
        const x = (hash(i) * 720 + Math.sin(age * 2 + i) * 30) % 720, y = (hash(i + 3) * 1280 + age * (140 + hash(i + 1) * 120)) % 1280;
        ctx.fillStyle = col; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(x, y, 9, 6, i, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } };
    cam([MX - 6.0, 5.6, MZ + 0.9], [MX - 0.2, 4.2, MZ + 3.6], 42);
    return { overlays: [parts, card('SEASON', name, 'MICROWAVE: 0:59', 0.0)] };
  },
  fridge(lt, d) {
    kitchen([]);
    fridgeTalk(lt, d, { brow: 0.6, lid: 0.35, look: [-0.3, 0.2] });
    cam([4.2, 4.2, 5.0 - lt * 0.2], [5.0, 3.6, -2.8], 42);
    return { overlays: [bubble('WHEN I WAS A LITTLE FREEZER...', 360, 300, 0.2), card('TIMES THIS WEEK', '9', 'FRIDGE IS OPENING UP', 0.4)] };
  },
  mate_back(lt, d) {
    kitchen([hero, mate], ['beard', 'shades', 'suitcase']);
    hero.root.position.set(MX - 0.2, 0, MZ + 3.6); hero.root.rotation.y = Math.PI;
    setBeard(2.3);
    mwState({ on: true, t: lt, disp: '0:58' });
    const p = easeOut(clamp(lt / (d * 0.7)));
    mate.root.position.set(lerp(-10, -6.5, p), 0, 0.5); mate.root.rotation.y = 1.4 - p * 0.6;
    mate.walk(lt, 1.4, 0.5 * (1 - p));
    mate.arm(1, 0.4, 0.15);
    mate.face({ lid: 0.1, brow: 0.3, smile: true });
    suitcase.position.set(mate.root.position.x + 1.5, 0, 0.9);
    cam([-4.8, 6.0, 15.5], [-4.2, 4.0, -1.0], 42);
    return { overlays: [card('HOLIDAY', '2 WEEKS', 'MICROWAVE: 0:58', 0.25)] };
  },
  mate_ask(lt, d) {
    mateClose(lt, d, { brow: 0.9, lid: 0.1, x: -6.5, z: 0.5, show: ['shades'] });
    return { overlays: [sfx('?!', 560, 260, '#ffd23f', 0.05, 110, 0.12)] };
  },
  shush(lt, d) {
    kitchen([hero], ['beard']);
    hero.root.position.set(MX - 0.2, 0, MZ + 3.6); hero.root.rotation.y = -1.1;
    setBeard(2.3);
    mwState({ on: true, t: lt, disp: '0:01' });
    const r = easeOut(clamp(lt / 0.35));
    hero.arm(0, 2.3 * r, -0.55 * r, 0.3);
    hero.face({ lid: 0.55, brow: -0.7, mouth: 0.1, look: [-0.5, 0] });
    cam([MX - 4.8, 5.6, MZ + 9.6], [MX - 0.4, 4.6, MZ + 3.6], 40);
    return { overlays: [sfx('SHHH', 520, 300, '#ffffff', 0.25, 96, 0.1), card('MICROWAVE', '0:01', 'THE GOOD BIT', 0.5)] };
  },
  ding(lt, d) {
    kitchen([]);
    mwState({ on: lt < 0.1, t: lt, disp: '0:00' });
    mw.position.y = MY + (lt < 0.4 ? Math.abs(Math.sin(lt * 40)) * 0.05 : 0);
    cam([MX - 0.1, MY + 1.5, MZ + 7.2 - lt * 0.6], [MX - 0.1, MY + 0.9, MZ + 1], 40);
    return { overlays: [sfx('DING!', 360, 330, '#ffd23f', 0.0, 130, -0.08)] };
  },
  perfect(lt, d) {
    mw.position.y = MY;
    kitchen([hero], ['beard', 'pizza']);
    hero.root.position.set(-1, 0, 0.5); hero.root.rotation.y = 0;
    setBeard(2.3);
    mwState({ open: 1, disp: '0:00' });
    hero.arm(0, 1.15, -0.25); hero.arm(1, 1.15, -0.25);
    pizza.position.set(-1, 3.75, 2.4); pizza.rotation.set(0.5, 0, 0);
    hero.face({ lid: 0.35, brow: 1, smile: true, look: [0, -0.5] });
    hero.cry(lt);
    hero.head.rotation.x = 0.2;
    cam([-1, 5.4, 9.2 - lt * 0.4], [-1, 4.4, 0.5], 40);
    return { overlays: [card('PIZZA', '10/10', 'COOK TIME: 6 YEARS', 0.15)] };
  },
  again(lt, d) {
    atMicrowave(['beard', 'pizza']);
    setBeard(2.3);
    const push = easeOut(clamp(lt / (d * 0.45)));
    const shut = easeOut(clamp((lt - d * 0.55) / 0.2));
    pizza.position.set(lerp(MX - 1.0, MX - 0.35, push), MY + 0.3 + (1 - push) * 0.6, lerp(MZ + 2.2, MZ + 0.2, push));
    pizza.visible = shut < 0.5;
    hero.arm(0, 1.3, 0.1); hero.arm(1, 1.3, 0.1);
    const on = shut > 0.9;
    mwState({ open: 1 - shut, on, t: lt, disp: on ? '2:00' : '0:00' });
    cam([MX + 4.2, 6.4, MZ + 9.5 + lt * 0.3], [MX - 0.6, 4.3, MZ + 1.2], 42);
    return { overlays: [on ? card('ROUND', '2', 'SEE YOU IN 2032', d * 0.7) : null] };
  },
};
