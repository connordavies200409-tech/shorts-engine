import * as E from '../engine.js';
import { kitchen, fridgeTalk } from './kit.js';
import { LX, loungeStage, sitOnSofa } from './lounge.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, fridge, sets, scene,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

// sink + tap on the worktop, and the glass of water
const SX = -3.4, SY = 3.53, SZ = -4.5;
const sink = group(sets.kitchen, [SX, SY, SZ]);
mesh(rbox(2.4, 0.12, 1.7, 0.05), '#c9ccd1', sink, [0, 0.03, 0]);
mesh(rbox(1.9, 0.1, 1.2, 0.05), '#8f959c', sink, [0, 0.06, 0.05]);
mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.3, 12), '#dfe3e8', sink, [0, 0.7, -0.6]);
mesh(cap(0.08, 0.7), '#dfe3e8', sink, [0, 1.35, -0.2], [1, 1, 1], [Math.PI / 2, 0, 0]);
const stream = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8), mat('#8fd0ff', { transparent: true, opacity: 0.8 }), sink, [0, 0.82, 0.2]);
const glass = group(scene);
mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.95, 20, 1, true), mat('#dff4ff', { transparent: true, opacity: 0.45, side: THREE.DoubleSide }), glass, [0, 0.48, 0]).castShadow = false;
const water = mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.7, 20), mat('#6cc4ff', { transparent: true, opacity: 0.85 }), glass, [0, 0.38, 0]);
addExtra('glass', glass, () => { glass.scale.setScalar(1.25); water.scale.y = 1; water.position.y = 0.38; });
function kk(...a) { kitchen(...a); stream.visible = false; }
const GLASS_AT = [SX, SY + 0.1, SZ + 0.3];

const bulb = (at, on = true) => ({ type: 'custom', draw: (ctx, age) => {
  const k = backOut(clamp((age - at) / 0.25)); if (k <= 0) return;
  ctx.save(); ctx.translate(540, 300); ctx.scale(k, k); ctx.rotate(0.15);
  if (on) { ctx.strokeStyle = '#ffe94a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 78, Math.sin(a) * 78 - 14); ctx.lineTo(Math.cos(a) * 104, Math.sin(a) * 104 - 14); ctx.stroke(); } }
  ctx.fillStyle = on ? '#ffe94a' : '#6d7078'; ctx.strokeStyle = '#0b0b0b'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, -14, 56, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b9bcc4'; ctx.beginPath(); ctx.roundRect(-26, 34, 52, 42, 8); ctx.fill(); ctx.stroke();
  ctx.restore();
} });

// the walk into the kitchen (used at the start, and again at the end so the video loops)
function walkIn(lt, d, { speed = 1, point = false } = {}) {
  kk([hero]);
  const p = clamp(lt / d);
  hero.root.position.set(lerp(-5.2, -1.6, p), 0, 1.6); hero.root.rotation.y = 1.15;
  hero.walk(lt, 1.3 * speed, 0.5); hero.torso.rotation.x = 0.08;
  if (point) hero.arm(1, 2.7, 0.15);
  hero.face({ lid: 0.6, brow: -0.5, mouth: 0.1, smile: point });
  cam([-2.6, 5.4, 15], [-2.8, 4.0, 0.6], 42);
}
function blank(lt, d) {
  kk([hero]);
  hero.root.position.set(-1.6, 0, 1.6); hero.root.rotation.y = lerp(1.15, 0, easeOut(clamp(lt / 0.5)));
  hero.head.rotation.y = Math.sin(lt * 1.8) * 0.5;
  hero.face({ lid: 0.55, brow: 0.9, mouth: 0.25, look: [Math.sin(lt * 1.8) * 0.8, 0.2] });
  cam([-1.5, 5.3, 11.6 - lt * 0.3], [-1.6, 4.4, 1.6], 40);
}
function think(lt, x = 0) {
  loungeStage([hero], [], { t: lt, tv: 0.6 });
  sitOnSofa(hero, x);
}

export const SHOTS = {
  walk_in(lt, d) {
    walkIn(lt, d);
    return { overlays: [card('MISSION', '???', 'IT FELT IMPORTANT', 0.3)] };
  },
  why(lt, d) {
    blank(lt, d);
    return { overlays: [{ type: 'qmarks', x: 480, y: 320, at: 0.25 }] };
  },
  back(lt, d) {
    think(lt);
    hero.arm(1, 2.2, -0.5, -0.2); hero.head.rotation.z = 0.12; hero.head.rotation.x = 0.1;
    hero.face({ lid: 0.6, brow: -0.8, mouth: 0.05, look: [0.5, 0.6] });
    cam([LX + 0.6, 4.8, 12 - lt * 0.4], [LX, 4.0, -2.2], 42);
    return { overlays: [card('RETRACING', 'STEPS', 'SOFA: CHECKED', 0.3)] };
  },
  got_it(lt, d) {
    think(lt);
    hero.arm(1, 2.9, 0.2); hero.body.position.y = 5.55 + Math.abs(Math.sin(lt * 9)) * 0.12;
    hero.face({ lid: 0.2, brow: 0.8, smile: true });
    cam([LX + 0.4, 4.9, 9.5], [LX, 4.5, -2.2], 42);
    return { overlays: [bulb(0), sfx('GOT IT!', 240, 320, '#ffe94a', 0.1, 84, -0.08)] };
  },
  walk_in2(lt, d) {
    walkIn(lt, d, { speed: 1.4, point: true });
    return { overlays: [bulb(-1), card('CONFIDENCE', '100%', 'NOTHING CAN GO WRONG', 0.2)] };
  },
  gone(lt, d) {
    kk([hero]);
    hero.root.position.set(-1.6, 0, 1.6); hero.root.rotation.y = 0.3;
    hero.arm(1, 2.7 - easeOut(clamp(lt / 0.5)) * 2.5, 0.15);
    hero.face({ lid: 0.5, brow: 1, mouth: 0.3 });
    cam([-1.5, 5.3, 12], [-1.6, 4.4, 1.6], 40);
    return { overlays: [bulb(-1, false), card('MEMORY', '0 KB', 'FILE NOT FOUND', 0.25)] };
  },
  loop(lt, d) {
    const n = 6, seg = Math.min(n - 1, Math.floor(lt / (d / n))), t = lt - seg * d / n, sd = d / n;
    if (seg % 2 === 0) { think(t); hero.arm(1, 2.9, 0.2); hero.face({ lid: 0.2, brow: 0.8, smile: true }); cam([LX + 0.4, 4.9, 10.5], [LX, 4.4, -2.2], 42); }
    else { walkIn(t, sd, { speed: 2.2, point: t < sd * 0.6 }); if (t > sd * 0.6) hero.face({ lid: 0.5, brow: 1, mouth: 0.3 }); }
    return { overlays: [seg % 2 === 0 ? bulb(seg * sd) : (t > sd * 0.6 ? bulb(-1, false) : bulb(-1)), card('ATTEMPT', String(Math.min(11, 3 + Math.floor(lt / d * 9))) + ' / 11', 'SAME RESULT', 0)] };
  },
  fridge(lt, d) {
    kk([]);
    fridgeTalk(lt, d, { brow: -0.7, lid: 0.5 });
    cam([4.6, 4.4, 7.0 - lt * 0.2], [5.0, 3.9, -2.8], 44);
    return { overlays: [bubble('MATE. WATER.', 360, 300, 0.2), card('TIMES THIS WEEK', '11', 'ALL TODAY', 0.5)] };
  },
  water(lt, d) {
    kk([hero], ['glass']);
    const leave = clamp((lt - d * 0.5) / (d * 0.5));
    glass.position.set(...GLASS_AT);
    const fill = clamp(lt / (d * 0.4));
    water.scale.y = Math.max(0.05, fill); water.position.y = 0.05 + 0.33 * fill;
    stream.visible = fill < 1;
    hero.root.position.set(SX + 1.9 + leave * 4.5, 0, SZ + 2.6 + leave * 1.5); hero.root.rotation.y = leave > 0 ? 1.3 : Math.PI + 0.5;
    if (leave > 0) hero.walk(lt, 1.4, 0.5); else hero.arm(0, 1.3, 0.3);
    hero.face({ lid: 0.6, smile: true });
    cam([SX + 1.2, 6.2, SZ + 11], [SX + 0.8, 4.2, SZ + 0.5], 42);
    return { overlays: [fill >= 1 && leave < 0.3 ? card('WATER', 'POURED', 'FINALLY', d * 0.4) : null] };
  },
  left(lt, d) {
    if (lt < d * 0.5) {
      think(lt);
      const r = easeOut(clamp(lt / 0.4));
      hero.arm(1, 1.3 * r, -0.2); hero.head.rotation.x = 0.3;
      hero.face({ lid: 0.3, brow: 1, mouth: 0.3, look: [0.3, -0.8] });
      cam([LX + 0.5, 4.8, 9.5], [LX, 4.0, -2.2], 42);
      return { overlays: [sfx('...', 520, 320, '#ffffff', 0.3, 110, 0.05)] };
    }
    kk([], ['glass']);
    glass.position.set(...GLASS_AT);
    cam([SX + 0.3, SY + 1.3, SZ + 4.6 - (lt - d * 0.5) * 0.4], [SX, SY + 0.7, SZ + 0.3], 40);
    return { overlays: [card('WATER', 'STILL HERE', 'ROOM TEMPERATURE', d * 0.5 + 0.15)] };
  },
  again(lt, d) {
    walkIn(lt, d);
    return { overlays: [card('ATTEMPT', '12', 'IT FELT IMPORTANT', 0.2)] };
  },
  why2(lt, d) {
    blank(lt, d);
    return { overlays: [{ type: 'qmarks', x: 480, y: 320, at: 0.25 }] };
  },
};
