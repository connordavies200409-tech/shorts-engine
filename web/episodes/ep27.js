import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk, lazyTex, chatScreen, makeBox } from './kit.js';
import { LX, loungeStage, sitOnSofa } from './lounge.js';
import { gSuit, clipboard, hoover, mini, iron, board, ensureLabels, openDoor, doorway, iceFridge, quiet } from './gkit.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, peng, phone, fridge, fridgeGlow, sets,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

const FX = 5.0, FZ = -4.4, HX = 60;
const garyTex = lazyTex(chatScreen('GARY', ['inspection', 'tomorrow 9am', 'sharp.']));

// junk that goes into the fridge, then falls out
const junk = [];
const junkCols = ['#c99a62', '#3a7ad8', '#35b06a', '#e45a92', '#f2c230'];
for (let i = 0; i < 5; i++) { const b = makeBox(E.scene, 1.1 + hash(i) * 0.6, 0.9 + hash(i + 2) * 0.6, 1.0, junkCols[i]); addExtra('junk' + i, b, () => b.rotation.set(0, 0, 0)); junk.push(b); }
const junkNames = junk.map((_, i) => 'junk' + i);
const dust = group(E.scene); const dustBits = [];
for (let i = 0; i < 16; i++) dustBits.push(mesh(sph(0.12, 8, 6), mat('#ffffff', { transparent: true, opacity: 0.8 }), dust, [0, 0, 0]));
addExtra('dust', dust);
const sparkle = (x, y, at = 0) => ({ type: 'custom', at, draw: (ctx, age) => {
  for (let i = 0; i < 6; i++) { const a = age * 3 + i; const r = 14 + 8 * Math.sin(a * 2); const px = x + Math.cos(i * 1.05) * 90 * Math.min(1, age * 3), py = y + Math.sin(i * 1.05) * 70 * Math.min(1, age * 3);
    ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.fillStyle = '#fff6a0'; ctx.beginPath();
    for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r; ctx.lineTo(Math.cos(k * Math.PI / 4) * rr, Math.sin(k * Math.PI / 4) * rr); } ctx.fill(); ctx.restore(); }
} });
const spoons = group(sets.kitchen);
for (let i = 0; i < 7; i++) { const sp = group(spoons, [-7.2 + i * 0.55, 3.58, -3.9]); mesh(cap(0.05, 1.0), mat('#c9ccd1', { metalness: 0.8, roughness: 0.25 }), sp, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); mesh(sph(0.2), mat('#c9ccd1', { metalness: 0.8, roughness: 0.25 }), sp, [0, 0, -0.65], [1, 0.35, 1.3]); }
addExtra('spoons', spoons);
const postTex = lazyTex((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f9fe0'); gr.addColorStop(1, '#eef7ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.fillRect(0, h * 0.62, w, h * 0.38);
  g.fillStyle = '#e4e9ec'; g.fillRect(60, 120, 110, 190); g.fillStyle = '#111'; g.beginPath(); g.arc(95, 180, 12, 0, 7); g.arc(135, 180, 12, 0, 7); g.fill();
  g.fillStyle = '#23262e'; g.beginPath(); g.ellipse(230, 250, 40, 60, 0, 0, 7); g.fill(); g.beginPath(); g.arc(230, 175, 30, 0, 7); g.fill();
  g.fillStyle = '#c8202f'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('GREETINGS FROM', w / 2, 44); g.fillText('ANTARCTICA', w / 2, 80);
  g.fillStyle = '#1d2233'; g.font = '800 20px Mont, sans-serif'; g.fillText('having a lovely time. G + F x', w / 2, 370);
}, 300, 400);
const postcard = group(E.scene);
const postMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 });
mesh(new THREE.PlaneGeometry(1.8, 2.4), postMat, postcard, [0, 0, 0]).castShadow = false;
addExtra('postcard', postcard);

// ---------- staging ----------
function kk(chars = [hero], show = []) { kitchen(chars, show); quiet(); ensureLabels(); peng.root.scale.setScalar(1); fridge.g.scale.set(1, 1, 1); fridge.g.position.x = FX; hero.head.scale.setScalar(1); }
function garyIn(x, z, ry = 0, show = []) { peng.root.position.set(x, 0, z); peng.root.rotation.y = ry; }
function hall(chars, show = []) { stage({ set: 'hall', chars, show: ['doorway', ...show] }); doorway.material.color.set('#9fd3f0'); openDoor(0); quiet(); ensureLabels(); }

export const SHOTS = {
  sofa(lt, d) {
    loungeStage([hero], ['phone'], { t: lt, tv: 0, dark: 0.45 });
    sitOnSofa(hero);
    const buzz = lt > d * 0.55;
    phone.setTex(garyTex());
    phone.g.position.set(LX + 2.2, 2.3 + (buzz ? Math.abs(Math.sin(lt * 40)) * 0.06 : 0), -2.0); phone.g.rotation.set(-Math.PI / 2 + 0.2, 0, 0.4); phone.g.scale.setScalar(0.7);
    hero.face({ lid: 0.75, smile: !buzz, brow: buzz ? 0.6 : 0.2, look: buzz ? [0.7, -0.6] : [0, 0] });
    hero.head.rotation.y = buzz ? 0.35 : 0;
    cam([LX + 1.0, 5.0, 10.5 - lt * 0.3], [LX + 0.6, 3.6, -2.2], 42);
    return { overlays: [card('TIME', '3:02 AM', 'STATUS: GEEKED', 0.2), buzz ? sfx('*BZZT*', 560, 470, '#ffffff', d * 0.55, 70, 0.1) : null] };
  },
  text(lt, d) {
    loungeStage([], ['phone'], { t: lt, tv: 0, dark: 0.5 });
    phone.setTex(garyTex());
    phone.g.position.set(LX, 5.0, 2.5); phone.g.rotation.set(-0.05, Math.sin(lt * 1.3) * 0.05, 0); phone.g.scale.setScalar(1);
    cam([LX, 5.0, 5.6 - lt * 0.15], [LX, 5.0, 2.5], 40);
    return { overlays: [] };
  },
  awake(lt, d) {
    hero.head.scale.setScalar(1);
    loungeStage([hero], [], { t: lt, tv: 0, dark: 0.45 });
    sitOnSofa(hero);
    hero.face({ lid: 0.0, brow: 1, mouth: 0.3, look: [0, 0] });
    const pulse = 1 + Math.max(0, Math.sin(lt * 9)) * 0.02;
    hero.head.scale.setScalar(pulse);
    cam([LX, 5.55, 5.6 - lt * 0.5], [LX, 5.5, -2.5], 38);
    return { overlays: [card('INSPECTION IN', '5 HRS 58 MIN', 'BLINKS SINCE: 0', 0.2)] };
  },
  hoover(lt, d) {
    kk([hero], ['hoover', 'dust']);
    const x = -2.5 + Math.sin(lt * 4) * 2.6;
    hero.root.position.set(x, 0, 0.6); hero.root.rotation.y = Math.cos(lt * 4) > 0 ? 1.3 : -1.3;
    hero.walk(lt, 2.2, 0.5);
    hero.arm(1, 1.0, -0.2); hero.arm(0, 1.0, -0.2);
    hero.face({ lid: 0.0, brow: 1, mouth: 0.4 });
    const dir = Math.cos(lt * 4) > 0 ? 1 : -1;
    hoover.position.set(x + dir * 1.6, 0, 0.6); hoover.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    dustBits.forEach((b, i) => { const ph = (lt * 2 + i / 16) % 1; b.position.set(x + dir * (2.4 - ph * 2.4), 0.3 + ph * 0.8, 0.6 + (hash(i) - 0.5)); b.scale.setScalar(1 - ph); });
    cam([x * 0.6 - 1.0, 6.4, 15.5], [x * 0.6 - 1.0, 4.0, 0.0], 46);
    return { overlays: [card('FLOOR', 'HOOVERED', 'TIMES: 14', 0.3)] };
  },
  hoover2(lt, d) {
    kk([hero], ['hoover', 'mini']);
    hero.root.position.set(-1.5, 0, 1.0); hero.root.rotation.y = 1.3;
    hero.arm(1, 1.0, -0.2); hero.arm(0, 1.0, -0.2);
    hero.face({ lid: 0.0, brow: 0.8, mouth: 0.2, look: [0.6, -0.4] });
    const w = Math.sin(lt * 8) * 0.5;
    hoover.position.set(0.3 + w, 0, 1.0); hoover.rotation.y = Math.PI / 2;
    mini.position.set(2.6, 0, 1.0); mini.rotation.set(0, -0.3, Math.sin(lt * 30) * 0.04);
    cam([-0.4, 5.4, 12.5 - lt * 0.3], [-0.2, 3.6, 0.5], 46);
    return { overlays: [card('HOOVERS', 'HOOVERED: 1', 'CLEANEST HOOVER IN EUROPE', 0.4)] };
  },
  spoons(lt, d) {
    kk([hero], ['spoons']);
    hero.root.position.set(-8.6, 0, -1.4); hero.root.rotation.y = Math.PI + 0.7;
    hero.arm(0, 1.6, 0.3 + Math.sin(lt * 5) * 0.2);
    hero.face({ lid: 0.1, brow: 0.9, mouth: 0.2, look: [0.6, -0.6] });
    cam([-3.6, 6.4, 1.0 - lt * 0.2], [-6.0, 3.6, -3.9], 42);
    return { overlays: [card('SPOONS', 'ALPHABETISED', 'ALL CALLED SPOON', 0.3)] };
  },
  shove(lt, d) {
    kk([hero], junkNames);
    fridge.open(1); fridgeGlow.position.set(FX, 4, FZ + 2.5); fridgeGlow.intensity = 25;
    hero.root.position.set(FX - 2.6, 0, FZ + 5.0); hero.root.rotation.y = 2.5;
    hero.arm(0, 1.8 + Math.sin(lt * 9) * 0.5, 0.2); hero.arm(1, 1.8 + Math.cos(lt * 9) * 0.5, 0.2);
    hero.face({ lid: 0.1, brow: 1, mouth: 0.4 });
    junk.forEach((b, i) => {
      const t0 = d * (0.12 + i * 0.17), k = clamp((lt - t0) / 0.45);
      b.visible = lt > t0 - 0.3;
      b.position.set(lerp(FX - 1.8, FX + (i % 3 - 1) * 0.9, k), lerp(4.0, 1.0 + (i % 3) * 1.7, k) + Math.sin(k * Math.PI) * 2.5, lerp(FZ + 4.5, FZ + 1.4, k));
      b.rotation.set(k * 3, k * 2, 0);
    });
    cam([FX - 1.0, 6.2, FZ + 13.5], [FX - 0.6, 3.6, FZ], 44);
    return { overlays: [card('FRIDGE CONTENTS', 'EVERYTHING', 'SHELVES: 0 VISIBLE', 0.4)] };
  },
  full(lt, d) {
    kk([]);
    fridgeTalk(lt, d, { brow: -0.9, lid: 0.35, look: [-0.3, 0] });
    fridge.g.scale.set(1 + Math.sin(lt * 7) * 0.02, 1, 1 + Math.sin(lt * 7) * 0.03);
    cam([FX, 4.4, FZ + 10.0 - lt * 0.3], [FX, 3.0, FZ], 42);
    return { overlays: [bubble("I'M A FRIDGE, NOT A LOFT.", 360, 300, 0.2)] };
  },
  toast(lt, d) {
    fridge.g.scale.set(1, 1, 1);
    kk([hero, mate], ['board', 'iron']);
    board.position.set(-1.6, 0, 1.0);
    hero.root.position.set(-1.6, 0, -0.6); hero.root.rotation.y = 0;
    hero.arm(1, 1.0 + Math.sin(lt * 6) * 0.15, -0.15 + Math.sin(lt * 6) * 0.2);
    hero.face({ lid: 0.3, brow: -0.5, mouth: 0.1, look: [0.2, -0.8] });
    hero.head.rotation.x = 0.3;
    mate.root.position.set(2.6, 0, 1.6); mate.root.rotation.y = -0.6;
    mate.face({ lid: 0.3, brow: -0.7, mouth: 0.3 }); mate.talk(lt, 11, 0.8);
    cam([0.4, 5.8, 13.0 - lt * 0.3], [0.4, 4.2, 0.6], 44);
    return { overlays: [bubble('WHY ARE YOU IRONING THE TOAST?', 360, 300, 0.2)] };
  },
  bell(lt, d) {
    hall([hero]);
    const p = clamp(lt / (d * 0.8));
    hero.root.position.set(HX + lerp(5.0, 1.2, easeOut(p)), 0, 1.6); hero.root.rotation.y = lerp(-1.8, Math.PI + 0.2, p);
    hero.walk(lt, 1.8, 0.5 * (1 - p));
    hero.face({ lid: 0.0, brow: 1, mouth: 0.3 });
    cam([HX + 1.5, 5.8, 13.5 - lt * 0.3], [HX + 0.5, 4.4, -1.5], 44);
    return { overlays: [card('TIME', '9:00 AM', 'SLEEP: 0 HRS', 0.2), sfx('*DING DONG*', 360, 400, '#ffffff', d * 0.35, 70, -0.06)] };
  },
  gary(lt, d) {
    hall([], ['peng', 'garyBrows', 'clipboard']);
    openDoor(easeOut(clamp(lt / 0.5)));
    garyIn(HX + 0.2, -2.2);
    peng.flip[0].f.rotation.set(-0.9, 0, -0.3);
    cam([HX + 0.6, 3.6, 7.0 - lt * 0.3], [HX + 0.4, 2.9, -2.2], 42);
    return { overlays: [card('INSPECTOR', 'GARY', 'STRICT BUT FAIR', 0.35)] };
  },
  stare(lt, d) {
    hall([], ['peng', 'garyBrows', 'clipboard']);
    openDoor(1); garyIn(HX + 0.2, -2.2);
    peng.flip[0].f.rotation.set(-0.9, 0, -0.3);
    cam([HX + 0.25, 3.7, 2.4 - lt * 0.2], [HX + 0.2, 3.55, -2.2], 38);
    return { overlays: [card('BLINKS', '0', 'SAME AS YOU', 0.2)] };
  },
  shelf(lt, d) {
    kk([hero], ['peng', 'garyBrows', 'clipboard']);
    const p = clamp(lt / d);
    const gx = lerp(-8.5, -4.5, p);
    garyIn(gx, -2.3, Math.PI / 2 - 0.5);
    peng.flip[1].f.rotation.set(-0.3, 0, 2.1);
    peng.flip[0].f.rotation.set(-0.9, 0, -0.3);
    hero.root.position.set(1.2, 0, 0.6); hero.root.rotation.y = -0.7;
    hero.face({ lid: 0.0, brow: 1, mouth: 0.2, look: [-0.7, 0] });
    cam([gx + 1.2, 4.6, 5.0], [gx - 0.2, 3.2, -2.6], 44);
    return { overlays: [] };
  },
  spotless(lt, d) {
    kk([], ['peng', 'garyBrows', 'clipboard']);
    garyIn(-4.0, -2.4, -0.4);
    peng.flip[1].f.rotation.set(-1.2, 0, 1.0);
    peng.head.rotation.set(0.25, -0.5, 0);
    cam([-2.8, 4.0, 2.5], [-4.0, 3.2, -2.4], 40);
    return { overlays: [card('DUST', '0.000%', 'SUSPICIOUSLY CLEAN', 0.1), sparkle(520, 420, 0.1)] };
  },
  open(lt, d) {
    kk([hero], ['peng', 'garyBrows', 'clipboard']);
    garyIn(FX - 0.6, FZ + 3.4, Math.PI);
    const o = easeOut(clamp((lt - d * 0.5) / 0.5));
    fridge.open(o * 0.9); fridgeGlow.position.set(FX, 4, FZ + 2.5); fridgeGlow.intensity = o * 25;
    fridge.setFace(true, { lid: 0.1, brow: 1, look: [0, -0.6] });
    hero.root.position.set(FX - 4.6, 0, FZ + 5.2); hero.root.rotation.y = 0.9;
    hero.face({ lid: 0.0, brow: 1, mouth: 0.6 });
    cam([FX - 5.5, 5.4, FZ + 13.0 - lt * 0.3], [FX - 1.0, 3.4, FZ + 1.5], 44);
    return { overlays: [] };
  },
  inside(lt, d) {
    kk([hero, mate], ['peng', 'garyBrows', 'clipboard', ...junkNames]);
    garyIn(FX - 2.4, FZ + 4.4, Math.PI - 0.6);
    fridge.open(0.9); fridgeGlow.position.set(FX, 4, FZ + 2.5); fridgeGlow.intensity = 25;
    junk.forEach((b, i) => {
      const k = easeOut(clamp((lt - i * 0.12) / 0.5));
      b.position.set(FX + (i % 3 - 1) * 1.3 + k * (hash(i) - 0.5) * 3, lerp(1.0 + (i % 3) * 1.7, 0.0, k), lerp(FZ + 1.4, FZ + 3.5 + hash(i + 1) * 2.5, k));
      b.rotation.set(k * (1 + i), k * i, 0);
    });
    const f = easeOut(clamp((lt - d * 0.4) / 0.4));
    mate.root.position.set(FX + 0.3, 0, FZ + 1.6 + f * 0.6); mate.root.rotation.set(f * 1.35, 0, 0);
    mate.face({ lid: 0.2, brow: 0.6, mouth: 0.4 });
    hero.root.position.set(FX - 5.0, 0, FZ + 5.0); hero.root.rotation.y = 0.9;
    hero.face({ lid: 0.0, brow: 1, mouth: 0.8 });
    cam([FX - 4.0, 6.4, FZ + 14.0], [FX - 0.8, 2.6, FZ + 2.0], 46);
    return { overlays: [lt > d * 0.5 ? card('CONTENTS', 'EVERYTHING', 'INCL. 1 FLATMATE', d * 0.5) : null] };
  },
  write(lt, d) {
    kk([], ['peng', 'garyBrows', 'clipboard']);
    garyIn(FX - 2.4, FZ + 4.4, 0.2);
    peng.flip[0].f.rotation.set(-1.4, 0, -0.5);
    peng.flip[1].f.rotation.set(-1.2 + Math.sin(lt * 14) * 0.1, 0, 0.7 + Math.sin(lt * 9) * 0.1);
    peng.head.rotation.x = 0.35;
    cam([FX - 2.0, 4.4, FZ + 9.0 - lt * 0.2], [FX - 2.3, 3.0, FZ + 4.4], 40);
    return { overlays: [sfx('*SCRIBBLE*', 360, 380, '#ffffff', 0.2, 70, -0.08)] };
  },
  note(lt, d) {
    kk([], ['peng', 'garyBrows', 'clipboard']);
    garyIn(FX - 2.4, FZ + 4.4, 0);
    peng.flip[0].f.rotation.set(-1.6, 0, -0.2);
    cam([FX - 2.5, 3.8, FZ + 8.0 - lt * 0.2], [FX - 2.4, 3.2, FZ + 4.4], 40);
    return { overlays: [card('FRIDGE', 'NOT FIT FOR PURPOSE', 'ACTION: EVICT', 0.1)] };
  },
  evict(lt, d) {
    kk([], []);
    fridge.setFace(true, { lid: 0.55, brow: 1, look: [0, -0.4] });
    fridge.g.position.x = FX + easeOut(clamp(lt / d)) * 3.5;
    fridge.g.rotation.z = Math.sin(lt * 10) * 0.02;
    cam([FX + 0.5, 4.2, FZ + 11.0 - lt * 0.3], [FX + 1.2, 3.0, FZ], 42);
    return { overlays: [card('STATUS', 'EVICTED', 'TAKING: ONE SHELF', 0.3)] };
  },
  pack(lt, d) {
    kk([], ['peng', 'garyBrows', 'gSuit']);
    fridge.setFace(true, { lid: 0.4, brow: 0.7, look: [-0.6, -0.4] });
    garyIn(FX - 2.6, FZ + 3.2, 0.8);
    peng.flip[1].f.rotation.set(0, 0, 1.4);
    gSuit.position.set(FX - 1.0, 0, FZ + 3.6); gSuit.rotation.y = 0.3;
    cam([FX - 1.6, 4.6, FZ + 12.0 - lt * 0.3], [FX - 1.0, 3.0, FZ + 1.0], 44);
    return { overlays: [{ type: 'hearts' }] };
  },
  postcard(lt, d) {
    fridge.g.position.x = FX; fridge.g.rotation.z = 0;
    stage({ set: 'ice', chars: [], show: ['peng', 'garyBrows', 'iceFridge'] }); quiet();
    if (!postMat.map) { postMat.map = postTex(); postMat.needsUpdate = true; }
    const close = lt > d * 0.55;
    peng.root.position.set(288.5, 0, -10.4); peng.root.rotation.y = -0.2;
    peng.flip[0].f.rotation.set(0, 0, -1.2);
    if (close) {
      postcard.visible = true;
      postcard.position.set(300, 4.0, 8.2); postcard.rotation.set(-0.05, 0, 0.04);
      cam([300, 4.0, 13.3], [300, 4.0, 8.2], 40);
      return { overlays: [{ type: 'snow' }] };
    }
    postcard.visible = false;
    cam([290.5, 5.0, 2.0 - lt * 0.4], [290.2, 3.4, -11.0], 42);
    return { overlays: [{ type: 'snow' }, card('NEW ADDRESS', 'THE FRIDGE', 'ANTARCTICA', 0.2)] };
  },
};
