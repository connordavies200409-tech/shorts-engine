import * as E from '../engine.js';
import { mateClose } from './kit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, sets, setInfo,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, camera } = E;

// ---------- outside the front door (hall set, x = 60), at night ----------
const HX = 60;
setInfo.hall = { center: [HX, 0, 0], bg: '#1b2140', night: true };
const door = sets.hallDoor;               // local z = -2.6, front face at about -2.43
// cat flap on the door
const flap = group(door, [-0.7, 0.85, 0.19]);
mesh(rbox(1.25, 1.05, 0.08, 0.1), '#3a3a40', flap, [0, 0, 0]);
const flapLid = group(flap, [0, 0.45, 0.05]);
mesh(rbox(1.05, 0.9, 0.05, 0.08), mat('#c9d6e0', { transparent: true, opacity: 0.8 }), flapLid, [0, -0.45, 0]);
// porch lamp
mesh(rbox(0.6, 0.8, 0.4, 0.12), mat('#ffe7a0', { emissive: '#ffcf6a', emissiveIntensity: 1.2 }), sets.hall, [-3.2, 8.6, -2.7]);
const porch = new THREE.PointLight(0xffc979, 0, 22, 1.4); porch.position.set(HX - 2.5, 8.0, 0.5); E.scene.add(porch);

// keys: in your hand the whole time
const keys = group(hero.arms[0].sh, [0.05, -2.05, 0.2]);
mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20), mat('#d9b25a', { metalness: 0.7, roughness: 0.3 }), keys, [0, 0, 0]);
for (const r of [-0.4, 0.3]) {
  const k = group(keys, [0, -0.1, 0]); k.rotation.z = r;
  mesh(rbox(0.1, 0.55, 0.04, 0.02), mat('#d9b25a', { metalness: 0.7, roughness: 0.3 }), k, [0, -0.3, 0]);
}
addExtra('keys', keys, () => { keys.position.set(0.05, -2.05, 0.2); keys.scale.setScalar(1); });
const keysBig = keys.clone(); E.scene.add(keysBig); addExtra('keysBig', keysBig);
// the chip
const chip = mesh(rbox(0.16, 0.75, 0.16, 0.06), '#f3cc5a', E.scene);
addExtra('chip', chip, () => { if (chip.parent !== E.scene) E.scene.add(chip); chip.rotation.set(0, 0, 0); chip.scale.setScalar(1); });

// ---------- inside the hallway (x = 120) ----------
const IX = 120;
const inside = group(E.scene, [IX, 0, 0]); sets.inside = inside;
setInfo.inside = { center: [IX, 0, 0], bg: '#e7d3b4' };
{
  const fl = mesh(new THREE.PlaneGeometry(40, 40), '#9c6b45', inside, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); fl.castShadow = false;
  mesh(new THREE.PlaneGeometry(40, 30), '#e7d3b4', inside, [0, 15, -3.2]).castShadow = false;
  mesh(rbox(4.6, 8.6, 0.3, 0.12), '#ffffff', inside, [0, 4.3, -3.1]);
  mesh(rbox(3.8, 8.0, 0.3, 0.12), '#7a3f24', inside, [0, 4.0, -2.9]);
  mesh(rbox(1.25, 1.05, 0.08, 0.1), '#3a3a40', inside, [0.7, 0.85, -2.72]);
  mesh(sph(0.22), mat('#f2c230', { metalness: 0.6, roughness: 0.3 }), inside, [-1.4, 4.0, -2.7]);
  // coat rack + runner rug
  mesh(rbox(3.2, 0.1, 6, 0.05), '#b64949', inside, [0, 0.05, 1.0]);
  mesh(cap(0.6, 2.0), '#3a5a8a', inside, [3.8, 5.0, -2.7]);
  mesh(cap(0.55, 1.8), '#d86b2b', inside, [4.9, 5.1, -2.7]);
}

function outside(chars = [hero], show = []) {
  stage({ set: 'hall', chars, show: ['keys', ...show], dark: 0.4 });
  porch.intensity = 26;
  flapLid.rotation.x = 0;
}
function hidePorch() { porch.intensity = 0; }

// draw a red "replay" circle around the hand
const handScreen = () => {
  camera.updateMatrixWorld(); const v = new THREE.Vector3(); hero.arms[0].hand.getWorldPosition(v); v.project(camera);
  return [(v.x + 1) / 2 * 720, (1 - v.y) / 2 * 1280];
};

function arrivePose(lt, d, p) {
  hero.root.position.set(HX + lerp(-6, -1.2, easeOut(p)), 0, lerp(4, 1.0, easeOut(p)));
  hero.root.rotation.y = Math.PI - 0.5 * (1 - p);
  hero.walk(lt, 1.2, 0.45 * (1 - p));
  sway(hero, lt, 2.2);
  hero.arm(0, 0.25, 0.25);
  hero.face({ lid: 0.6, mouth: 0.3, brow: 0.3 });
}

export const SHOTS = {
  arrive(lt, d) {
    outside();
    arrivePose(lt, d, clamp(lt / (d * 0.85)));
    cam([HX + 2.5, 6.0, 15.5], [HX - 1.0, 4.0, -1.0], 44);
    return { overlays: [card('TIME', '3:12 AM', 'KEYS: ???', 0.2)] };
  },
  pockets(lt, d) {
    outside([hero], lt > d * 0.6 ? ['chip'] : []);
    hero.root.position.set(HX - 1.2, 0, 1.4); hero.root.rotation.y = 0.15;
    sway(hero, lt, 1.4);
    hero.arm(0, 0.35, 0.3);
    const pat = Math.abs(Math.sin(lt * 9));
    if (lt < d * 0.6) { hero.arm(1, 0.25 + pat * 0.3, -0.25); hero.face({ lid: 0.5, brow: 0.8, mouth: 0.3, look: [0.3, -0.8] }); hero.head.rotation.x = 0.3; }
    else {
      hero.arm(1, 1.7, -0.2);
      chip.position.set(HX - 0.45, 4.4, 3.5); chip.rotation.set(0, 0, 0.3);
      hero.face({ lid: 0.3, brow: 0.6, mouth: 0.5, look: [0.4, -0.2] });
    }
    cam([HX - 1.0, 5.4, 10.5 - lt * 0.3], [HX - 1.1, 4.4, 1.2], 40);
    return { overlays: [card('POCKETS CHECKED', String(Math.min(14, 1 + Math.floor(lt * 7))), lt > d * 0.6 ? 'FOUND: 1 CHIP' : 'KEYS FOUND: 0', 0.1)] };
  },
  chip(lt, d) {
    outside([hero], ['chip']);
    hero.root.position.set(HX + 2.5, 0, -0.3); hero.root.rotation.y = Math.PI;
    hero.face({ lid: 0.55, brow: -0.6, mouth: 0.2, look: [0.6, 0] });
    const poke = Math.max(0, Math.sin(lt * 7));
    hero.arm(1, 1.45 + poke * 0.1, -0.15);
    hero.arms[1].sh.add(chip); chip.position.set(0, -2.15, 0.15 + poke * 0.1); chip.rotation.set(Math.PI / 2, 0, 0);
    chip.scale.setScalar(lt > d * 0.55 ? 1.0 : 1.8);
    cam([HX - 1.6, 5.6, 8.5], [HX + 1.5, 4.0, -1.6], 40);
    return { overlays: [lt > d * 0.55 ? sfx('*SNAP*', 470, 300, '#ffd23f', d * 0.55, 84, 0.1) : null, card('LOCK', 'NOT OPEN', 'CHIP: 0  DOOR: 1', 0.3)] };
  },
  bell(lt, d) {
    outside();
    hero.root.position.set(HX + 2.2, 0, 0.6); hero.root.rotation.y = Math.PI - 0.35;
    const press = clamp((lt - d * 0.15) / 0.3);
    hero.arm(1, 1.4 * easeOut(press), -0.3);
    hero.arm(0, 0.3, 0.25);
    hero.face({ lid: 0.55, smile: true });
    sway(hero, lt, 1);
    cam([HX + 5.6, 5.8, 9.5], [HX + 1.8, 4.2, -1.8], 42);
    return { overlays: [lt > d * 0.35 ? sfx('DING DONG', 380, 260, '#ff8a1f', d * 0.35, 90, -0.06) : null] };
  },
  rude(lt, d) {
    outside();
    hero.root.position.set(HX + 1.0, 0, 0.9); hero.root.rotation.y = 0.15;
    hero.arm(0, 1.1, -0.9, 0.4); hero.arm(1, 1.1, -0.9, -0.4);
    hero.face({ lid: 0.6, brow: -0.9, frown: true, look: [-0.3, 0] });
    hero.head.rotation.z = 0.08;
    cam([HX + 1.1, 5.0, 9.0 - lt * 0.25], [HX + 1.0, 4.3, 0.9], 40);
    return { overlays: [card('WAITING FOR', 'YOU', '20 MINUTES AND COUNTING', 0.15), sfx('RUDE.', 520, 360, '#ffffff', d * 0.4, 90, 0.1)] };
  },
  catflap(lt, d) {
    outside();
    const p = easeOut(clamp(lt / (d * 0.8)));
    // drop to the floor and dive head first at the flap
    hero.root.position.set(HX - 0.7, lerp(0, 0.75, p), lerp(2.2, 0.6, p));
    hero.root.rotation.set(lerp(0, -Math.PI / 2, p), 0, 0);
    hero.root.rotation.y = 0;
    hero.arm(0, lerp(0.3, Math.PI, p), 0.1); hero.arm(1, lerp(0.3, Math.PI, p), 0.1);
    flapLid.rotation.x = -p * 0.8;
    hero.face({ lid: 0.4, brow: -0.6, mouth: 0.1, frown: true });
    cam([HX + 4.5, 4.4, 9.5], [HX - 0.7, 2.0, -0.5], 44);
    return { overlays: [card('PLAN', 'CAT FLAP', 'YOU ARE 6 FOOT', 0.2)] };
  },
  stuck(lt, d) {
    outside();
    hero.root.position.set(HX - 0.7, 0.75, 0.15);
    hero.root.rotation.set(-Math.PI / 2, 0, 0);
    hero.arm(0, Math.PI, 0.1); hero.arm(1, Math.PI, 0.1);
    const k = Math.sin(lt * 13);
    hero.legs[0].hip.rotation.x = k * 0.5; hero.legs[1].hip.rotation.x = -k * 0.5;
    hero.root.position.x += Math.sin(lt * 26) * 0.04;
    flapLid.rotation.x = -0.8;
    cam([HX + 3.2, 3.6, 7.6 - lt * 0.2], [HX - 0.7, 1.4, -1.0], 42);
    return { overlays: [card('PROGRESS', '50%', 'STATUS: STUCK', 0.15), sfx('*WIGGLE*', 520, 330, '#ffffff', 0.4, 66, 0.1)] };
  },
  mate_open(lt, d) {
    stage({ set: 'inside', chars: [hero, mate] });
    // you, poking out of the flap on the inside
    hero.root.position.set(IX + 0.7, 0.8, -5.0);
    hero.root.rotation.set(Math.PI / 2, 0, 0);
    hero.head.rotation.x = -1.0;
    hero.arm(0, Math.PI - 0.3, 0.25); hero.arm(1, Math.PI - 0.3, 0.25);
    hero.face({ lid: 0.5, smile: true, look: [0.4, 0.8] });
    const p = easeOut(clamp(lt / (d * 0.7)));
    mate.root.position.set(IX + lerp(-6, -1.8, p), 0, 1.6); mate.root.rotation.y = lerp(1.6, 0.9, p);
    mate.walk(lt, 1.3, 0.45 * (1 - p));
    mate.face({ lid: 0.1, brow: 0.7, mouth: 0.5 * p, look: [0.4, -0.8] });
    mate.head.rotation.x = 0.35 * p;
    cam([IX - 0.6, 5.2, 13.0], [IX - 0.3, 2.8, -1.0], 42);
    return { overlays: [] };
  },
  mate_ask(lt, d) {
    mateClose(lt, d, { set: 'inside', brow: -0.9, lid: 0.12, x: IX - 1.8, z: 1.6 });
    mate.head.rotation.x = 0.25;
    return { overlays: [sfx('?!', 560, 250, '#ffd23f', 0.05, 110, 0.12)] };
  },
  keys(lt, d) {
    stage({ set: 'inside', chars: [hero], show: ['keysBig'] });
    hero.root.position.set(IX + 0.7, 0.8, -5.0);
    hero.root.rotation.set(Math.PI / 2, 0, 0);
    hero.head.rotation.x = -1.0;
    hero.arm(1, Math.PI - 0.3, 0.25);
    const r = easeOut(clamp(lt / 0.5));
    hero.arm(0, Math.PI - 0.5, -0.35 * r);
    keysBig.position.set(IX - 0.1, 2.3 + r * 0.6, 2.0); keysBig.scale.setScalar(2.2); keysBig.rotation.set(0, 0, Math.sin(lt * 6) * 0.3);
    hero.face({ lid: 0.2, brow: 0.9, mouth: 0.6, look: [-0.2, 0.9] });
    cam([IX - 0.2, 4.2, 9.0 - lt * 0.3], [IX + 0.4, 1.4, 0.0], 40);
    return { overlays: [lt > 0.4 ? sfx('*JINGLE*', 520, 300, '#ffd23f', 0.4, 76, 0.1) : null, card('KEYS', 'FOUND', 'LOCATION: YOUR HAND', 0.6)] };
  },
  whole_time(lt, d) {
    // replay of the walk up, keys circled
    outside();
    const p = clamp(lt / (d * 0.8));
    arrivePose(lt, d, p);
    cam([HX + 2.5, 6.0, 15.5], [HX - 1.0, 4.0, -1.0], 44);
    const [hx, hy] = handScreen();
    const circle = { type: 'custom', draw: (ctx, age) => {
      if (age < 0.4) return;
      const a = clamp((age - 0.4) / 0.4);
      ctx.save(); ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 10; ctx.beginPath();
      ctx.ellipse(hx, hy, 70, 60, 0, -Math.PI / 2, -Math.PI / 2 + a * Math.PI * 2); ctx.stroke(); ctx.restore();
    } };
    const tint = { type: 'custom', draw: (ctx) => { ctx.fillStyle = 'rgba(40,20,0,0.18)'; ctx.fillRect(0, 0, 720, 1280); } };
    return { overlays: [tint, circle, sfx('REPLAY', 250, 330, '#ff2d2d', 0, 64, -0.08), card('KEYS', 'IN HAND', 'THE WHOLE TIME', 0.9)] };
  },
};
