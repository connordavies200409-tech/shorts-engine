import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk } from './kit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, peng, fridge, fridgeGlow, sets, setInfo,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

const FX = 5.0, FZ = -4.4;   // fridge position in the kitchen

// paper cracker crown on your head
const crown = mesh(new THREE.CylinderGeometry(1.08, 1.0, 0.5, 9, 1, true), mat('#f2c230', { side: THREE.DoubleSide, roughness: 0.5 }), hero.head, [0, 0.82, -0.08], [1, 1, 1], [-0.25, 0, 0.12]);
for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; mesh(new THREE.ConeGeometry(0.2, 0.35, 4), mat('#f2c230', { roughness: 0.5 }), crown, [Math.sin(a) * 1.02, 0.4, Math.cos(a) * 1.02]); }
addExtra('crown', crown);

// tinsel: a helix tube around the fridge, revealed with drawRange
class Helix extends THREE.Curve {
  constructor(turns, y0, y1, rx, rz, phase = 0) { super(); Object.assign(this, { turns, y0, y1, rx, rz, phase }); }
  getPoint(t, out = new THREE.Vector3()) {
    const a = t * Math.PI * 2 * this.turns + this.phase;
    return out.set(Math.sin(a) * this.rx, lerp(this.y0, this.y1, t), Math.cos(a) * this.rz);
  }
}
const tinselCurve = new Helix(4.5, 0.6, 7.6, 2.2, 1.85);
const tinselGeo = new THREE.TubeGeometry(tinselCurve, 500, 0.2, 6, false);
const tinsel = mesh(tinselGeo, mat('#e9c23b', { metalness: 0.75, roughness: 0.28 }), fridge.g, [0, 0, 0]);
const tinsel2Geo = new THREE.TubeGeometry(new Helix(4.5, 0.9, 7.9, 2.22, 1.87, 0.5), 500, 0.09, 6, false);
const tinsel2 = mesh(tinsel2Geo, mat('#d8333a', { metalness: 0.5, roughness: 0.3 }), fridge.g, [0, 0, 0]);
const tinselG = group(fridge.g); tinselG.add(tinsel); tinselG.add(tinsel2);
function setTinsel(p) {
  tinselGeo.setDrawRange(0, Math.floor(tinselGeo.index.count * p / 3) * 3);
  tinsel2Geo.setDrawRange(0, Math.floor(tinsel2Geo.index.count * p / 3) * 3);
}
addExtra('tinsel', tinselG, () => setTinsel(1));

// fairy lights
const bulbs = [];
const lightsG = group(fridge.g);
const lc = new Helix(3.5, 1.2, 7.2, 2.3, 1.95, 1.7);
const bulbCols = ['#ff3b3b', '#3bff6a', '#ffd23f', '#3ba4ff', '#ff6bd6'];
for (let i = 0; i < 46; i++) {
  const p = lc.getPoint(i / 45);
  const m = new THREE.MeshStandardMaterial({ color: bulbCols[i % 5], emissive: bulbCols[i % 5], emissiveIntensity: 0, roughness: 0.3 });
  const b = mesh(sph(0.13, 12, 8), m, lightsG, [p.x, p.y, p.z]); b.castShadow = false;
  bulbs.push(m);
}
// plug + cable
const plug = group(E.scene);
mesh(rbox(0.5, 0.6, 0.3, 0.08), '#f4f4f2', plug, [0, 0, 0]);
for (const s of [-1, 1]) mesh(rbox(0.07, 0.3, 0.07, 0.02), '#c9a84a', plug, [s * 0.13, 0.4, 0]);
addExtra('plug', plug, () => { plug.position.set(0, 0, 0); plug.rotation.set(0, 0, 0); });
const socket = mesh(rbox(0.9, 0.9, 0.12, 0.08), '#ffffff', sets.kitchen, [1.6, 1.4, -6.1]);
function setLights(on, t = 0) { bulbs.forEach((m, i) => { m.emissiveIntensity = on ? 1.6 + Math.sin(t * 6 + i) * 0.6 : 0; }); }
addExtra('lights', lightsG, () => setLights(false));

// star on top
const starShape = new THREE.Shape();
for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.35 : 0.8, a = i / 10 * Math.PI * 2; const x = Math.sin(a) * r, y = Math.cos(a) * r; i ? starShape.lineTo(x, y) : starShape.moveTo(x, y); }
const star = mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }),
  mat('#ffd23f', { emissive: '#ffb800', emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.3 }), E.scene);
addExtra('star', star, () => { star.position.set(FX, 9.1, FZ + 0.3); star.rotation.set(0, 0, 0); star.scale.setScalar(1); });

// sweat drops on the fridge face
const sweat = group(fridge.face);
const drops = [];
for (let i = 0; i < 4; i++) drops.push(mesh(sph(0.13), mat('#7cc8ff', { roughness: 0.1, emissive: '#2a6ad0', emissiveIntensity: 0.3 }), sweat, [0, 0, 0.35], [0.8, 1.2, 0.6]));
addExtra('sweat', sweat);

// Gary: santa hat + block of ice, at your front door
const hat = group(peng.head, [0, 0.62, -0.05]);
mesh(new THREE.ConeGeometry(0.62, 1.2, 24), '#d8333a', hat, [0.1, 0.55, 0], [1, 1, 1], [0, 0, -0.35]);
mesh(new THREE.TorusGeometry(0.62, 0.15, 10, 24), '#ffffff', hat, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
mesh(sph(0.2), '#ffffff', hat, [0.45, 1.08, 0]);
addExtra('santaHat', hat);
const ice = mesh(rbox(1.8, 1.5, 1.2, 0.2), mat('#a9d6f5', { roughness: 0.12, transparent: true, opacity: 0.85 }), E.scene);
addExtra('ice', ice);

function fridgeScene(show = [], chars = [hero]) {
  kitchen(chars, ['tinsel', 'crown', ...show]);
}

export const SHOTS = {
  arrive(lt, d) {
    kitchen([hero], ['crown']);
    const p = clamp(lt / (d * 0.85));
    hero.root.position.set(lerp(-8.5, -2.5, easeOut(p)), 0, 1.5); hero.root.rotation.y = 0.6 - p * 0.4;
    hero.walk(lt, 1.3, 0.45 * (1 - p * 0.6));
    sway(hero, lt, 2.4);
    hero.face({ lid: 0.6, smile: true, brow: 0.2 });
    cam([-1.5, 5.4, 16.5], [-2.5, 4.2, 0], 42);
    return { overlays: [card('WORK PARTY', 'SURVIVED', 'BARELY', 0.2)] };
  },
  no_tree(lt, d) {
    kitchen([hero], ['crown']);
    hero.root.position.set(-2.5, 0, 1.0); hero.root.rotation.y = -0.4;
    sway(hero, lt, 1.5);
    hero.head.rotation.y = Math.sin(lt * 2.2) * 0.5;
    hero.face({ lid: 0.5, brow: 1, frown: true, look: [Math.sin(lt * 2.2) * 0.8, 0] });
    cam([-2.2, 5.4, 11.0 - lt * 0.2], [-2.5, 4.4, 1.0], 40);
    return { overlays: [card('CHRISTMAS TREES', '0', 'SHOPS: SHUT', 0.2), { type: 'qmarks', x: 470, y: 330, at: 0.3 }] };
  },
  fridge(lt, d) {
    kitchen([hero], ['crown']);
    hero.root.position.set(0.5, 0, 1.6); hero.root.rotation.y = 2.4;
    hero.face({ lid: 0.35, brow: -0.2, smile: true, look: [0.6, 0.3] });
    const p = easeOut(clamp(lt / (d * 0.8)));
    cam([lerp(-2, 0.5, p), 6.4, lerp(12, 10.5, p)], [lerp(1.5, 3.8, p), 4.6, -2.5], 44);
    return { overlays: [sfx('!', 520, 260, '#ffd23f', 0.3, 150, 0.1)] };
  },
  tinsel(lt, d) {
    fridgeScene();
    const p = easeOut(clamp(lt / (d * 0.85)));
    setTinsel(p);
    const a = lt * 5;
    hero.root.position.set(FX + Math.sin(a) * 3.0, 0, FZ + 3.6); hero.root.rotation.y = Math.PI + Math.cos(a) * 0.8;
    hero.walk(lt, 2.2, 0.6);
    hero.arm(0, 1.2, 0.3); hero.arm(1, 1.2, 0.3);
    fridge.setFace(true, { lid: 0.4, brow: -0.7, look: [Math.sin(a) * 0.8, 0] });
    cam([FX - 1.0, 6.6, 11.5], [FX, 4.4, FZ + 0.4], 46);
    return { overlays: [card('TINSEL USED', Math.floor(p * 40) + 'M', 'ALL OF IT', 0.2)] };
  },
  appliance(lt, d) {
    fridgeScene([], []);
    fridgeTalk(lt, d, { brow: -0.8, lid: 0.5 });
    cam([FX - 0.4, 4.2, 4.8 - lt * 0.2], [FX, 3.7, FZ + 1.6], 44);
    return { overlays: [bubble("MATE. I'M AN APPLIANCE.", 360, 300, 0.15)] };
  },
  star(lt, d) {
    fridgeScene(['star']);
    hero.root.position.set(FX - 2.2, 0, FZ + 3.6); hero.root.rotation.y = Math.PI + 0.5;
    const r = easeOut(clamp(lt / (d * 0.5)));
    hero.body.position.y = 5.55 + r * 0.5;
    hero.arm(1, 2.9 * r, -0.2);
    hero.face({ lid: 0.5, brow: 0.3, mouth: 0.4, look: [0, 0.8] });
    hero.head.rotation.x = -0.3;
    const sp = clamp((lt - d * 0.45) / 0.25);
    star.position.set(lerp(FX - 1.8, FX, sp), lerp(8.2, 8.95, sp), FZ + 0.3);
    star.rotation.z = (1 - sp) * 0.6;
    fridge.setFace(true, { lid: 0.3, brow: 0.6, look: [0, 1] });
    cam([FX + 2.0, 7.8, FZ + 14.5], [FX - 0.6, 6.9, FZ], 44);
    return { overlays: [sp >= 1 ? sfx('*BONK*', 470, 250, '#ffffff', d * 0.5, 80, 0.1) : null, sp >= 1 ? card('STAR', 'ON HEAD', 'FRIDGE: NOT CONSULTED', d * 0.6) : null] };
  },
  lights(lt, d) {
    fridgeScene(['star', 'lights', 'plug']);
    hero.root.position.set(1.0, 0, -3.0); hero.root.rotation.y = Math.PI - 0.3;
    hero.body.position.y = 4.6; hero.torso.rotation.x = 0.5;
    const p = easeOut(clamp(lt / (d * 0.5)));
    plug.position.set(1.6, 1.4, lerp(-4.6, -5.95, p)); plug.rotation.x = -Math.PI / 2;
    hero.arm(1, 1.3, 0.2);
    const on = lt > d * 0.5;
    setLights(on, lt);
    hero.face({ lid: 0.3, smile: on, mouth: 0.4, look: [0.5, 0] });
    fridge.setFace(true, { lid: on ? 0.0 : 0.3, brow: on ? 1 : 0.3 });
    cam([-2.5, 6.0, 7.0], [2.8, 3.8, -4.0], 46);
    return { overlays: [on ? { type: 'flash', a: Math.max(0, 0.6 - (lt - d * 0.5) * 3) } : null, on ? sfx('*CLICK*', 300, 300, '#ffd23f', d * 0.5, 76, -0.1) : null] };
  },
  dark(lt, d) {
    kitchen([hero], ['tinsel', 'crown', 'star', 'lights'], { dark: 1 });
    setLights(false);
    hero.root.position.set(1.4, 0, 0.4); hero.root.rotation.y = 0.4;
    hero.face({ lid: 0.1, brow: 1, mouth: 0.6 });
    fridge.setFace(true, { lid: 0.1, brow: 1, look: [-0.5, 0] });
    const flick = lt < 0.35 && Math.sin(lt * 60) > 0;
    if (flick) setLights(true, lt);
    const night = { type: 'custom', draw: (ctx) => { ctx.fillStyle = 'rgba(8,10,30,0.55)'; ctx.fillRect(0, 0, 720, 1280); } };
    cam([-1.5, 6.2, 13.5], [2.5, 4.2, -2.0], 46);
    return { overlays: [night, card('POWER CUT', '4 STREETS', 'CAUSE: YOU', 0.3)] };
  },
  warm(lt, d) {
    kitchen([], ['tinsel', 'star', 'lights', 'sweat'], { dark: 0.7 });
    fridge.setFace(true, { lid: 0.45, brow: 1, look: [0, -0.4] });
    drops.forEach((m, i) => { const ph = (lt * 0.7 + i / 4) % 1; m.position.set((i % 2 ? 1 : -1) * (0.5 + i * 0.25), 0.8 - ph * 2.4, 0.35); m.visible = true; });
    const night = { type: 'custom', draw: (ctx) => { ctx.fillStyle = 'rgba(8,10,30,0.35)'; ctx.fillRect(0, 0, 720, 1280); } };
    cam([FX + 0.3, 4.3, 5.6 - lt * 0.3], [FX, 3.6, FZ + 1.6], 44);
    return { overlays: [night, card('FRIDGE TEMP', (8 + lt * 4).toFixed(0) + '°C', 'AND RISING', 0.2)] };
  },
  gary(lt, d) {
    stage({ set: 'hall', chars: [], show: ['peng', 'garyBrows', 'santaHat', 'ice'] });
    peng.root.position.set(60.0, 0, 0.6); peng.root.rotation.y = 0;
    peng.flip[0].f.rotation.set(-1.2, 0, -0.5); peng.flip[1].f.rotation.set(-1.2, 0, 0.5);
    ice.position.set(60.0, 2.1, 1.75); ice.rotation.y = Math.sin(lt) * 0.05;
    peng.head.rotation.y = Math.sin(lt * 0.8) * 0.15;
    cam([60.6, 4.0, 9.8 - lt * 0.4], [60.0, 3.0, 0.5], 42);
    return { overlays: [{ type: 'snow' }, card('CHRISTMAS GUEST', 'GARY', 'BRINGING: THE ICE', 0.3)] };
  },
};
