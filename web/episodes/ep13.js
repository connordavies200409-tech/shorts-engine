import * as E from '../engine.js';
import { kitchen, mateClose, lazyTex, chatScreen } from './kit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, phone, fridge, fridgeGlow, sets,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra } = E;

const FX = 5.0, FZ = -4.4;
const chatTex = lazyTex(chatScreen('FLATMATE', ['hey', 'we need to talk.']));

function makeSuitcase(color = '#2bb3a6') {
  const s = group(E.scene);
  mesh(rbox(1.7, 2.3, 0.9, 0.2), color, s, [0, 1.35, 0]);
  for (const x of [-0.5, 0.5]) mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), '#555', s, [x, 3.1, 0]);
  mesh(cap(0.08, 1.0), '#333', s, [0, 3.8, 0], [1, 1, 1], [0, 0, Math.PI / 2]);
  for (const x of [-0.6, 0.6]) mesh(sph(0.15), '#222', s, [x, 0.15, 0]);
  mesh(rbox(0.9, 0.5, 0.05, 0.05), '#f2c230', s, [0.2, 1.8, 0.47]);
  return s;
}
const suitcase = makeSuitcase();
addExtra('suitcase', suitcase, () => { suitcase.position.set(0, 0, 0); suitcase.rotation.set(0, 0, 0); suitcase.scale.setScalar(1); });
const fcase = makeSuitcase('#e45a92');
addExtra('fcase', fcase, () => { fcase.position.set(0, 0, 0); fcase.rotation.set(0, 0, 0); fcase.scale.setScalar(0.7); });

// cheese in the fridge's suitcase (callback)
const cheese = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 3), '#ffd23f', E.scene, [0, 0, 0], [1, 1, 1], [0, 0, 0]);
addExtra('cheese', cheese);

// the apology: a long scroll hanging off the counter
const scrollTex = canvasTex(128, 1024, (g, w, h) => {
  g.fillStyle = '#fffdf4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a3a8a';
  for (let y = 30; y < h; y += 22) { const lw = 40 + hash(y) * 70; g.fillRect(10, y, lw, 4); if (hash(y + 1) > 0.5) g.fillRect(16 + lw, y, 20 + hash(y + 2) * 30, 4); }
});
const scroll = group(sets.kitchen, [-3.0, 3.56, -3.6]);
mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshStandardMaterial({ map: scrollTex, side: THREE.DoubleSide }), scroll, [0, 0.01, -0.5], [1, 1, 1], [-Math.PI / 2, 0, 0]);
const hang = mesh(new THREE.PlaneGeometry(1.6, 3.6), new THREE.MeshStandardMaterial({ map: scrollTex, side: THREE.DoubleSide }), scroll, [0, -1.8, 0.32], [1, 1, 1], [0, 0, 0]);
mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.7, 16), '#fffdf4', scroll, [0, -3.5, 0.45], [1, 1, 1], [0, 0, Math.PI / 2]);
addExtra('scroll', scroll);
// pen in hand
const pen = mesh(cap(0.06, 0.7), '#2a4fd8', hero.arms[1].sh, [0, -2.1, 0.25], [1, 1, 1], [0.6, 0, 0]);
addExtra('pen', pen);

// yoghurt pot (empty) in the flatmate's hand
const yog = group(mate.arms[1].sh, [0, -2.15, 0.25]);
mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.6, 20), '#ffffff', yog, [0, 0, 0]);
mesh(new THREE.CylinderGeometry(0.325, 0.29, 0.25, 20), '#ff7ab0', yog, [0, 0, 0]);
addExtra('yog', yog);

// imagination wash
const dream = { type: 'custom', draw: (ctx, age) => {
  ctx.fillStyle = 'rgba(140,90,220,0.22)'; ctx.fillRect(0, 0, 720, 1280);
  const g = ctx.createRadialGradient(360, 640, 300, 360, 640, 760); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.85)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 720, 1280);
} };
const inHead = (at = 0) => sfx('IN YOUR HEAD:', 230, 1000, '#c9a7ff', at, 52, -0.06);

function kk(chars, show, extra) {
  kitchen(chars, show, extra);
  fridge.g.position.set(FX, 0, FZ);
}

export const SHOTS = {
  text(lt, d) {
    stage({ chars: [], show: ['phone'] }); phone.setTex(chatTex());
    phone.g.position.set(-1, 4.2, 2.4); phone.g.rotation.set(0, 0, Math.sin(lt * 2) * 0.04);
    const buzz = lt < 0.5 ? Math.sin(lt * 80) * 0.03 : 0;
    phone.g.position.x += buzz;
    cam([-1, 4.75, 6.0 - lt * 0.3], [-1, 4.75, 2.4], 34);
    return { overlays: [card('STATUS', 'GEEKED', 'HEART RATE: 140', 0.2), lt > d * 0.6 ? sfx('!!!', 560, 1000, '#ff3b3b', d * 0.6, 110, 0.1) : null] };
  },
  moving(lt, d) {
    stage({ set: 'hall', chars: [mate], show: ['suitcase'] });
    const p = easeOut(clamp(lt / d));
    mate.root.position.set(60 + lerp(-3.0, 1.0, clamp(lt / d)), 0, 0.8); mate.root.rotation.y = 1.3;
    mate.walk(lt, 1.2, 0.45);
    mate.arm(0, 1.9, 0.2 + Math.sin(lt * 10) * 0.3);
    mate.face({ lid: 0.2, smile: true });
    suitcase.position.set(mate.root.position.x + 1.4, 0, 1.1);
    cam([60.5, 5.6, 14.5], [61.0, 4.0, -0.5], 44);
    return { overlays: [dream, inHead(0), card('FLATMATE', 'MOVING OUT', 'PROBABLY', 0.3)] };
  },
  fridge(lt, d) {
    kk([mate], ['suitcase']);
    const p = easeOut(clamp(lt / d));
    fridge.g.position.set(FX - p * 2.5, 0, FZ + p * 1.0);
    fridge.g.rotation.z = Math.sin(lt * 12) * 0.03;
    fridge.setFace(true, { lid: 0.3, smile: true, brow: 0.5, look: [-0.8, 0] });
    mate.root.position.set(FX - 4.6 - p * 2.5, 0, FZ + 2.2 + p); mate.root.rotation.y = -1.2;
    mate.walk(lt, 1.2, 0.4);
    mate.arm(0, 1.6, 0.4);
    mate.face({ lid: 0.2, smile: true });
    cam([0.5, 6.4, 13.5], [1.0, 4.4, -2.0], 46);
    return { overlays: [dream, inHead(0), card('FRIDGE', 'LEAVING', 'CUSTODY: HERS', 0.3)] };
  },
  packing(lt, d) {
    kk([], ['fcase', 'cheese']);
    fridge.setFace(true, { lid: 0.35, brow: 0.6, look: [-0.6, -0.6] });
    fcase.position.set(FX - 2.6, 0, FZ + 3.0); fcase.rotation.y = 0.5;
    const cp = clamp((lt - d * 0.3) / (d * 0.4));
    cheese.position.set(lerp(FX, FX - 2.6, cp), lerp(8.6, 2.4, cp) + Math.sin(cp * Math.PI) * 1.2, lerp(FZ + 0.5, FZ + 3.0, cp));
    cheese.rotation.y = cp * 4;
    cam([FX - 0.6, 6.4, FZ + 12.5], [FX - 1.0, 3.8, FZ + 1.5], 46);
    return { overlays: [dream, inHead(0), card('FRIDGE', 'PACKING', 'TOOK THE CHEESE', 0.3)] };
  },
  apology(lt, d) {
    kk([hero], ['scroll', 'pen']);
    hero.root.position.set(-3.0, 0, -1.0); hero.root.rotation.y = Math.PI;
    const scr = Math.sin(lt * 22);
    hero.arm(1, 1.25 + scr * 0.05, -0.35 + scr * 0.08); hero.arm(0, 1.0, -0.2);
    hero.torso.rotation.x = 0.25; hero.head.rotation.x = 0.4;
    hang.scale.y = lerp(0.2, 1, clamp(lt / (d * 0.8))); hang.position.y = -1.8 * hang.scale.y;
    cam([3.2, 6.6, 0.4], [-3.0, 4.0, -1.8], 48);
    return { overlays: [card('APOLOGY', String(1 + Math.min(2, Math.floor(lt / (d * 0.3)))) + ' PAGES', 'DOUBLE SIDED', 0.15)] };
  },
  walks_in(lt, d) {
    kk([hero, mate], ['scroll']);
    hero.root.position.set(-3.0, 0, -0.6); hero.root.rotation.y = lerp(Math.PI, 0.9, easeOut(clamp(lt / 0.5)));
    hero.face({ lid: 0.1, brow: 1, mouth: 0.6 });
    const p = easeOut(clamp(lt / (d * 0.8)));
    mate.root.position.set(lerp(6, 2.0, p), 0, 1.4); mate.root.rotation.y = -1.4;
    mate.walk(lt, 1.2, 0.45 * (1 - p));
    mate.face({ lid: 0.2, brow: 0 });
    cam([-0.5, 6.0, 15.0], [-0.5, 4.2, 0.0], 44);
    return { overlays: [] };
  },
  yoghurt(lt, d) {
    mateClose(lt, d, { brow: -0.6, lid: 0.2, x: 2.0, z: 1.4, show: ['yog'] });
    mate.arm(1, 1.5, -0.25);
    yog.rotation.x = -0.9;
    cam([2.0, 4.8, 8.4 - lt * 0.25], [2.0, 4.6, 1.4], 40);
    return { overlays: [card('YOGHURT', 'GONE', 'LAST SEEN: TUESDAY', 0.5)] };
  },
  thats_it(lt, d) {
    kk([hero], ['scroll']);
    hero.root.position.set(-3.0, 0, -0.6); hero.root.rotation.y = 0.5;
    const ex = clamp(lt / 0.6);
    hero.body.position.y = 5.55 - Math.sin(ex * Math.PI) * 0.25;
    hero.face({ lid: 0.7, smile: lt > 0.6, mouth: 0.8 * (1 - ex), brow: 0.6 });
    hero.arm(0, 0.2, 0.5); hero.arm(1, 0.2, 0.5);
    cam([-2.2, 5.3, 6.4 - lt * 0.2], [-2.8, 4.9, -0.6], 40);
    return { overlays: [sfx('PHEW', 520, 280, '#ffffff', 0.15, 96, 0.1), card('CRISIS', 'OVER', 'IT WAS YOGHURT', 0.4)] };
  },
  confess(lt, d) {
    kk([hero, mate], ['yog']);
    hero.root.position.set(-1.2, -1.7, 1.6); hero.root.rotation.y = 0.9;
    hero.legs[0].hip.rotation.x = -1.4; hero.legs[1].hip.rotation.x = -1.4;
    hero.arm(0, 1.5, -0.4); hero.arm(1, 1.5, -0.4);
    hero.face({ lid: 0.3, brow: 1, mouth: 0.6 });
    hero.talk(lt, 14, 1);
    mate.root.position.set(2.2, 0, 1.0); mate.root.rotation.y = -1.2;
    mate.arm(1, 0.6, 0.1);
    mate.face({ lid: 0.35, brow: 0.8, mouth: 0.5, look: [0, -0.6] });
    const lines = ['I USE YOUR TOWEL', 'I NAMED YOUR PLANT', 'THE CAT FLAP WAS ME', 'I READ YOUR POST', 'I TALK TO THE FRIDGE'];
    const i = Math.min(lines.length - 1, Math.floor(lt / (d / lines.length)));
    const n = Math.min(11, 1 + Math.floor(lt / d * 11));
    cam([0.6, 5.0, 12.5], [0.4, 3.6, 1.0], 44);
    return { overlays: [bubble(lines[i], 330, 330, i * d / lines.length), card('CRIMES CONFESSED', String(n), 'SHE ASKED ABOUT 1', 0.0)] };
  },
  actually(lt, d) {
    kk([mate, hero], ['suitcase']);
    const p = clamp(lt / d);
    mate.root.position.set(lerp(2.0, -2.5, p), 0, 1.6); mate.root.rotation.y = -1.4;
    mate.walk(lt, 1.2, 0.45);
    mate.arm(0, 0.3, 0.1);
    mate.face({ lid: 0.4, brow: -0.6, frown: true });
    suitcase.position.set(mate.root.position.x + 1.6, 0, 2.0); suitcase.rotation.y = 0;
    hero.root.position.set(4.0, 0, 0.4); hero.root.rotation.y = -0.8;
    hero.face({ lid: 0.5, brow: 1, frown: true, look: [-0.8, 0] });
    cam([0.0, 6.0, 15.5], [0.0, 4.2, 0.0], 46);
    return { overlays: [card('FLATMATE', 'MOVING OUT', 'ACTUALLY, THIS TIME', 0.25)] };
  },
  helping(lt, d) {
    kk([mate], ['fcase']);
    const p = clamp(lt / d);
    fridge.g.position.set(FX - p * 2.5, Math.abs(Math.sin(lt * 7)) * 0.4, FZ + p * 1.5);
    fridge.setFace(true, { lid: 0.3, brow: 0.6, look: [-0.8, 0] });
    fridge.face.position.y = 3.3;
    fcase.position.set(fridge.g.position.x - 2.4, 0, fridge.g.position.z + 2.0); fcase.rotation.y = 0;
    mate.root.position.set(fridge.g.position.x - 5.0, 0, fridge.g.position.z + 3.6); mate.root.rotation.y = -1.2;
    mate.walk(lt, 1.2, 0.4);
    mate.face({ lid: 0.2, smile: true });
    cam([0.0, 6.6, 15.5], [0.0, 4.2, -2.0], 48);
    return { overlays: [card('FRIDGE', 'ALSO LEAVING', 'TIMES THIS WEEK: 0', 0.3)] };
  },
};
