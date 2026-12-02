import * as E from '../engine.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, fridge, fridgeGlow, sets,
  mesh, mat, sph, rbox, cap, group, makeFace, addExtra } = E;

// fridge front plane is at world z = -2.9; shelves at y 1.6 / 3.2 / 4.8
const SHELF_Y = 3.24, FZ = -2.55;

// cheese wedge with a face
const cheese = new THREE.Group(); E.scene.add(cheese);
{
  const tl = Math.PI / 2.6;
  const w = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.8, 32, 1, false, 0, tl), mat('#ffcf3f', { roughness: 0.5 }), cheese, [0, 0.4, 0], [1, 1, 1], [0, -tl / 2, 0]);
  w.position.z = -0.75;
  for (let i = 0; i < 6; i++) mesh(sph(0.09 + hash(i) * 0.07), '#c98d10', cheese, [(hash(i + 3) - 0.5) * 0.62, 0.12 + hash(i + 5) * 0.6, 0.27], [1, 1, 0.25]);
  cheese.userData.face = makeFace(cheese, { pos: [0, 0.5, 0.27], eyeR: 0.1, gap: 0.14, lidColor: '#ffcf3f' });
  cheese.scale.setScalar(1.15);
}
addExtra('cheese', cheese, () => { cheese.position.set(4.3, SHELF_Y, FZ); cheese.rotation.set(0, 0.45, 0); cheese.userData.face.set({}); });

// yoghurt pot with a face
const yog = new THREE.Group(); E.scene.add(yog);
{
  mesh(new THREE.CylinderGeometry(0.55, 0.45, 1.25, 32), '#ffffff', yog, [0, 0.63, 0]);
  mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.5, 32), '#ff8fb3', yog, [0, 0.55, 0]);
  mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 32), mat('#c9ced6', { metalness: 0.7, roughness: 0.3 }), yog, [0, 1.28, 0]);
  yog.userData.face = makeFace(yog, { pos: [0, 0.82, 0.5], eyeR: 0.13, gap: 0.17, lidColor: '#ffffff' });
}
addExtra('yog', yog, () => { yog.position.set(5.75, SHELF_Y, FZ); yog.rotation.set(0, 0, 0); yog.userData.face.set({}); });

// bread slice held in hero's left hand
const bread = new THREE.Group(); hero.arms[1].sh.add(bread);
{
  mesh(rbox(1.5, 1.6, 0.22, 0.1), '#a8682e', bread, [0, 0, 0]);
  mesh(rbox(1.32, 1.42, 0.26, 0.1), '#f0d39b', bread, [0, -0.02, 0]);
  mesh(sph(0.75, 24, 12), '#a8682e', bread, [0, 0.62, 0], [1, 0.5, 0.15]);
  mesh(sph(0.66, 24, 12), '#f0d39b', bread, [0, 0.6, 0.01], [1, 0.45, 0.2]);
}
addExtra('bread', bread, () => { bread.position.set(0, -2.15, 0.35); bread.rotation.set(1.4, 0, 0); });

const interior = (lt, extra = 0) => {
  fridge.open(1); fridgeGlow.position.set(5, 4, -0.5); fridgeGlow.intensity = 26;
};

export const SHOTS = {
  open_fridge(lt, d) {
    stage({ chars: [hero], show: ['cheese', 'yog'], dark: 0.55 });
    const op = easeOut(clamp((lt - 0.5) / 0.8));
    fridge.open(op); fridgeGlow.position.set(5, 4, -0.5); fridgeGlow.intensity = op * 34;
    hero.root.position.set(4.6, 0, 1.6); hero.root.rotation.y = Math.PI + 0.15;
    hero.arm(0, 1.3 * (1 - op * 0.6), 0.1);
    sway(hero, lt, 0.8);
    cam([1.2, 6.8, 8.6 - lt * 0.3], [4.6, 4.0, -2.5], 42);
    return { overlays: [] };
  },
  staring(lt, d) {
    stage({ chars: [hero], dark: 0.6 });
    fridgeGlow.position.set(4.6, 5, -0.5); fridgeGlow.intensity = 34; fridge.open(1);
    hero.root.position.set(4.6, 0, 1.6); hero.root.rotation.y = 0;
    hero.root.rotation.y = Math.PI;
    hero.root.rotation.y = 0; // face the camera (we are "inside" the fridge looking out)
    hero.root.position.set(4.6, 0, 1.0);
    hero.face({ lid: 0.3, mouth: 0.55, brow: 0.1, look: [0, 0.1] });
    hero.head.rotation.z = Math.sin(lt * 0.8) * 0.06;
    cam([4.6, 5.3, 6.2 - lt * 0.35], [4.6, 5.2, 1.0], 40);
    return { overlays: [card('STARING TIME', '45:00', 'BLINKS: 0', 0.2)] };
  },
  cheese_talk(lt, d) {
    stage({ chars: [], show: ['cheese', 'yog'] }); interior(lt);
    cheese.userData.face.set({ scale: backOut(clamp(lt / 0.3)), lid: lerp(0.95, 0.15, clamp(lt / 0.3)), open: 0.2 + Math.abs(Math.sin(lt * 9)) * 0.5 });
    yog.userData.face.set({ scale: 0.001 });
    cam([4.9, 4.7, 0.9 - lt * 0.3], [4.4, 3.7, FZ], 40);
    return { overlays: [sfx('*SQUEAK*', 520, 280, '#ffd23f', 0.2, 64, 0.1)] };
  },
  cheese_insult(lt, d) {
    stage({ chars: [], show: ['cheese', 'yog'] }); interior(lt);
    cheese.userData.face.set({ lid: 0.4, brow: -0.6, open: 0.2 + Math.abs(Math.sin(lt * 10)) * 0.6 });
    yog.userData.face.set({ scale: 0.001 });
    cam([4.7, 4.5, 0.5], [4.35, 3.75, FZ], 38);
    return { overlays: [bubble('YOU LOOK TERRIBLE.', 360, 330, 0.15)] };
  },
  agree(lt, d) {
    stage({ chars: [hero], dark: 0.6 }); fridge.open(1); fridgeGlow.position.set(4.6, 5, -0.5); fridgeGlow.intensity = 34;
    hero.root.position.set(4.6, 0, 1.0);
    hero.head.rotation.x = Math.max(0, Math.sin(lt * 5)) * 0.25;
    hero.face({ lid: 0.45, mouth: 0.1, brow: 0.7, frown: true });
    cam([4.6, 5.3, 6.0], [4.6, 5.1, 1.0], 40);
    return { overlays: [card('AGREEING WITH CHEESE', '100%', 'NO NOTES', 0.3)] };
  },
  cheese_point(lt, d) {
    stage({ chars: [], show: ['cheese', 'yog'] }); interior(lt);
    const look = lt > d * 0.4 ? 1 : 0;
    cheese.userData.face.set({ lid: 0.3, brow: 0.2, look: [look, 0], open: 0.2 + Math.abs(Math.sin(lt * 9)) * 0.5 });
    cheese.rotation.y = 0.45 + look * 0.3;
    yog.userData.face.set({ scale: look ? backOut(clamp((lt - d * 0.4) / 0.3)) : 0.001, lid: 0.2, brow: 0.5, look: [-1, 0] });
    cam([5.0, 3.95, 0.9], [5.0, 3.75, FZ], 40);
    return { overlays: [lt > d * 0.4 ? sfx('?!', 560, 300, '#ff8fb3', d * 0.4, 90, 0.1) : null] };
  },
  yoghurt_mad(lt, d) {
    stage({ chars: [], show: ['cheese', 'yog'] }); interior(lt);
    yog.userData.face.set({ lid: 0.4, brow: -1, open: 0.3 + Math.abs(Math.sin(lt * 12)) * 0.6 });
    yog.position.x += Math.sin(lt * 60) * 0.03;
    yog.rotation.z = Math.sin(lt * 50) * 0.04;
    cheese.userData.face.set({ lid: 0.1, brow: 0.8, look: [1, 0] });
    cam([5.6, 3.95, 0.5 - lt * 0.2], [5.7, 3.85, FZ], 38);
    return { overlays: [card('YOGHURT ANGER', '100%', 'FULL FAT', 0.1), sfx('GRRR', 540, 300, '#ff5a5a', 0.2, 84, 0.1)] };
  },
  fight(lt, d) {
    stage({ chars: [], show: ['cheese', 'yog'] }); interior(lt);
    const hit = Math.abs(Math.sin(lt * Math.PI / 0.35));
    cheese.position.x = 4.3 + hit * 0.45; yog.position.x = 5.75 - hit * 0.45;
    cheese.rotation.z = -hit * 0.25; yog.rotation.z = hit * 0.25;
    cheese.position.y = SHELF_Y + hit * 0.25; yog.position.y = SHELF_Y + (1 - hit) * 0.2;
    cheese.userData.face.set({ lid: 0.3, brow: -1, open: 0.8, look: [1, 0] });
    yog.userData.face.set({ lid: 0.3, brow: -1, open: 0.8, look: [-1, 0] });
    const sh = Math.sin(lt * 70) * 0.06 * hit;
    cam([5.0 + sh, 3.95, 1.1], [5.0, 3.75, FZ], 42);
    const words = ['POW!', 'BONK!', 'SLAP!'];
    const i = Math.min(2, Math.floor(lt / 0.35));
    return { overlays: [sfx(words[i], 360 + (i - 1) * 120, 300 + i * 40, i === 1 ? '#ffd23f' : '#ff8a1f', 0, 110, -0.1 + i * 0.1)] };
  },
  close_door(lt, d) {
    stage({ chars: [hero], show: ['cheese', 'yog'], dark: 0.55 });
    const op = 1 - easeOut(clamp(lt / (d * 0.75)));
    fridge.open(op); fridgeGlow.position.set(5, 4, -0.5); fridgeGlow.intensity = op * 34;
    hero.root.position.set(3.6, 0, 1.5); hero.root.rotation.y = Math.PI - 0.5;
    hero.arm(0, 1.3, 0.2);
    cam([0.8, 5.5, 9.5], [4.4, 4.0, -2.2], 42);
    return { overlays: [] };
  },
  bread(lt, d) {
    stage({ chars: [hero], show: ['bread'], dark: 0.75 });
    fridgeGlow.position.set(0, 7, 4); fridgeGlow.intensity = 8;
    hero.root.position.set(-1, 0, 0);
    hero.arm(1, 2.35, -0.55, 0);
    const chew = Math.abs(Math.sin(lt * 7));
    hero.face({ lid: 0.55, mouth: 0.15 + chew * 0.4, brow: 0.2, look: [0.3, -0.2] });
    cam([-1.2, 5.2, 6.4 - lt * 0.2], [-1, 4.8, 0], 40);
    return { overlays: [card('DINNER', '1 BREAD', 'NO BUTTER. NO SHAME.', 0.3), sfx('*CHEW*', 540, 330, '#ffffff', 0.3, 64, 0.1)] };
  },
  whisper(lt, d) {
    stage({ chars: [], dark: 0.75 });
    fridgeGlow.position.set(3, 7, 4); fridgeGlow.intensity = 6;
    cam([5.0, 4.0, 7.0 - lt * 1.2], [5.0, 3.8, -2.8], 40);
    return { overlays: [] };
  },
  coward(lt, d) {
    stage({ chars: [hero], dark: 0.75, show: ['bread'] });
    fridgeGlow.position.set(0, 7, 4); fridgeGlow.intensity = 8;
    hero.root.position.set(-1, 0, 0);
    hero.arm(1, 1.2, -0.2, 0);
    hero.face({ lid: 0.05, mouth: 0.75, brow: 1, look: [0.9, 0] });
    hero.head.rotation.y = 0.45;
    const zoom = easeOut(clamp(lt / 0.4));
    cam([-1.1, 5.1, lerp(8, 5.4, zoom)], [-1, 5.05, 0], 40);
    return { overlays: [bubble('coward.', 360, 200, 0.05)] };
  },
};
