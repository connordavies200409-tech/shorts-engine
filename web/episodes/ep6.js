import * as E from '../engine.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, peng, phone, fridge, fridgeGlow, sets, setInfo,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, makeFace } = E;

// ---------- bedroom at x = -300 ----------
const RX = -300;
const room = group(E.scene, [RX, 0, 0]); sets.bedroom = room;
setInfo.bedroom = { center: [RX, 0, 0], bg: '#d9cdee' };
const WINX = 7.2;
{
  const carpet = mesh(new THREE.PlaneGeometry(40, 40), '#9b8fb8', room, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); carpet.castShadow = false;
  mesh(new THREE.PlaneGeometry(40, 20), '#d9cdee', room, [0, 10, -6.2]).castShadow = false;
  mesh(new THREE.PlaneGeometry(30, 20), '#cfc2e6', room, [WINX + 0.05, 10, 0], [1, 1, 1], [0, -Math.PI / 2, 0]).castShadow = false;
  // bed
  mesh(rbox(5.2, 1.4, 9, 0.25), '#7a5236', room, [0, 0.7, -1.4]);
  mesh(rbox(5.4, 4.2, 0.5, 0.2), '#7a5236', room, [0, 2.1, -5.9]);
  mesh(rbox(4.9, 0.8, 8.6, 0.35), '#f7f4ee', room, [0, 1.75, -1.4]);
  mesh(rbox(3.2, 0.8, 1.6, 0.4), '#ffffff', room, [0, 2.5, -4.8]);
  // bedside table + water glass
  mesh(rbox(2.2, 2.2, 2.0, 0.15), '#a77a52', room, [3.9, 1.1, -4.4]);
  // window on the side wall
  const sky = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fb6ff'); gr.addColorStop(1, '#d6efff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; [[60, 80, 30], [90, 70, 36], [120, 82, 26], [190, 150, 22], [215, 145, 28]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#ffe36b'; g.beginPath(); g.arc(200, 50, 24, 0, 7); g.fill();
  });
  mesh(rbox(0.3, 4.4, 5.4, 0.1), '#ffffff', room, [WINX - 0.1, 6.2, -1.5]);
  mesh(new THREE.PlaneGeometry(4.8, 3.8), new THREE.MeshBasicMaterial({ map: sky }), room, [WINX - 0.27, 6.2, -1.5], [1, 1, 1], [0, -Math.PI / 2, 0]);
  mesh(rbox(0.12, 3.8, 0.12, 0.04), '#ffffff', room, [WINX - 0.3, 6.2, -1.5]);
  // poster
  mesh(new THREE.PlaneGeometry(2.4, 3.2), '#ff6f91', room, [-4, 7, -6.15]);
}
const glassCup = mesh(new THREE.CylinderGeometry(0.32, 0.27, 0.9, 20, 1, true), mat('#dff4ff', { transparent: true, opacity: 0.45, roughness: 0.05, side: THREE.DoubleSide }), room, [3.4, 2.65, -4.0]);
const duvet = mesh(rbox(5.0, 0.9, 6.2, 0.4), '#5f8fe0', room, [0, 2.75, -0.2]);
addExtra('duvet', duvet);

// alarm clock character
const clock = group(E.scene);
{
  mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.55, 32), '#e0342f', clock, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  mesh(new THREE.CircleGeometry(0.62, 32), '#ffffff', clock, [0, 0, 0.28]);
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.32, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d9b25a', { metalness: 0.6, roughness: 0.3 }), clock, [s * 0.45, 0.72, 0], [1, 1, 1], [0, 0, -s * 0.5]);
    mesh(cap(0.05, 0.35), '#333', clock, [s * 0.45, -0.75, 0], [1, 1, 1], [0, 0, s * 0.4]);
  }
  clock.userData.face = makeFace(clock, { pos: [0, 0.08, 0.3], eyeR: 0.17, gap: 0.22, lidColor: '#e0342f' });
}
addExtra('clock', clock, () => { clock.position.set(RX + 4.2, 3.05, -4.6); clock.rotation.set(0, -0.5, 0); clock.scale.setScalar(1); clock.userData.face.set({}); });

// padlock + chain on the fridge
const lock = group(fridge.g, [0, 0, 1.95]);
{
  for (let i = 0; i < 9; i++) mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16), mat('#9aa3ad', { metalness: 0.7, roughness: 0.35 }), lock, [-1.75 + i * 0.44, 2.3, 0], [1, 1, 1], [0, i % 2 ? Math.PI / 2 : 0, 0]);
  mesh(rbox(1.0, 0.85, 0.35, 0.12), mat('#e8b923', { metalness: 0.6, roughness: 0.3 }), lock, [0, 1.75, 0.15]);
  mesh(new THREE.TorusGeometry(0.3, 0.08, 10, 20, Math.PI), mat('#9aa3ad', { metalness: 0.7, roughness: 0.3 }), lock, [0, 2.15, 0.15]);
}
addExtra('lock', lock, () => { lock.scale.setScalar(1); });

// Gary's eyebrows + spare bed by the igloo
const garyBrows = group(peng.head);
for (const s of [-1, 1]) mesh(cap(0.04, 0.28), '#111111', garyBrows, [s * 0.3, 0.38, 0.72], [1, 1, 0.6], [0, 0, Math.PI / 2 + s * 0.08]);
addExtra('garyBrows', garyBrows);
const spareBed = group(E.scene, [290.3, 0, -8.5]);
mesh(rbox(3.2, 0.9, 5, 0.2), '#7a5236', spareBed, [0, 0.45, 0]);
mesh(rbox(3.0, 0.5, 4.8, 0.25), '#f7f4ee', spareBed, [0, 1.1, 0]);
mesh(rbox(2.0, 0.5, 1.0, 0.25), '#ffffff', spareBed, [0, 1.5, -1.8]);
mesh(rbox(3.1, 0.4, 3.0, 0.2), '#5f8fe0', spareBed, [0, 1.4, 0.8]);
mesh(rbox(1.3, 0.5, 0.1, 0.05), '#f2c230', spareBed, [0, 2.4, -2.45]);
addExtra('spareBed', spareBed);

// boarding pass screen
const passTex = () => {
  if (!passTex.t) passTex.t = canvasTex(300, 600, (g, w, h) => {
    g.fillStyle = '#123d8c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 24px Mont, sans-serif'; g.fillText('BOARDING PASS', w / 2, 60);
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(18, 90, w - 36, 470, 22); g.fill();
    g.fillStyle = '#111'; g.font = '900 54px Mont, sans-serif'; g.fillText('LHR', w / 2, 170);
    g.font = '900 34px Mont, sans-serif'; g.fillText('↓', w / 2, 215);
    g.fillStyle = '#123d8c'; g.font = '900 30px Mont, sans-serif'; g.fillText('ANTARCTICA', w / 2, 262);
    g.fillStyle = '#555'; g.font = '800 18px Mont, sans-serif'; g.fillText('SEAT 1A  •  ONE WAY', w / 2, 320);
    g.fillText('BOOKED 3:47 AM', w / 2, 352);
    g.fillStyle = '#111'; for (let i = 0; i < 30; i++) g.fillRect(40 + i * 7.4, 400, hash(i) > 0.5 ? 4 : 2, 120);
  });
  return passTex.t;
};

function bedStage(show = []) {
  stage({ set: 'bedroom', chars: [hero], show: ['duvet', ...show] });
  hero.root.position.set(RX, 2.75, 1.6); hero.root.rotation.x = -Math.PI / 2;
}

export const SHOTS = {
  wake(lt, d) {
    bedStage(['clock']);
    hero.face({ lid: lerp(1, 0.7, clamp(lt / 0.6)), brow: 1, frown: true });
    hero.head.rotation.z = Math.sin(lt * 1.2) * 0.08;
    cam([RX + 0.3, 8.6, 0.2 + lt * 0.2], [RX, 2.8, -3.9], 40);
    return { overlays: [card('HYDRATION', '2%', 'SEND HELP', 0.2)] };
  },
  brain(lt, d) {
    bedStage(['clock']);
    const r = easeOut(clamp(lt / 0.4));
    hero.arm(0, 2.6 * r, -0.5 * r); hero.arm(1, 2.6 * r, -0.5 * r);
    hero.face({ lid: 0.9, brow: 1, frown: true });
    cam([RX + 0.3, 7.6, -0.6], [RX, 2.8, -3.9], 40);
    return { overlays: [card('COMPLAINTS FILED', '1', 'BY: YOUR BRAIN', 0.15), sfx('*STAMP*', 520, 300, '#ff5a5a', d * 0.5, 76, 0.12)] };
  },
  alarm(lt, d) {
    bedStage(['clock']);
    clock.rotation.z = Math.sin(lt * 70) * 0.12; clock.position.y += Math.abs(Math.sin(lt * 35)) * 0.08;
    clock.userData.face.set({ lid: 0.05, brow: 0.6, open: 0.6 + Math.abs(Math.sin(lt * 20)) * 0.4 });
    cam([RX + 2.6, 4.0, -1.8], [RX + 4.2, 3.1, -4.6], 40);
    return { overlays: [sfx('RING RING RING', 360, 300, '#ffd23f', 0, 70, -0.06)], shake: Math.sin(lt * 60) * 0.04 };
  },
  throw(lt, d) {
    bedStage(['clock']);
    const p = clamp((lt - d * 0.25) / (d * 0.55));
    const from = new THREE.Vector3(RX + 4.2, 3.05, -4.6), to = new THREE.Vector3(RX + WINX + 2, 6.4, -1.5);
    const pos = from.clone().lerp(to, p); pos.y += Math.sin(p * Math.PI) * 2;
    clock.position.copy(pos); clock.rotation.set(p * 9, p * 6, 0); clock.visible = p < 0.97;
    clock.userData.face.set({ lid: 0.05, brow: 1, open: 0.9 });
    hero.arm(1, 1.6 + Math.sin(clamp(lt / (d * 0.3)) * Math.PI) * 0.8, 0.6);
    hero.face({ lid: 0.6, brow: -0.8, mouth: 0.4 });
    cam([RX - 1.0, 6.5, 4.5], [RX + 4.5, 4.4, -2.5], 44);
    return { overlays: [sfx('YEET', 360, 280, '#ff8a1f', d * 0.3, 110, -0.1), p > 0.95 ? sfx('*SMASH*', 560, 420, '#ffffff', d * 0.78, 66, 0.12) : null] };
  },
  comes_back(lt, d) {
    bedStage(['clock']);
    const p = easeOut(clamp(lt / (d * 0.4)));
    const from = new THREE.Vector3(RX + WINX + 2, 6.4, -1.5), to = new THREE.Vector3(RX + 4.2, 3.05, -4.6);
    clock.position.copy(from.clone().lerp(to, p)); clock.rotation.set(0, -0.5, 0);
    clock.rotation.z = p >= 1 ? Math.sin(lt * 70) * 0.15 : 0;
    clock.userData.face.set({ lid: 0.3, brow: -1, open: 0.7 + Math.abs(Math.sin(lt * 20)) * 0.3 });
    cam([RX + 2.4, 4.3, -1.2], [RX + 4.2, 3.3, -4.6], 42);
    return { overlays: [card('ALARM ANGER', '200%', 'IT REMEMBERS', 0.3), sfx('RIIING!', 380, 330, '#ff5a5a', 0.3, 90, -0.08)], shake: Math.sin(lt * 60) * 0.04 };
  },
  water(lt, d) {
    bedStage(['clock']);
    const r = easeOut(clamp(lt / (d * 0.45)));
    hero.arm(1, 1.3 * r, 1.1 * r);
    hero.face({ lid: 0.75, brow: 1, mouth: 0.3, look: [0.8, 0] });
    hero.head.rotation.y = 0;
    clock.userData.face.set({ lid: 0.5, brow: -0.8, frown: true, look: [-0.8, 0] });
    cam([RX + 0.9, 4.8, -0.6 - lt * 0.1], [RX + 3.3, 2.9, -4.0], 40);
    return { overlays: [lt > d * 0.6 ? card('WATER', '0 ML', 'PAST YOU DRANK IT', d * 0.6) : null] };
  },
  crawl(lt, d) {
    stage({ set: 'kitchen', chars: [hero] });
    const z = lerp(-3, 2.5, clamp(lt / d));
    hero.root.position.set(-1, 0.65, z - 5.5); hero.root.rotation.x = Math.PI / 2;
    const s = Math.sin(lt * 6);
    hero.arm(0, Math.PI - 0.3 + s * 0.4, 0.3); hero.arm(1, Math.PI - 0.3 - s * 0.4, 0.3);
    hero.legs[0].hip.rotation.z = s * 0.2; hero.legs[1].hip.rotation.z = s * 0.2;
    hero.head.rotation.x = -0.6;
    hero.face({ lid: 0.75, brow: 1, mouth: 0.4 });
    cam([0.6, 2.8, z + 8.5], [-1, 1.2, z - 2], 42);
    return { overlays: [card('DISTANCE', '4 METRES', 'ETA: 45 MINUTES', 0.15)] };
  },
  fridge_lock(lt, d) {
    stage({ chars: [], show: lt > d * 0.55 ? ['lock'] : [] });
    const eyes = backOut(clamp(lt / 0.3));
    fridge.setFace(true, { scale: eyes, lid: 0, brow: 1, look: [0, -0.8] });
    if (lt > d * 0.55) lock.scale.setScalar(backOut(clamp((lt - d * 0.55) / 0.25)));
    cam([5.0, 4.4, 6.2 - lt * 0.3], [5.0, 3.8, -2.8], 42);
    return { overlays: [lt > d * 0.55 ? card('FRIDGE', 'LOCKED', 'REASON: YOU', d * 0.55) : sfx('!!', 540, 280, '#ff5a5a', 0.1, 110, 0.1)] };
  },
  phone(lt, d) {
    stage({ chars: [hero], show: ['phone'] }); phone.setTex(passTex());
    hero.root.position.set(-1, 0.7, 2.5); hero.root.rotation.x = -Math.PI / 2;
    hero.arm(1, 1.4, -0.2);
    hero.face({ lid: 0.6, brow: 0.6, look: [0, 0.6] });
    phone.g.position.set(-0.9, 3.4, -0.6); phone.g.rotation.set(-0.95, 0.15, 0);
    cam([0.5, 7.5, 1.0], [-1, 0.8, -3], 42);
    return { overlays: [] };
  },
  flight(lt, d) {
    stage({ chars: [], show: ['phone'] }); phone.setTex(passTex());
    phone.g.position.set(-1, 4.2, 2.4); phone.g.rotation.set(0, 0, Math.sin(lt * 2) * 0.04);
    cam([-1, 4.2, 6.0 - lt * 0.3], [-1, 4.2, 2.4], 34);
    return { overlays: [sfx('WHAT', 360, 230, '#ff5a5a', 0.3, 100, -0.08)] };
  },
  gary(lt, d) {
    stage({ set: 'ice', chars: [], show: ['peng', 'garyBrows', 'spareBed'] });
    peng.root.position.set(293.6, 0, -4.8); peng.root.rotation.y = -0.35;
    peng.flip[1].f.rotation.set(0, 0, 1.2 + Math.sin(lt * 6) * 0.2);
    cam([292.4, 5.2, 5.5 - lt * 0.3], [291.6, 2.4, -6.5], 42);
    return { overlays: [{ type: 'snow' }, card('SPARE ROOM', 'READY', 'RENT: STILL 12 FISH', 0.2)] };
  },
};
