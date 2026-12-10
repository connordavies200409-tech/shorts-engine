import * as E from '../engine.js';
import { kitchen, fridgeTalk } from './kit.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, fridge, sets, scene,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

const FX = 5.0, FZ = -4.4;
const NIGHT = { dark: 0.22 };
// smoke alarm on the wall between the cupboards and the fridge
const AL = [1.3, 8.9, -6.05];
const alarm = group(sets.kitchen, AL);
mesh(new THREE.CylinderGeometry(0.8, 0.85, 0.3, 28), '#f4f4f2', alarm, [0, 0, 0.16], [1, 1, 1], [Math.PI / 2, 0, 0]);
mesh(new THREE.TorusGeometry(0.4, 0.04, 6, 24), '#c9ccd1', alarm, [0, 0, 0.33]);
mesh(sph(0.09), '#35e06a', alarm, [0.5, 0.3, 0.32]);
// the battery (in hand) and the pile
const battery = () => { const b = group(null); mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.6, 14), '#d9a520', b, [0, 0, 0]); mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.22, 14), '#25252b', b, [0, -0.19, 0]); mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10), '#c9ccd1', b, [0, 0.34, 0]); return b; };
const handBat = battery(); hero.arms[1].sh.add(handBat); handBat.position.set(0, -2.15, 0.2); handBat.scale.setScalar(1.6);
addExtra('handBat', handBat);
const pile = group(scene);
for (let i = 0; i < 34; i++) { const b = battery(); pile.add(b); const a = hash(i) * 6.28, r = 0.6 + hash(i + 3) * 2.4; b.position.set(Math.sin(a) * r, 0.17, Math.cos(a) * r * 0.8); b.rotation.set(Math.PI / 2, 0, hash(i + 5) * 6); b.scale.setScalar(1.25); }
addExtra('pile', pile, () => pile.children.forEach(b => { b.visible = true; }));
// dead gadgets on the worktop
const gadgets = group(sets.kitchen, [-4.8, 3.53, -4.3]);
const gRemote = group(gadgets, [-1.25, 0.12, 0]);
mesh(rbox(0.7, 0.22, 1.9, 0.08), '#1d1d22', gRemote, [0, 0, 0]); for (let i = 0; i < 6; i++) mesh(sph(0.08), i ? '#8a8a92' : '#e0342f', gRemote, [(i % 2 - 0.5) * 0.28, 0.12, -0.6 + Math.floor(i / 2) * 0.42], [1, 0.5, 1]);
const gBell = group(gadgets, [0, 0.3, 0]);
mesh(rbox(0.9, 0.6, 1.3, 0.12), '#f4f4f2', gBell, [0, 0, 0]); mesh(sph(0.2), '#e0342f', gBell, [0, 0.28, 0.2], [1, 0.5, 1]);
const gBrush = group(gadgets, [1.25, 0.16, 0]);
mesh(cap(0.16, 1.5), '#ff7ab0', gBrush, [0, 0, 0.1], [1, 1, 1], [Math.PI / 2, 0, 0]); mesh(rbox(0.3, 0.3, 0.45, 0.08), '#ffffff', gBrush, [0, 0.12, -1.0]);
addExtra('gadgets', gadgets);
const gList = [gRemote, gBell, gBrush];

const beepText = (at, x = 360, y = 250) => sfx('BEEP', x, y, '#ff3b3b', at, 130, -0.07);
function dart(lt) { return [Math.sin(lt * 9) > 0 ? 0.9 : -0.9, 0]; }

export const SHOTS = {
  start(lt, d) {
    kitchen([hero], [], NIGHT);
    hero.root.position.set(-1.5, 0, 0.6); sway(hero, lt, 1.4);
    const b = lt > d * 0.85;
    hero.face({ lid: b ? 0.05 : 0.7, brow: b ? 1 : 0.2, smile: !b, mouth: 0.2 });
    cam([-1.5, 5.4, 12 - lt * 0.4], [-1.5, 4.2, 0.6], 42);
    return { overlays: [card('TIME', '4:07 AM', 'VIBES: IMMACULATE', 0.2), b ? beepText(d * 0.85, 500, 420) : null] };
  },
  wait(lt, d) {
    kitchen([hero], [], NIGHT);
    hero.root.position.set(-1.5, 0, 0.6);
    hero.face({ lid: 0.02, brow: 1, mouth: 0.05, look: dart(lt) });
    cam([-1.5, 5.4, 6.4 - lt * 0.2], [-1.5, 5.2, 0.6], 40);
    return { overlays: [card('LISTENING', '...', '40 SECONDS LATER', 0.2)] };
  },
  beep1(lt, d) {
    kitchen([hero], [], NIGHT);
    hero.root.position.set(-1.5, 0, 0.6);
    hero.head.rotation.y = Math.sin(lt * 5) * 0.6;
    hero.face({ lid: 0.02, brow: 1, mouth: 0.4, look: [Math.sin(lt * 5), 0] });
    cam([-1.5, 5.6, 10.5], [-1.5, 5.3, 0.6], 42);
    return { overlays: [beepText(0), { type: 'qmarks', x: 500, y: 420, at: 0.25 }] };
  },
  alarm(lt, d) {
    kitchen([hero], lt > d * 0.6 ? ['handBat'] : [], NIGHT);
    hero.root.position.set(AL[0] + 0.3, 0, AL[2] + 2.5); hero.root.rotation.y = Math.PI + 0.25;
    const got = lt > d * 0.6;
    const r = got ? 1 - easeOut(clamp((lt - d * 0.6) / 0.3)) * 0.45 : easeOut(clamp(lt / (d * 0.4)));
    hero.arm(1, 3.0 * r, -0.05); hero.body.position.y = 5.55 + (got ? 0 : r * 0.55);
    hero.head.rotation.x = -0.35;
    cam([AL[0] + 4.6, 6.6, AL[2] + 11.5], [AL[0] + 0.2, 6.2, AL[2]], 42);
    return { overlays: [got ? card('SMOKE ALARM', 'DEAD', 'PROBLEM SOLVED', d * 0.6) : null] };
  },
  beep2(lt, d) {
    kitchen([hero], ['handBat'], NIGHT);
    hero.root.position.set(-1.5, 0, 0.6);
    hero.arm(1, 1.55, -0.3);
    hero.face({ lid: 0.05, brow: -1, mouth: 0.05, look: [0.5, -0.6] });
    hero.head.rotation.x = 0.2;
    cam([-1.2, 5.4, 9.0], [-1.4, 5.2, 0.6], 40);
    return { overlays: [beepText(0, 380, 230)] };
  },
  everything(lt, d) {
    kitchen([hero], ['pile'], NIGHT);
    hero.root.position.set(-1.5, -1.7, 0.4);
    hero.legs[0].hip.rotation.x = -1.45; hero.legs[1].hip.rotation.x = -1.45; hero.legs[0].hip.rotation.z = -0.3; hero.legs[1].hip.rotation.z = 0.3;
    const s = Math.sin(lt * 14);
    hero.arm(0, 1.1 + s * 0.3, -0.2); hero.arm(1, 1.1 - s * 0.3, -0.2);
    hero.face({ lid: 0.3, brow: -1, mouth: 0.1, look: [0, -0.8] }); hero.head.rotation.x = 0.3;
    pile.position.set(-1.5, 0, 2.6);
    const n = Math.min(34, Math.floor(lt / (d * 0.85) * 34));
    pile.children.forEach((b, i) => b.visible = i < n);
    cam([-1.2, 6.8, 11.5], [-1.5, 2.2, 1.2], 42);
    return { overlays: [card('BATTERIES REMOVED', String(Math.max(1, n)), 'AND COUNTING', 0.1)] };
  },
  list(lt, d) {
    kitchen([], ['gadgets'], NIGHT);
    const i = Math.min(2, Math.floor(lt / (d / 3)));
    gList.forEach((g, k) => { g.visible = k <= i; g.rotation.z = k === i ? Math.sin((lt - i * d / 3) * 30) * 0.2 * Math.max(0, 1 - (lt - i * d / 3) * 3) : 0; });
    const names = [['THE REMOTE', 'RIP'], ['THE DOORBELL', 'RIP'], ['HER TOOTHBRUSH', 'SHE WILL NOTICE']];
    cam([-4.8, 7.0, 3.4], [-4.8, 4.4, -4.3], 42);
    return { overlays: [card('BATTERY REMOVED', names[i][0], names[i][1], i * d / 3)] };
  },
  beep3(lt, d) {
    kitchen([hero], ['pile'], { dark: 0.45 });
    hero.root.position.set(-1.5, -1.7, 0.4);
    hero.legs[0].hip.rotation.x = -1.45; hero.legs[1].hip.rotation.x = -1.45; hero.legs[0].hip.rotation.z = -0.3; hero.legs[1].hip.rotation.z = 0.3;
    pile.position.set(-1.5, 0, 2.6);
    const tw = Math.sin(lt * 30) > 0.6;
    hero.face({ lid: tw ? 0.4 : 0.02, brow: -1, mouth: 0.05 });
    hero.eyes[0].lid.rotation.x = ((tw ? 0.75 : 0.02) - 0.5) * Math.PI * 0.95;
    cam([-1.4, 4.2, 7.4 - lt * 0.3], [-1.5, 4.3, 0.4], 40);
    return { overlays: [beepText(0, 360, 230)] };
  },
  fridge_look(lt, d) {
    kitchen([hero], ['pile'], NIGHT);
    hero.root.position.set(-0.2, -1.7, 2.2); hero.root.rotation.y = 2.5;
    hero.legs[0].hip.rotation.x = -1.45; hero.legs[1].hip.rotation.x = -1.45;
    hero.head.rotation.y = -0.2;
    pile.position.set(-1.8, 0, 3.2);
    const giggle = lt > d * 0.45;
    fridge.setFace(true, { lid: giggle ? 0.72 : 0.3, brow: 0.9, look: giggle ? [0.8, 0.4] : [-0.7, -0.2] });
    fridge.g.rotation.z = giggle ? Math.sin(lt * 40) * 0.02 : 0;
    fridge.face.position.y = 3.3 + (giggle ? Math.abs(Math.sin(lt * 20)) * 0.08 : 0);
    cam([0.6, 5.6, 12.5 - lt * 0.4], [2.6, 3.6, -2.0], 44);
    return { overlays: [giggle ? sfx('*snrk*', 540, 330, '#ffffff', d * 0.45, 60, 0.1) : null] };
  },
  eye(lt, d) {
    kitchen([], [], NIGHT);
    fridge.setFace(true, { lid: 0.22, brow: -0.3, look: [0, 0] });
    cam([FX - 0.2, 4.3, 7.4 - lt * 0.6], [FX, 3.8, -2.8], 44);
    return { overlays: [] };
  },
  beep4(lt, d) {
    kitchen([], [], NIGHT);
    fridgeTalk(lt, d, { brow: -0.3, lid: 0.22 });
    cam([FX - 0.2, 4.3, 5.6], [FX, 3.8, -2.8], 44);
    return { overlays: [bubble('BEEP.', 360, 300, 0.05)] };
  },
  week(lt, d) {
    kitchen([hero], [], NIGHT);
    hero.root.position.set(-1.5, 0, 0.6);
    hero.face({ lid: 0.25, brow: 1, mouth: 0.5, look: [0, 0] });
    hero.cry(lt);
    hero.head.position.y = Math.abs(Math.sin(lt * 12)) * 0.05;
    cam([-1.4, 5.3, 8.6 - lt * 0.25], [-1.5, 4.8, 0.6], 40);
    return { overlays: [card('BEEPS THIS WEEK', '1,512', 'EVERY 40 SECONDS', 0.2)] };
  },
};
