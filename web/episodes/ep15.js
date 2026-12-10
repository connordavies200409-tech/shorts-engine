import * as E from '../engine.js';
import { kitchen, fridgeTalk, mateClose } from './kit.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, fridge, sets, setInfo, scene,
  mesh, mat, sph, rbox, cap, group, addExtra, makeFace } = E;

const HX = 60;
// night outside the front door
const doorway = mesh(new THREE.PlaneGeometry(3.8, 8.0), new THREE.MeshBasicMaterial({ color: '#141c3a' }), sets.hall, [0, 4.0, -2.68]);
doorway.castShadow = false;
function doorOpen(a) {
  const d = sets.hallDoor;
  d.rotation.y = a * 1.6;
  d.position.set(-1.9 + 1.9 * Math.cos(a * 1.6), 0, -2.6 - 1.9 * Math.sin(a * 1.6));
}
// the door and the stairs get faces when they're being told off
const doorFace = makeFace(sets.hallDoor, { pos: [0, 5.2, 0.32], eyeR: 0.36, gap: 0.55, lidColor: '#7a3f24' });
addExtra('doorFace', doorFace.g);
const stairs = group(sets.hall, [0, 0, 0]);
for (let i = 0; i < 7; i++) mesh(rbox(1.1, 0.7 * (i + 1), 2.6, 0.06), i % 2 ? '#b98a5a' : '#c79a68', stairs, [4.2 + i * 1.05, 0.35 * (i + 1), -1.6]);
for (let i = 0; i < 7; i += 2) mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 8), '#ffffff', stairs, [4.2 + i * 1.05, 0.7 * (i + 1) + 1.1, -0.4]);
mesh(cap(0.1, 8.6), '#7a3f24', stairs, [7.3, 4.75, -0.4], [1, 1, 1], [0, 0, -Math.PI / 2 + 0.59]);
const stairFace = makeFace(stairs, { pos: [6.3, 1.7, -0.28], eyeR: 0.26, gap: 0.36, lidColor: '#c79a68' });
addExtra('stairs', stairs);
// keys
const keys = group(scene);
mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 20), '#e8c23a', keys, [0, 0, 0]);
for (const r of [-0.5, 0.4]) { const k = group(keys, [0, -0.15, 0]); k.rotation.z = r; mesh(rbox(0.14, 0.75, 0.05, 0.02), '#e8c23a', k, [0, -0.4, 0]); }
addExtra('keys', keys, () => { keys.rotation.set(0, 0, 0); keys.scale.setScalar(1.3); });
// pans
const pans = group(scene);
const panList = [];
for (let i = 0; i < 12; i++) {
  const p = group(pans);
  const r = 0.55 + hash(i) * 0.35, col = ['#3a3d44', '#55585f', '#2b2d33', '#b9412e'][i % 4];
  mesh(new THREE.CylinderGeometry(r, r * 0.85, 0.4, 20), col, p, [0, 0, 0]);
  mesh(rbox(1.3, 0.14, 0.22, 0.06), '#1b1b1f', p, [r + 0.6, 0.1, 0]);
  panList.push(p);
}
addExtra('pans', pans);

function hallStage(chars = [], show = [], open = 0) { stage({ set: 'hall', chars, show, dark: 0.18 }); doorOpen(open); }
const shh = (c, r = 1) => c.arm(0, 2.3 * r, -0.55 * r, 0.3);
const go0 = (lt, t0) => lt > t0;

export const SHOTS = {
  arrive(lt, d) {
    hallStage([hero]);
    const p = easeOut(clamp(lt / (d * 0.5)));
    hero.root.position.set(HX + lerp(-1.2, 0.4, p), 0, lerp(-1.4, 0.6, p)); hero.root.rotation.y = 0.3 * (1 - p);
    hero.walk(lt, 1.2, 0.4 * (1 - p)); sway(hero, lt, 2.4);
    shh(hero, easeOut(clamp((lt - d * 0.55) / 0.3)));
    hero.face({ lid: 0.6, mouth: 0.15, brow: 0.3, look: [Math.sin(lt * 2) * 0.6, 0] });
    cam([HX + 1.5, 5.4, 12], [HX + 0.2, 4.2, 0], 42);
    return { overlays: [card('TIME', '3:04 AM', 'FLATMATE: ASLEEP', 0.2)] };
  },
  mission(lt, d) {
    hallStage([hero]);
    hero.root.position.set(HX + 0.4, 0, 0.6); sway(hero, lt, 1.6); shh(hero);
    hero.face({ lid: 0.5, brow: -0.7, mouth: 0.05, look: [Math.sin(lt * 3.5) * 0.9, 0] });
    cam([HX + 0.6, 5.0, 9.4 - lt * 0.25], [HX + 0.4, 4.5, 0.6], 40);
    return { overlays: [card('MISSION', 'SILENCE', 'HOW HARD CAN IT BE', 0.15)] };
  },
  door(lt, d) {
    const slam = lt > d * 0.7;
    hallStage([hero], [], slam ? 0 : lerp(0.75, 0.22, ease(clamp(lt / (d * 0.68)))));
    hero.root.position.set(HX + 1.9, 0, 0.3); hero.root.rotation.y = Math.PI + 0.35;
    hero.arm(1, 1.45, -0.1); hero.body.rotation.x = slam ? 0.0 : 0.12;
    hero.face({ lid: 0.6, brow: -0.6 });
    const sh = slam && lt < d * 0.7 + 0.35 ? Math.sin(lt * 70) * 0.09 : 0;
    cam([HX + 5.2, 6.2, 9.5], [HX + 0.6, 4.4, -2.2], 42);
    return { overlays: [slam ? sfx('SLAM!!', 330, 330, '#ff5a5a', d * 0.7, 124, -0.08) : sfx('gently...', 250, 330, '#ffffff', 0.4, 56, -0.05), slam ? card('VOLUME', '112 dB', 'NEIGHBOURS: AWAKE', d * 0.75) : null], shake: sh };
  },
  shush_door(lt, d) {
    hallStage([hero], ['doorFace']);
    hero.root.position.set(HX + 2.6, 0, -0.6); hero.root.rotation.y = -1.2;
    shh(hero); hero.torso.rotation.x = 0.15;
    hero.face({ lid: 0.5, brow: -1 });
    doorFace.set({ lid: 0.05, brow: 1, look: [0.8, -0.2], frown: true });
    cam([HX + 0.6, 5.4, 11.5], [HX + 1.0, 4.5, -1.6], 42);
    return { overlays: [sfx('SHHH!', 520, 330, '#ffffff', 0.25, 100, 0.1)] };
  },
  keys(lt, d) {
    hallStage([hero], ['keys']);
    hero.root.position.set(HX - 0.6, 0, 0.8); hero.root.rotation.y = 0.5;
    const fall = clamp(lt / (d * 0.2));
    const b = fall >= 1 ? Math.abs(Math.sin((lt - d * 0.2) * 14)) * Math.max(0, 0.6 - (lt - d * 0.2) * 1.5) : 0;
    keys.position.set(HX + 1.6, lerp(3.6, 0.3, fall * fall) + b, 1.8); keys.rotation.set(fall * 5, 0, Math.PI / 2 * Math.min(1, fall));
    const bend = easeOut(clamp((lt - d * 0.45) / 0.3));
    hero.torso.rotation.x = bend * 0.55; hero.head.rotation.x = bend * 0.35;
    shh(hero, bend);
    hero.face({ lid: bend ? 0.5 : 0.1, brow: bend ? -1 : 1, mouth: bend ? 0.05 : 0.7, look: [0.6, -0.9] });
    cam([HX + 1.6, 5.0, 15], [HX + 0.4, 3.4, 1.0], 42);
    return { overlays: [fall >= 1 ? sfx('CLANG', 500, 900, '#ffd23f', d * 0.2, 96, 0.1) : null, bend > 0 ? card('SHUSHED SO FAR', '2', 'DOOR. KEYS.', d * 0.5) : null] };
  },
  stairs(lt, d) {
    hallStage([hero], ['stairs']);
    hero.root.position.set(HX + 1.4, 0, 1.6); hero.root.rotation.y = 1.0;
    shh(hero); hero.torso.rotation.x = 0.1;
    hero.face({ lid: 0.5, brow: -1 });
    stairFace.set({ lid: 0.05, brow: 1, look: [-0.9, 0.3], open: 0.5 });
    cam([HX + 3.2, 5.6, 17.5], [HX + 3.4, 3.6, -0.6], 42);
    return { overlays: [sfx('SHHH!', 250, 330, '#ffffff', 0.3, 96, -0.08), lt > d * 0.6 ? card('STAIRS', 'INNOCENT', 'SHUSHED ANYWAY', d * 0.6) : null] };
  },
  pans(lt, d) {
    kitchen([hero], ['pans']);
    const t0 = d * 0.5;
    hero.root.position.set(-1.5, 0, -0.9); hero.root.rotation.y = go0(lt, t0) ? -1.0 : Math.PI + 0.9;
    const go = lt > t0;
    hero.arm(0, go ? 0.6 : 1.3, go ? 1.2 : 0.1); hero.arm(1, go ? 0.6 : 0.2, go ? 1.2 : 0.1);
    hero.face({ lid: go ? 0.05 : 0.55, brow: go ? 1 : 0.2, mouth: go ? 0.9 : 0.2 });
    if (!go) { hero.torso.rotation.x = 0.35; }
    panList.forEach((p, i) => {
      const k = clamp((lt - t0 - i * 0.07) / 0.55);
      p.visible = k > 0;
      const tx = -4.8 + (hash(i + 2) - 0.5) * 6.5, tz = -1.6 + hash(i + 5) * 3.4;
      p.position.set(lerp(-4.8, tx, k), Math.max(0.22, 2.2 * (1 - k) + Math.abs(Math.sin(k * Math.PI * 2.5)) * 1.3 * (1 - k)), lerp(-3.8, tz, easeOut(k)));
      p.rotation.set(k < 1 ? k * 9 + i : 0, i * 1.3, k < 1 ? k * 7 : 0);
    });
    const sh = go && lt < t0 + 1.2 ? Math.sin(lt * 60) * 0.07 : 0;
    cam([-3.6, 6.4, 13.5], [-3.4, 2.6, -1.8], 44);
    return { overlays: [go ? sfx('CLANG', 190, 340, '#ffd23f', t0, 92, -0.1) : sfx('*RUMBLE*', 220, 330, '#ffffff', 0.3, 58, -0.08), lt > t0 + 0.25 ? sfx('BANG', 540, 470, '#ff5a5a', t0 + 0.25, 100, 0.1) : null, lt > t0 + 0.6 ? sfx('CRASH', 300, 590, '#ffffff', t0 + 0.6, 92, -0.05) : null, lt > t0 + 0.9 ? card('PANS', '14', 'EVERY SINGLE ONE', t0 + 0.9) : null], shake: sh };
  },
  fridge(lt, d) {
    kitchen([]);
    fridgeTalk(lt, d, { brow: -0.8, lid: 0.6 });
    cam([4.6, 4.4, 7.2 - lt * 0.2], [5.0, 3.9, -2.8], 44);
    return { overlays: [bubble('(mate.)', 380, 310, 0.3)] };
  },
  tiptoe(lt, d) {
    kitchen([hero]);
    const p = clamp(lt / d);
    hero.root.position.set(lerp(3.5, -3.5, p), 0, 1.6); hero.root.rotation.y = -Math.PI / 2 + 0.25;
    const s = Math.sin(lt * 5.5);
    hero.legs[0].hip.rotation.x = -Math.max(0, s) * 1.25; hero.legs[1].hip.rotation.x = -Math.max(0, -s) * 1.25;
    hero.body.position.y = 5.55 + Math.abs(s) * 0.35;
    hero.arm(0, 1.5, 0.35, 0.4); hero.arm(1, 1.5, 0.35, -0.4);
    hero.torso.rotation.x = 0.2; hero.head.rotation.x = -0.15;
    hero.face({ lid: 0.45, brow: -0.8, mouth: 0.05, look: [Math.sin(lt * 4), 0] });
    cam([hero.root.position.x - 0.5, 5.2, 14.5], [hero.root.position.x - 0.3, 4.0, 0], 42);
    return { overlays: [card('STEALTH', '0%', 'EVERYONE HEARD', 0.3), sfx('tip', 250 + (Math.floor(lt * 3.5) % 3) * 110, 940, '#ffffff', Math.floor(lt * 3.5) / 3.5, 50, 0)] };
  },
  mate_in(lt, d) {
    const a = easeOut(clamp((lt - d * 0.2) / (d * 0.35)));
    hallStage([hero, mate], [], a);
    const p = easeOut(clamp((lt - d * 0.45) / (d * 0.5)));
    mate.root.position.set(HX, 0, lerp(-3.4, -0.8, p)); mate.root.visible = a > 0.3;
    mate.walk(lt, 1.2, 0.4 * (1 - p)); mate.face({ lid: 0.15, brow: 0.6, mouth: 0.3 * p, look: [0.8, 0] });
    hero.root.position.set(HX + 4.0, 0, 0.6); hero.root.rotation.y = -1.9;
    hero.legs[0].hip.rotation.x = -1.1; hero.arm(0, 1.5, 0.35, 0.4); hero.arm(1, 1.5, 0.35, -0.4);
    hero.body.position.y = 5.7;
    hero.head.rotation.y = 0.9 * a;
    hero.face({ lid: 0.05, brow: 1, mouth: 0.5 * a, look: [-0.9, 0] });
    cam([HX + 2.2, 5.8, 15], [HX + 1.8, 4.2, -1.0], 44);
    return { overlays: [a > 0.5 ? sfx('!', 560, 300, '#ffd23f', d * 0.4, 150, 0.1) : null] };
  },
  mate_line(lt, d) {
    mateClose(lt, d, { set: 'hall', x: HX, z: -0.8, brow: -0.7, lid: 0.15 });
    doorOpen(1);
    return { overlays: [sfx('?!', 560, 250, '#ffd23f', 0.05, 110, 0.12), card('FLATMATE', 'NOT ASLEEP', 'NOT EVEN IN', 0.5)] };
  },
  slam(lt, d) {
    const slam = lt > d * 0.6;
    hallStage([hero, mate], [], slam ? 0 : 1);
    mate.root.position.set(HX + 0.2, 0, -0.4); mate.root.rotation.y = Math.PI + 0.1;
    mate.arm(1, slam ? 1.5 : 0.9, 0.1); mate.face({ lid: 0.2 });
    hero.root.position.set(HX + 4.0, 0, 0.6); hero.root.rotation.y = -1.2;
    const r = easeOut(clamp((lt - d * 0.6 - 0.25) / 0.2));
    shh(hero, r);
    hero.face({ lid: slam ? 0.3 : 0.1, brow: slam ? -1 : 1, mouth: slam ? 0.05 : 0.5 });
    const sh = slam && lt < d * 0.6 + 0.35 ? Math.sin(lt * 70) * 0.09 : 0;
    cam([HX + 2.2, 5.8, 15], [HX + 1.9, 4.2, -1.0], 44);
    return { overlays: [slam ? sfx('SLAM!!', 300, 330, '#ff5a5a', d * 0.6, 124, -0.08) : null, r > 0 ? sfx('SHHH!', 540, 480, '#ffffff', d * 0.6 + 0.3, 90, 0.1) : null], shake: sh };
  },
};
