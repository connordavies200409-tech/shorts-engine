import * as E from '../engine.js';
import { garyBrows, kitchen, mateClose, lazyTex } from './kit.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, peng, phone, fridge, sets, setInfo, scene,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, makeFace, Character, allChars } = E;

const HX = 60;
// hungover you: vest and boxers (Steve has the jumper)
const hv = new Character({ sweater: '#f4f4f2', pants: '#2d4479', hair: '#5b3a22', drunk: true, hairCover: 1.32 });
allChars.push(hv);
// council worker
const council = new Character({ sweater: '#f1e31c', pants: '#2a3140', hair: '#3a2a1e', hairCover: 1.15, shoes: '#2a2a2e' });
allChars.push(council);
for (const y of [-0.7, -1.4]) mesh(rbox(2.09, 0.22, 1.29, 0.08), '#c9ccd1', council.torso, [0, y, 0]);
mesh(new THREE.SphereGeometry(1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', council.head, [0, 0.35, 0], [1, 0.8, 1]);
mesh(rbox(1.6, 0.1, 0.9, 0.04), '#ffffff', council.head, [0, 0.4, 0.9]);
const clip = group(council.arms[1].sh, [0, -1.9, 0.35]);
mesh(rbox(1.0, 1.4, 0.08, 0.04), '#7a5a3a', clip, [0, 0, 0], [1, 1, 1], [-0.5, 0, 0]);
mesh(rbox(0.8, 1.1, 0.03, 0.02), '#ffffff', clip, [0, -0.02, 0.06], [1, 1, 1], [-0.5, 0, 0]);

// kitchen table + chairs
const table = group(sets.kitchen, [-0.5, 0, 1.6]);
mesh(rbox(5.4, 0.3, 3.2, 0.1), '#c98f55', table, [0, 3.0, 0]);
for (const [x, z] of [[-2.3, -1.2], [2.3, -1.2], [-2.3, 1.2], [2.3, 1.2]]) mesh(rbox(0.3, 2.9, 0.3, 0.08), '#a9713f', table, [x, 1.45, z]);
for (const x of [-1.2, 1.4]) { mesh(rbox(1.7, 0.25, 1.6, 0.08), '#a9713f', table, [x, 1.85, -2.3]); mesh(rbox(1.7, 2.4, 0.22, 0.08), '#a9713f', table, [x, 3.0, -3.0]); for (const [dx, dz] of [[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]]) mesh(rbox(0.18, 1.8, 0.18, 0.05), '#8f5d30', table, [x + dx, 0.9, -2.3 + dz]); }
mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 16), '#e8eef2', table, [1.6, 3.45, -0.3]);   // mug
addExtra('table', table);

// Steve
const steve = group(scene);
{
  const or = '#ff7a1a';
  mesh(rbox(1.7, 0.18, 1.7, 0.06), or, steve, [0, 0.09, 0]);
  mesh(new THREE.CylinderGeometry(0.14, 0.72, 2.4, 24), or, steve, [0, 1.35, 0]);
  mesh(new THREE.CylinderGeometry(0.335, 0.455, 0.5, 24), '#ffffff', steve, [0, 1.55, 0]);
  steve.userData.face = makeFace(steve, { pos: [0, 1.52, 0.43], eyeR: 0.15, gap: 0.18, lidColor: '#ffffff' }); steve.userData.face.g.rotation.x = -0.24;
  const j = group(steve); steve.userData.jumper = j;
  mesh(new THREE.CylinderGeometry(0.58, 0.82, 0.75, 24), '#25252b', j, [0, 0.48, 0]);
  mesh(new THREE.TorusGeometry(0.56, 0.08, 8, 24), '#25252b', j, [0, 0.86, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  steve.userData.sleeves = [];
  for (const s of [-1, 1]) { const sh = group(j, [s * 0.72, 0.75, 0]); mesh(cap(0.17, 0.75), '#25252b', sh, [s * 0.1, -0.4, 0]); steve.userData.sleeves.push({ sh, s }); }
}
addExtra('steve', steve, () => { steve.position.set(0, 0, 0); steve.rotation.set(0, 0, 0); steve.scale.setScalar(1.6); steve.userData.jumper.visible = true; steve.userData.face.set({ lid: 0.15, smile: true }); steve.userData.sleeves.forEach(({ sh, s }) => sh.rotation.set(0, 0, s * 0.25)); });
const ring = group(scene);
mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 24), mat('#f2c230', { emissive: '#c99a10', emissiveIntensity: 0.4 }), ring, [0, 0, 0]);
mesh(new THREE.OctahedronGeometry(0.14), mat('#bfe9ff', { emissive: '#7cc8ff', emissiveIntensity: 0.8 }), ring, [0, 0.28, 0]);
addExtra('ring', ring);

// best man: bow tie + speech stuck to the freezer door
const bow = group(fridge.face, [0, -1.35, 0.1]);
for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(0.42, 0.75, 4), '#c8322a', bow, [s * 0.42, 0, 0], [1, 1, 0.5], [0, 0, s * Math.PI / 2]);
mesh(sph(0.18), '#a12620', bow, [0, 0, 0.05]);
addExtra('bow', bow);
const speechTex = canvasTex(256, 340, (g, w, h) => {
  g.fillStyle = '#fffdf2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#22223a'; g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.fillText('BEST MAN', w / 2, 44); g.fillText('SPEECH', w / 2, 78);
  g.fillStyle = '#6a6a8a'; for (let y = 110; y < h - 20; y += 22) g.fillRect(24, y, 150 + hash(y) * 58, 5);
});
const speech = group(fridge.g, [0.75, 6.95, 1.86]);
mesh(new THREE.PlaneGeometry(1.25, 1.65), new THREE.MeshBasicMaterial({ map: speechTex }), speech, [0, 0, 0], [1, 1, 1], [0, 0, -0.08]).castShadow = false;
mesh(sph(0.13), '#3b6fd8', speech, [0, 0.7, 0.04], [1, 1, 0.5]);
addExtra('speech', speech);

// doorway (daytime) for the council
const doorway = mesh(new THREE.PlaneGeometry(3.8, 8.0), new THREE.MeshBasicMaterial({ color: '#a9d4f2' }), sets.hall, [0, 4.0, -2.68]);
doorway.castShadow = false;
function doorOpen(a) {
  const d = sets.hallDoor; d.rotation.y = a * 1.6;
  d.position.set(-1.9 + 1.9 * Math.cos(a * 1.6), 0, -2.6 - 1.9 * Math.sin(a * 1.6));
}

// camera roll
const drawPair = (g, x, y, s) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#25252b'; g.fillRect(-30, 6, 28, 34); g.fillStyle = '#f1c9a0'; g.beginPath(); g.arc(-16, -6, 15, 0, 7); g.fill();
  g.fillStyle = '#5b3a22'; g.beginPath(); g.arc(-16, -10, 15, Math.PI, 0); g.fill();
  g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(18, -24); g.lineTo(34, 40); g.lineTo(2, 40); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.fillRect(9, 2, 18, 8);
  g.restore();
};
const rollTex = lazyTex((g, w, h) => {
  g.fillStyle = '#101014'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('LAST NIGHT', w / 2, 56);
  g.fillStyle = '#9a9aa8'; g.font = '800 20px Mont, sans-serif'; g.fillText('47 PHOTOS', w / 2, 88);
  const cols = ['#2b3a5a', '#4a2b4a', '#2b4a3a', '#5a3a2b', '#3a2b5a', '#2b4a5a'];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
    const x = 12 + c * 94, y = 112 + r * 96;
    g.fillStyle = cols[(r * 3 + c) % 6]; g.fillRect(x, y, 88, 90);
    drawPair(g, x + 44, y + 44, 0.95 + hash(r * 3 + c) * 0.3);
    if ((r * 3 + c) % 4 === 1) { g.fillStyle = '#ff4d6d'; g.font = '22px sans-serif'; g.fillText('♥', x + 72, y + 24); }
  }
});
const polaroid = (stamp) => ({ type: 'custom', draw: (ctx, age, gt, W, H) => {
  ctx.fillStyle = '#fbfaf4';
  ctx.fillRect(0, 0, W, 44); ctx.fillRect(0, 0, 44, H); ctx.fillRect(W - 44, 0, 44, H); ctx.fillRect(0, H - 240, W, 240);
  ctx.fillStyle = '#33333a'; ctx.font = '800 40px Mont, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(W / 2, H - 120); ctx.rotate(-0.03); ctx.fillText(stamp, 0, 0); ctx.restore();
  const f = 1 - clamp(age / 0.35); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
} });

function rough(c) { c.setBoxers(true); }

export const SHOTS = {
  wake(lt, d) {
    kitchen([hv], ['table', 'steve']);
    rough(hv);
    const p = clamp(lt / d);
    hv.root.position.set(lerp(-6.5, -3.2, p), 0, 4.6); hv.root.rotation.y = 1.3;
    hv.walk(lt, 0.8, 0.3); hv.head.rotation.x = 0.25;
    hv.arm(0, 2.4, -0.5, 0.3);
    hv.face({ lid: 0.85, brow: 1, frown: true });
    steve.position.set(0.9, 2.05, -0.7); steve.rotation.y = -0.5;
    cam([-1.2, 6.2, 19], [-1.2, 3.6, 0.5], 44);
    return { overlays: [card('HEAD', 'POUNDING', 'WHAT HAPPENED', 0.2)] };
  },
  cone(lt, d) {
    kitchen([hv], ['table', 'steve']);
    rough(hv);
    hv.root.position.set(-3.2, 0, 4.6); hv.root.rotation.y = 0.9;
    hv.face({ lid: lerp(0.85, 0.1, clamp((lt - 0.3) / 0.2)), brow: 1, mouth: 0.5, look: [0.8, 0] }); hv.head.rotation.y = 0.5;
    steve.position.set(0.9, 2.05, -0.7); steve.rotation.y = -0.5;
    steve.userData.face.set({ lid: 0.1, smile: true, look: [-0.8, 0.2] });
    steve.userData.sleeves[0].sh.rotation.z = -0.25 - Math.max(0, Math.sin(lt * 8)) * 1.6 * clamp((lt - d * 0.45) / 0.2);
    cam([-1.2, 6.0, 17 - lt * 0.5], [-0.9, 3.8, 0.6], 42);
    return { overlays: [{ type: 'qmarks', x: 130, y: 300, at: 0.4 }, card('AT THE TABLE', '1 CONE', 'ACTING NORMAL', d * 0.45)] };
  },
  jumper(lt, d) {
    kitchen([], ['table', 'steve']);
    steve.position.set(0.9, 2.05, -0.7); steve.rotation.y = -0.25;
    steve.userData.face.set({ lid: 0.3, smile: true, look: [0, 0] });
    steve.rotation.z = Math.sin(lt * 3) * 0.05;
    cam([0.3, 5.3, 7.6 - lt * 0.25], [0.9, 4.2, -0.7], 40);
    return { overlays: [card('JUMPER', 'YOURS', 'LOOKS BETTER ON HIM', 0.2)] };
  },
  mate(lt, d) {
    mateClose(lt, d, { brow: 0.3, lid: 0.3, x: 5.5, z: 3.0 });
    mate.face({ lid: 0.35, brow: 0.2, smile: lt > d * 0.7 });
    if (lt <= d * 0.7) mate.talk(lt, 11, 0.9);
    return { overlays: [bubble('HIS NAME IS STEVE', 360, 300, d * 0.3)] };
  },
  photos(lt, d) {
    stage({ chars: [], show: ['phone'] }); phone.setTex(rollTex());
    phone.g.position.set(-1, 4.75, 2.4); phone.g.rotation.set(0, 0, Math.sin(lt * 2) * 0.04);
    cam([-1, 4.75, 6.3 - lt * 0.3], [-1, 4.75, 2.4], 34);
    return { overlays: [lt > d * 0.55 ? sfx('ALL STEVE', 380, 1010, '#ff7a1a', d * 0.55, 84, -0.06) : null] };
  },
  knee(lt, d) {
    stage({ set: 'hall', chars: [hero], show: ['steve', 'ring'], dark: 0.3 }); doorOpen(0);
    hero.root.position.set(HX - 1.5, -1.75, 1.6); hero.root.rotation.y = Math.PI / 2 - 0.45;
    hero.legs[0].hip.rotation.x = -1.5; hero.legs[1].hip.rotation.x = 0.25;
    hero.arm(1, 1.35, -0.15); hero.arm(0, 0.5, 0.5);
    hero.face({ lid: 0.75, smile: true, brow: 0.6 });
    sway(hero, lt, 1.2);
    steve.position.set(HX + 1.7, 0, 1.4); steve.rotation.y = -Math.PI / 2 + 0.6; steve.scale.setScalar(1.8);
    steve.userData.jumper.visible = false;
    steve.userData.face.set({ lid: 0.05, brow: 0.8, look: [0, -0.2], open: 0.6 });
    ring.position.set(HX + 0.3, 2.6 + Math.sin(lt * 3) * 0.06, 2.0); ring.rotation.y = lt * 2; ring.scale.setScalar(1.7);
    cam([HX + 0.2, 3.9, 14.5 - lt * 0.3], [HX + 0.1, 2.3, 1.4], 42);
    return { overlays: [{ type: 'hearts', at: 0.4 }, polaroid('2:14 AM  ♥')] };
  },
  yes(lt, d) {
    stage({ set: 'hall', chars: [], show: ['steve', 'ring'], dark: 0.3 }); doorOpen(0);
    steve.position.set(HX, 0, 1.4); steve.scale.setScalar(1.9); steve.userData.jumper.visible = false;
    const hop = Math.abs(Math.sin(lt * 7)) * 0.5;
    steve.position.y = hop; steve.rotation.z = Math.sin(lt * 7) * 0.08;
    steve.userData.face.set({ lid: 0.5, smile: true, brow: 0.6 });
    ring.position.set(HX + 0.75, 2.2 + hop, 1.9); ring.scale.setScalar(1.5); ring.rotation.y = lt * 3;
    cam([HX + 0.2, 3.6, 10.5 - lt * 0.2], [HX, 2.4, 1.4], 40);
    return { overlays: [{ type: 'hearts', at: 0 }, card('STEVE', 'SAID YES', 'NO HESITATION', 0.15)] };
  },
  fridge(lt, d) {
    kitchen([], ['bow', 'speech']);
    fridge.setFace(true, { lid: 0.3, brow: 0.5, look: [0, 0.1] });
    fridge.face.position.y = 3.3 + Math.abs(Math.sin(lt * 5)) * 0.05;
    cam([4.4, 5.4, 9.8 - lt * 0.3], [5.0, 4.7, -2.8], 44);
    return { overlays: [card('BEST MAN', 'THE FRIDGE', 'SPEECH: 9 PAGES', 0.3)] };
  },
  council(lt, d) {
    const a = easeOut(clamp(lt / (d * 0.3)));
    stage({ set: 'hall', chars: [hv, council] }); doorOpen(a);
    rough(hv);
    council.root.position.set(HX, 0, -2.3); council.root.visible = a > 0.3;
    council.arm(1, 1.2, -0.1); council.face({ lid: 0.3, brow: -0.7 }); council.talk(lt, 9, 0.7);
    hv.root.position.set(HX + 3.8, 0, 0.8); hv.root.rotation.y = -1.9;
    hv.face({ lid: 0.3, brow: 1, mouth: 0.4, look: [-0.8, 0] }); hv.head.rotation.y = 0.5;
    hv.arm(0, 0.4, 0.3); hv.arm(1, 0.4, 0.3);
    cam([HX + 2.2, 5.8, 15], [HX + 1.8, 4.2, -1.0], 44);
    return { overlays: [lt > d * 0.45 ? card('THE COUNCIL', 'WANTS STEVE', 'MISSING SINCE FRIDAY', d * 0.45) : sfx('KNOCK KNOCK', 360, 330, '#ffffff', 0.1, 80, -0.06)] };
  },
  gary(lt, d) {
    stage({ set: 'ice', chars: [], show: ['peng', 'garyBrows', 'steve'] });
    peng.root.position.set(299.2, 0, 0); peng.root.rotation.y = 0.15;
    peng.head.rotation.y = Math.sin(lt * 0.9) * 0.2 + 0.2;
    steve.position.set(301.5, 0, 0); steve.rotation.y = -0.2; steve.scale.setScalar(1.45);
    steve.userData.face.set({ lid: 0.15, smile: true, look: [-0.6, 0.2] });
    steve.userData.sleeves[1].sh.rotation.z = 0.25 + Math.max(0, Math.sin(lt * 8)) * 1.5;
    cam([300.3, 4.2, 13.5 - lt * 0.35], [300.3, 2.4, 0], 40);
    return { overlays: [{ type: 'snow' }, card('RENT', '12 FISH', 'EACH. WEEKLY.', 0.3)] };
  },
};
