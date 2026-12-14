import * as E from '../engine.js';
import { kitchen, fridgeTalk, mateClose, lazyTex } from './kit.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, phone, fridge, sets, setInfo,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra } = E;

// ---------- bedroom at x = -300, night ----------
const RX = -300;
const room = group(E.scene, [RX, 0, 0]); sets.bedroom = room;
setInfo.bedroom = { center: [RX, 0, 0], bg: '#2a2c4a', night: true };
{
  const carpet = mesh(new THREE.PlaneGeometry(40, 40), '#8a7fa8', room, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); carpet.castShadow = false;
  mesh(new THREE.PlaneGeometry(40, 20), '#c9bde0', room, [0, 10, -6.2]).castShadow = false;
  mesh(rbox(5.2, 1.4, 9, 0.25), '#7a5236', room, [0, 0.7, -1.4]);
  mesh(rbox(5.4, 4.2, 0.5, 0.2), '#7a5236', room, [0, 2.1, -5.9]);
  mesh(rbox(4.9, 0.8, 8.6, 0.35), '#f7f4ee', room, [0, 1.75, -1.4]);
  mesh(rbox(3.2, 0.8, 1.6, 0.4), '#ffffff', room, [0, 2.5, -4.8]);
  mesh(rbox(2.2, 2.2, 2.0, 0.15), '#a77a52', room, [3.9, 1.1, -4.4]);
  const lamp = mesh(new THREE.CylinderGeometry(0.4, 0.6, 0.8, 20), mat('#ffe2a0', { emissive: '#ffcf70', emissiveIntensity: 0.5 }), room, [3.9, 2.6, -4.4]);
  mesh(new THREE.PlaneGeometry(2.4, 3.2), '#5f8fe0', room, [-4, 7, -6.15]);
}
const duvet = mesh(rbox(5.0, 1.0, 6.6, 0.45), '#e45a5a', room, [0, 2.95, 0.0]);
addExtra('duvet', duvet);
const lampLight = new THREE.PointLight(0xffc979, 0, 14, 1.4); lampLight.position.set(RX + 3.6, 4.5, -3.0); E.scene.add(lampLight);

// ---------- the "oven" (it's the washing machine) ----------
function makeMachine(parent) {
  const g = group(parent);
  mesh(rbox(3.0, 3.4, 2.6, 0.25), '#f2f4f6', g, [0, 1.7, 0]);
  mesh(rbox(2.9, 0.7, 0.1, 0.05), '#d9dde2', g, [0, 3.0, 1.3]);
  for (const x of [-0.9, 0.9]) mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.15, 20), '#5a6068', g, [x, 3.0, 1.38], [1, 1, 1], [Math.PI / 2, 0, 0]);
  mesh(rbox(0.8, 0.3, 0.06, 0.04), '#1f2a30', g, [0, 3.0, 1.37]);
  mesh(new THREE.TorusGeometry(0.95, 0.13, 14, 40), '#c9ccd1', g, [0, 1.4, 1.32]);
  const drum = group(g, [0, 1.4, 1.3]);
  mesh(new THREE.CircleGeometry(0.88, 40), mat('#3a5a7a', { roughness: 0.1, metalness: 0.2 }), drum, [0, 0, 0.02]);
  for (let i = 0; i < 5; i++) mesh(sph(0.22, 12, 8), ['#e45a92', '#25252b', '#f2c230', '#3a7ad8', '#ffffff'][i], drum, [Math.cos(i * 1.3) * 0.45, Math.sin(i * 1.3) * 0.45, 0.06], [1, 0.7, 0.3]);
  g.userData.drum = drum;
  return g;
}
const MX = 1.0, MZ = -4.75;
const machine = makeMachine(sets.kitchen); machine.position.set(MX, 0, MZ);
const bedMachine = makeMachine(E.scene);
addExtra('bedMachine', bedMachine, () => { bedMachine.position.set(RX + 1.5, 2.6, -2.6); bedMachine.rotation.set(-Math.PI / 2 + 0.35, 0, 0.15); bedMachine.scale.setScalar(0.62); });

// phone screens: recording + playback
const recTex = lazyTex((g, w, h) => {
  g.fillStyle = '#20242a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8eaee'; g.fillRect(60, 170, 180, 200);
  g.strokeStyle = '#9aa0a8'; g.lineWidth = 8; g.beginPath(); g.arc(150, 290, 50, 0, 7); g.stroke();
  g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(40, 50, 12, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '900 26px Mont, sans-serif'; g.textAlign = 'left'; g.fillText('REC 00:41', 62, 60);
  g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(150, 520, 34, 0, 7); g.fill();
});
const playC = document.createElement('canvas'); playC.width = 300; playC.height = 600;
const playTex = new THREE.CanvasTexture(playC); playTex.colorSpace = THREE.SRGBColorSpace;
let playKey = -1;
function drawPlay(n, prog) {
  const k = n * 100 + Math.round(prog * 20); if (k === playKey) return; playKey = k;
  const g = playC.getContext('2d'), w = 300, h = 600;
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8eaee'; g.fillRect(50, 160, 200, 220);
  g.strokeStyle = '#9aa0a8'; g.lineWidth = 8; g.beginPath(); g.arc(150, 285, 55, 0, 7); g.stroke();
  g.fillStyle = '#f1c9a0'; g.beginPath(); g.arc(110 + prog * 60, 205, 18, 0, 7); g.fill();   // your hand, checking
  g.fillStyle = '#555'; g.fillRect(30, 450, w - 60, 8);
  g.fillStyle = '#ff3b30'; g.fillRect(30, 450, (w - 60) * prog, 8); g.beginPath(); g.arc(30 + (w - 60) * prog, 454, 10, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('oven_check_' + n + '.mov', w / 2, 90);
  playTex.needsUpdate = true;
}

// ---------- helpers ----------
function bedStage(show = []) {
  stage({ set: 'bedroom', chars: [hero], show: ['duvet', ...show] });
  lampLight.intensity = 10;
  hero.root.position.set(RX, 2.45, 1.6); hero.root.rotation.x = -Math.PI / 2;
}
function kk(chars = [hero], show = []) { kitchen(chars, show); lampLight.intensity = 0; machine.userData.drum.rotation.z = 0; }
function phoneAtHand(tex, rot = [0, 0, 0], off = [0, 0.4, 0.2], sc = 0.75) {
  phone.g.visible = true; phone.setTex(tex);
  const v = new THREE.Vector3(); hero.arms[1].hand.getWorldPosition(v);
  phone.g.position.set(v.x + off[0], v.y + off[1], v.z + off[2]); phone.g.rotation.set(...rot); phone.g.scale.setScalar(sc);
}

export const SHOTS = {
  bed(lt, d) {
    bedStage();
    const wide = lt > d * 0.7;
    hero.face({ lid: wide ? 0.0 : 0.6, brow: wide ? 1 : 0.2, mouth: wide ? 0.5 : 0.1, look: wide ? [0, 0.5] : [0, 0] });
    cam([RX + 0.3, 7.6, -0.4 + lt * 0.15], [RX, 2.6, -4.0], 40);
    return { overlays: [card('TIME', '3:48 AM', 'BRAIN: LOADING...', 0.2), wide ? sfx('THE OVEN', 360, 340, '#ff6a3a', d * 0.7, 84, -0.08) : null] };
  },
  check(lt, d) {
    kk([hero]);
    hero.root.position.set(MX - 0.4, 0, MZ + 3.8); hero.root.rotation.y = Math.PI + 0.15;
    hero.body.rotation.x = 0.35;
    hero.arm(1, 1.4, -0.1);
    hero.head.rotation.y = -0.3;
    hero.face({ lid: 0.4, brow: 0.8, mouth: 0.2, look: [0, -0.5] });
    cam([MX + 4.8, 6.0, MZ + 10.0 - lt * 0.3], [MX, 3.0, MZ + 1.0], 42);
    return { overlays: [lt > d * 0.6 ? card('OVEN', 'OFF', 'CHECKED: 1 TIME', d * 0.6) : null] };
  },
  walk(lt, d) {
    kk([hero]);
    const p = clamp(lt / d);
    hero.root.position.set(lerp(MX - 0.8, MX - 5.5, p), 0, MZ + 4.5); hero.root.rotation.y = -1.45;
    hero.walk(lt, 1.4, 0.5);
    hero.face({ lid: 0.5, brow: 0.2, mouth: 0.1 });
    cam([MX - 1.0, 5.6, MZ + 15.5], [MX - 2.0, 3.8, MZ], 44);
    return { overlays: [] };
  },
  is_it(lt, d) {
    kk([hero]);
    hero.root.position.set(MX - 5.5, 0, MZ + 4.5); hero.root.rotation.y = lerp(-1.45, 0.4, easeOut(clamp(lt / 0.35)));
    hero.face({ lid: 0.0, brow: 1, mouth: 0.4, look: [0.7, 0] });
    hero.head.rotation.y = 0.3;
    const z = easeOut(clamp(lt / d));
    cam([MX - 5.0 + 0.4, 5.6, MZ + 4.5 + lerp(9.0, 4.2, z)], [MX - 5.4, 5.4, MZ + 4.5], 40);
    return { overlays: [{ type: 'qmarks', x: 470, y: 330, at: 0.2 }] };
  },
  film(lt, d) {
    kk([hero], ['phone']);
    hero.root.position.set(MX + 0.4, 0, MZ + 3.9); hero.root.rotation.y = Math.PI;
    hero.arm(1, 1.9, 0.15); hero.arm(0, 1.2, 0.1 + Math.sin(lt * 6) * 0.25);
    phoneAtHand(recTex(), [0.15, 0.8, 0], [0.3, 0.7, 0.3], 0.85);
    hero.face({ lid: 0.3, brow: 0.7, mouth: 0.2 });
    cam([MX + 7.0, 5.6, MZ + 6.2 - lt * 0.3], [MX + 0.2, 3.9, MZ + 2.0], 42);
    return { overlays: [card('EVIDENCE', 'FILMED', '4K · 60 FPS', 0.4)] };
  },
  watch(lt, d) {
    const n = 1 + Math.min(10, Math.floor(lt / d * 11));
    drawPlay(n, (lt / d * 11) % 1);
    bedStage(['phone']);
    phone.setTex(playTex);
    phone.g.position.set(RX + 1.3, 6.4, -2.2); phone.g.rotation.set(-1.15, 0, 0.25); phone.g.scale.setScalar(1.25);
    hero.arm(0, 2.8, -0.3); hero.arm(1, 2.8, -0.3);
    hero.face({ lid: 0.05, brow: 0.9, mouth: 0.1, look: [0, 0.6] });
    cam([RX + 0.3, 10.5, 1.8], [RX, 3.2, -3.3], 42);
    return { overlays: [card('TIMES WATCHED', String(n), 'OVEN: STILL OFF', 0.1)] };
  },
  mate(lt, d) {
    mateClose(lt, d, { brow: -0.7, lid: 0.25, x: MX - 2.0, z: 0.6 });
    return { overlays: [bubble('WHY ARE YOU FILMING THE OVEN?', 360, 300, 0.25)] };
  },
  fridge(lt, d) {
    kk([]);
    fridgeTalk(lt, d, { brow: -0.6, lid: 0.5, look: [-0.5, 0] });
    cam([4.6, 4.3, 6.4 - lt * 0.25], [4.9, 2.8, -2.8], 42);
    return { overlays: [bubble("MATE. YOU HAVEN'T GOT AN OVEN.", 360, 300, 0.25)] };
  },
  reveal(lt, d) {
    kk([hero]);
    machine.userData.drum.rotation.z = lt * 14;
    machine.position.x = MX + Math.sin(lt * 60) * 0.04;
    hero.root.position.set(MX - 3.2, 0, MZ + 4.0); hero.root.rotation.y = 0.6;
    hero.face({ lid: 0.0, brow: 1, mouth: 0.7, look: [0.6, -0.2] });
    cam([MX - 1.8, 4.8, MZ + 11.5 - lt * 0.6], [MX - 1.4, 3.2, MZ], 44);
    return { overlays: [card('ACTUAL OVEN', 'NONE', "THAT'S A 40° WASH", 0.3), sfx('*SPIN*', 520, 470, '#7cc8ff', 0.4, 78, 0.12)] };
  },
  bed2(lt, d) {
    bedStage(['bedMachine']);
    hero.arm(1, 2.4, 0.9);
    hero.face({ lid: 0.75, smile: true, brow: 0.3 });
    bedMachine.userData.drum.rotation.z = lt * 1.5;
    cam([RX + 0.9, 8.0, 0.0 + lt * 0.15], [RX + 0.7, 2.7, -3.6], 42);
    return { overlays: [{ type: 'zzz' }, card('SLEEPING WITH', 'THE WASHING MACHINE', 'JUST IN CASE', 0.4)] };
  },
};
