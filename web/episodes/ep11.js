import * as E from '../engine.js';
import { kitchen, makeBox, lazyTex } from './kit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, phone, fridge, fridgeGlow, sets, setInfo,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra } = E;

const HX = 60;
const FX = 5.0, FZ = -4.4;
// doorway interior (seen when the front door is open)
const doorway = mesh(new THREE.PlaneGeometry(3.8, 8.0), new THREE.MeshBasicMaterial({ color: '#4a3b52' }), sets.hall, [0, 4.0, -2.68]);
doorway.castShadow = false;
function doorOpen(a) {
  const d = sets.hallDoor;
  d.rotation.y = a * 1.6;
  d.position.set(-1.9 + 1.9 * Math.cos(a * 1.6), 0, -2.6 - 1.9 * Math.sin(a * 1.6));
}

// pile of parcels on the doorstep
const pile = group(sets.hall);
{
  const spots = [];
  for (let i = 0; i < 30; i++) {
    const w = 1.2 + hash(i) * 1.4, h = 0.8 + hash(i + 7) * 1.0, dd = 1.0 + hash(i + 3) * 1.0;
    let x = (hash(i + 11) - 0.5) * 9.5, z = -1.2 + hash(i + 17) * 3.8;
    if (Math.abs(x) < 1.6 && z < 0.6) x += x < 0 ? -2 : 2;     // keep the doorway clear-ish
    let y = 0;
    for (const s of spots) if (Math.abs(s.x - x) < (s.w + w) / 2 * 0.8 && Math.abs(s.z - z) < (s.d + dd) / 2 * 0.8) y = Math.max(y, s.y + s.h);
    spots.push({ x, z, y, w, h, d: dd });
    const b = makeBox(pile, w, h, dd, ['#c99a62', '#b98a52', '#d6a96f'][i % 3]);
    b.position.set(x, y, z); b.rotation.y = (hash(i + 5) - 0.5) * 0.5;
  }
}
addExtra('pile', pile);

// order confirmation screen
const orderTex = lazyTex((g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff9900'; g.fillRect(0, 0, w, 100);
  g.fillStyle = '#111'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('ORDERS', w / 2, 64);
  g.fillStyle = '#1a9a4a'; g.font = '900 34px Mont, sans-serif'; g.fillText('47 PLACED', w / 2, 170);
  g.fillStyle = '#555'; g.font = '800 24px Mont, sans-serif'; g.fillText('TODAY 4:12 AM', w / 2, 212);
  g.textAlign = 'left'; g.fillStyle = '#111'; g.font = '800 22px Mont, sans-serif';
  ['1x CANOE', '900x TEA BAGS', '1x FRIDGE HAT', '1x ??? (LARGE)', '43x ???'].forEach((t, i) => { g.fillText(t, 30, 290 + i * 54); g.fillStyle = '#ddd'; g.fillRect(30, 306 + i * 54, w - 60, 2); g.fillStyle = '#111'; });
});

// canoe
const canoe = group(E.scene);
mesh(cap(0.95, 7.0), '#e0342f', canoe, [0, 0, 0], [1, 1, 0.55], [0, 0, Math.PI / 2]);
mesh(cap(0.7, 6.4), '#5a1a14', canoe, [0, 0.42, 0], [1, 1, 0.35], [0, 0, Math.PI / 2]);
mesh(rbox(0.2, 0.08, 1.2, 0.03), '#d9b25a', canoe, [-1.5, 0.5, 0]); mesh(rbox(0.2, 0.08, 1.2, 0.03), '#d9b25a', canoe, [1.5, 0.5, 0]);
addExtra('canoe', canoe);

// tea mountain
const teaTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#1f7a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 40px sans-serif'; g.textAlign = 'center'; g.fillText('TEA', w / 2, 70); g.font = '700 18px sans-serif'; g.fillText('x 80', w / 2, 100); });
const tea = group(E.scene);
{
  const m = new THREE.MeshStandardMaterial({ map: teaTex, roughness: 0.6 });
  let n = 0;
  for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - row; i++) {
    for (let k = 0; k < 2; k++) mesh(rbox(1.2, 1.2, 1.2, 0.06), m, tea, [(i - (3 - row) / 2) * 1.25, 0.6 + row * 1.22, -k * 1.3], [1, 1, 1], [0, (hash(n++) - 0.5) * 0.2, 0]);
  }
}
addExtra('tea', tea);

// bobble hat for the fridge
const fhat = group(fridge.g, [0, 8.15, 0]);
mesh(new THREE.SphereGeometry(1.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#3b6fd8', fhat, [0, 0, 0], [1, 0.75, 0.9]);
mesh(new THREE.TorusGeometry(1.55, 0.25, 12, 32), '#f4f4f2', fhat, [0, 0.05, 0], [1, 1, 0.9], [Math.PI / 2, 0, 0]);
mesh(sph(0.45), '#f4f4f2', fhat, [0, 1.25, 0]);
addExtra('fhat', fhat, () => { fhat.position.set(0, 8.15, 0); fhat.rotation.set(0, 0, 0); fhat.scale.setScalar(1); });

// the big box + the new fridge
const NX = -2.2, NZ = -1.6;
const newFridge = group(E.scene, [NX, 0, NZ]);
{
  const steel = mat('#cfd5dc', { metalness: 0.65, roughness: 0.25 });
  mesh(rbox(3.8, 8.6, 3.0, 0.3), steel, newFridge, [0, 4.3, 0]);
  mesh(new THREE.BoxGeometry(0.04, 8.3, 0.05), '#8a929b', newFridge, [0, 4.3, 1.52]);
  for (const s of [-1, 1]) mesh(cap(0.09, 3.0), '#7b838c', newFridge, [s * 0.3, 5.0, 1.65]);
  mesh(rbox(1.0, 1.4, 0.1, 0.08), '#1d2233', newFridge, [-1.0, 6.3, 1.52]);  // ice dispenser / screen
  mesh(new THREE.BoxGeometry(3.85, 0.5, 3.05), '#d8333a', newFridge, [0, 6.5, 0]);
  mesh(new THREE.BoxGeometry(0.5, 8.65, 3.05), '#d8333a', newFridge, [1.0, 4.3, 0]);
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.55, 0.16, 10, 24), '#d8333a', newFridge, [1.0 + s * 0.5, 8.8, 0.6], [1, 0.7, 0.6], [0, 0, s * 0.5]);
}
addExtra('newFridge', newFridge);
const bigBox = group(E.scene, [NX, 0, NZ]);
const panels = [];
{
  const W = 4.4, Hh = 9.2, D = 3.6, cb = '#c99a62';
  const mk = (w, ry, off) => {
    const p = group(bigBox); p.rotation.y = ry;
    const hinge = group(p, [0, 0, off]);
    mesh(new THREE.BoxGeometry(w, Hh, 0.08), cb, hinge, [0, Hh / 2, 0]);
    mesh(new THREE.BoxGeometry(0.5, Hh * 0.9, 0.02), '#e8d7a8', hinge, [0, Hh / 2, 0.05]);
    panels.push(hinge);
  };
  mk(W, 0, D / 2); mk(W, Math.PI, D / 2); mk(D, Math.PI / 2, W / 2); mk(D, -Math.PI / 2, W / 2);
  const lid = mesh(new THREE.BoxGeometry(W, 0.08, D), cb, bigBox, [0, Hh, 0]);
  bigBox.userData.lid = lid;
  // "THIS WAY UP" arrows
  mesh(new THREE.ConeGeometry(0.35, 0.6, 3), '#2a2a2e', panels[0], [-1.4, 7.6, 0.06], [1, 1, 0.1]);
}
function boxOpen(p) {
  panels.forEach((h, i) => { h.rotation.x = p * (Math.PI / 2 - 0.05); });
  bigBox.userData.lid.visible = p < 0.05;
}
addExtra('bigBox', bigBox, () => boxOpen(0));

// fridge tears
const tears = group(fridge.face);
const tearDrops = [];
for (let i = 0; i < 4; i++) tearDrops.push(mesh(sph(0.14), mat('#5ab0ff', { roughness: 0.15, emissive: '#2a6ad0', emissiveIntensity: 0.25 }), tears, [0, 0, 0.35], [0.8, 1.15, 0.6]));
addExtra('ftears', tears);
function fridgeCry(t) { tearDrops.forEach((m, i) => { const ph = (t * 1.1 + i / 4) % 1; m.position.set((i % 2 ? 1 : -1) * 0.8, -0.5 - ph * 1.8, 0.35); m.scale.setScalar(0.7 + Math.sin(ph * Math.PI) * 0.5); }); }

function hungover() { hero.setBoxers(true); }

export const SHOTS = {
  door(lt, d) {
    stage({ set: 'hall', chars: [] }); doorOpen(0);
    const k1 = clamp((lt - d * 0.55) / 0.12), k2 = clamp((lt - d * 0.68) / 0.12);
    const shake = (k1 > 0 && k1 < 1 ? Math.sin(k1 * Math.PI) : 0) + (k2 > 0 && k2 < 1 ? Math.sin(k2 * Math.PI) : 0);
    sets.hallDoor.position.z = -2.6 - shake * 0.08;
    cam([60.5, 4.8, 9.5 - lt * 0.4], [60, 4.0, -2.6], 44);
    return { overlays: [card('TIME', '8:02 AM', 'SUNDAY', 0.2), lt > d * 0.55 ? sfx('KNOCK KNOCK', 360, 330, '#ffffff', d * 0.55, 84, -0.06) : null] };
  },
  parcels(lt, d) {
    stage({ set: 'hall', chars: [hero], show: ['pile'] });
    hungover();
    doorOpen(easeOut(clamp(lt / 0.5)));
    hero.root.position.set(HX, 0, -2.3);
    hero.face({ lid: lerp(0.8, 0.2, clamp((lt - 0.5) / 0.3)), brow: 1, mouth: lerp(0.1, 0.8, clamp((lt - 0.5) / 0.3)) });
    hero.arm(0, 0.6, 0.6); hero.arm(1, 0.2, 0.2);
    cam([HX + 0.5, 7.4, 16.5 - lt * 0.6], [HX, 3.8, -1.0], 44);
    return { overlays: [card('PARCELS', '47', 'ALL FOR YOU', 0.4)] };
  },
  phone(lt, d) {
    stage({ chars: [], show: ['phone'] }); phone.setTex(orderTex());
    phone.g.position.set(-1, 4.2, 2.4); phone.g.rotation.set(0, 0, Math.sin(lt * 2) * 0.04);
    cam([-1, 4.2, 6.0 - lt * 0.3], [-1, 4.2, 2.4], 34);
    return { overlays: [lt > d * 0.45 ? sfx('4AM YOU', 380, 960, '#ff5a5a', d * 0.45, 96, -0.08) : null] };
  },
  canoe(lt, d) {
    kitchen([hero], ['canoe']);
    hungover();
    canoe.position.set(-1.6, 1.0, 0.0); canoe.rotation.set(0, 0.4, 0);
    hero.root.position.set(2.6, 0, 2.6); hero.root.rotation.y = -0.6;
    hero.face({ lid: 0.6, brow: 1, frown: true, look: [-0.8, -0.3] });
    sway(hero, lt, 0.8);
    cam([0.0, 7.4, 18.5 - lt * 0.4], [0.0, 3.0, 0.8], 48);
    return { overlays: [card('CANOE', '1', 'NEAREST RIVER: 40 MILES', 0.2)] };
  },
  teabags(lt, d) {
    kitchen([hero], ['tea']);
    hungover();
    tea.position.set(-2.8, 0, 0.6); tea.rotation.y = 0.2;
    hero.root.position.set(1.6, 0, 2.4); hero.root.rotation.y = -0.7;
    hero.face({ lid: 0.55, brow: 1, mouth: 0.5, look: [-0.8, 0.4] });
    hero.head.rotation.x = -0.15;
    cam([-0.5, 6.2, 15.5 - lt * 0.4], [-0.8, 3.8, 0.8], 44);
    return { overlays: [card('TEA BAGS', '900', 'YOU DRINK COFFEE', 0.2)] };
  },
  hat(lt, d) {
    kitchen([hero], ['fhat']);
    hungover();
    hero.root.position.set(FX - 2.2, 0, FZ + 3.5); hero.root.rotation.y = Math.PI + 0.55;
    const p = easeOut(clamp(lt / (d * 0.6)));
    fhat.position.set(lerp(-2.0, 0, p), lerp(9.8, 8.15, p), lerp(1.5, 0, p)); fhat.rotation.z = (1 - p) * 0.5;
    hero.arm(1, 2.8 - p * 0.4, -0.2); hero.arm(0, 2.6 - p * 0.4, -0.2);
    hero.body.position.y = 5.55 + (1 - p) * 0.4;
    fridge.setFace(true, { lid: 0.2, brow: 0.6, look: [0, 1] });
    cam([FX + 2.0, 7.6, FZ + 14.5], [FX - 0.6, 6.6, FZ], 44);
    return { overlays: [card('FRIDGE HAT', '£14.99', 'BOBBLE INCLUDED', 0.3)] };
  },
  loves_it(lt, d) {
    kitchen([], ['fhat']);
    fridge.setFace(true, { lid: 0.62, brow: 0.8, look: [0, 0.3] });
    fhat.rotation.z = Math.sin(lt * 3) * 0.06;
    fridge.g.rotation.z = Math.sin(lt * 3) * 0.015;
    cam([FX, 5.6, 7.6 - lt * 0.3], [FX, 5.2, FZ + 1.5], 44);
    return { overlays: [{ type: 'hearts' }, card('FRIDGE MOOD', 'HAPPY', 'FIRST TIME EVER', 0.25)] };
  },
  big_box(lt, d) {
    kitchen([hero], ['fhat', 'bigBox']);
    hungover();
    hero.root.position.set(NX + 3.6, 0, NZ + 2.8); hero.root.rotation.y = -0.9;
    const p = easeOut(clamp((lt - d * 0.35) / (d * 0.5)));
    bigBox.userData.lid.position.y = 9.2 + p * 1.5; bigBox.userData.lid.rotation.z = p * 0.8; bigBox.userData.lid.visible = true;
    hero.arm(0, 2.2, 0.3); hero.arm(1, 2.2, -0.1);
    hero.face({ lid: 0.4, brow: 0.6, mouth: 0.4, look: [-0.6, 0.6] });
    cam([NX + 1.4, 7.0, NZ + 18.5], [NX + 1.4, 4.8, NZ], 50);
    return { overlays: [card('BOX', 'MASSIVE', 'THIS WAY UP', 0.2)] };
  },
  new_fridge(lt, d) {
    kitchen([hero], ['fhat', 'bigBox', 'newFridge']);
    hungover();
    boxOpen(easeOut(clamp(lt / 0.5)));
    hero.root.position.set(NX + 3.6, 0, NZ + 2.8); hero.root.rotation.y = -0.9;
    hero.face({ lid: 0.1, brow: 0.9, mouth: 0.9, look: [-0.6, 0.3] });
    hero.arm(0, 0.6, 1.2); hero.arm(1, 0.6, 1.2);
    const sparkle = { type: 'custom', draw: (ctx, age) => {
      for (let i = 0; i < 14; i++) { const ph = (age * 0.8 + i / 14) % 1; const x = 150 + hash(i) * 420, y = 250 + hash(i + 3) * 600; const s = Math.sin(ph * Math.PI) * 14;
        ctx.fillStyle = '#fff6b0'; ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.lineTo(x + s * 0.5, y); ctx.lineTo(x, y + s * 2); ctx.lineTo(x - s * 0.5, y); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - s * 2, y); ctx.lineTo(x, y + s * 0.5); ctx.lineTo(x + s * 2, y); ctx.lineTo(x, y - s * 0.5); ctx.fill(); }
    } };
    cam([NX + 1.4, 7.0, NZ + 18.5], [NX + 1.4, 4.8, NZ], 50);
    return { overlays: [sparkle, card('NEW FRIDGE', '£899', 'WI-FI. ICE. FEELINGS: NONE', 0.4)] };
  },
  seen_it(lt, d) {
    kitchen([], ['fhat', 'bigBox', 'newFridge', 'ftears']);
    boxOpen(1);
    fridge.setFace(true, { lid: 0.35, brow: 1, look: [-1, 0] });
    fridgeCry(lt);
    cam([1.4, 6.0, 18.0 - lt * 0.3], [1.4, 4.4, -2.5], 50);
    return { overlays: [sfx('...', 470, 300, '#ffffff', 0.3, 110, 0.05)] };
  },
  not_talking(lt, d) {
    kitchen([hero], ['fhat', 'bigBox', 'newFridge']);
    hungover();
    boxOpen(1);
    fridge.g.rotation.y = -0.45;
    fridge.setFace(true, { lid: 0.92, brow: -0.9, look: [0, -0.5] });
    fhat.rotation.z = -0.25;
    hero.root.position.set(-0.2, 0, 1.6); hero.root.rotation.y = 2.4;
    hero.arm(1, 1.3, 0.1);
    hero.face({ lid: 0.5, brow: 1, frown: true });
    cam([3.0, 6.0, 12.5 - lt * 0.3], [3.2, 4.4, -2.5], 44);
    return { overlays: [card('TIMES THIS WEEK', '0', "HE WON'T OPEN", 0.3)] };
  },
};
