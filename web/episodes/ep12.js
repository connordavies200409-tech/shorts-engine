import * as E from '../engine.js';
import { garyBrows, kitchen } from './kit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, peng, fridge, sets,
  mesh, mat, sph, rbox, cap, group, addExtra, makeFace } = E;

// ---------- toaster on the counter ----------
const TX = -6.4, TY = 3.53, TZ = -4.5;
const toaster = group(sets.kitchen, [TX, TY, TZ]);
mesh(rbox(2.2, 1.5, 1.4, 0.35), mat('#c9ced4', { metalness: 0.6, roughness: 0.3 }), toaster, [0, 0.75, 0]);
for (const s of [-1, 1]) mesh(rbox(0.25, 0.1, 1.0, 0.04), '#2a2a2e', toaster, [s * 0.4, 1.5, 0]);
const lever = mesh(rbox(0.35, 0.15, 0.3, 0.05), '#2a2a2e', toaster, [1.15, 1.1, 0.2]);
mesh(rbox(0.06, 0.06, 0.06, 0.02), '#ff3b3b', toaster, [0.9, 0.35, 0.71]);
const tFace = makeFace(toaster, { pos: [0, 0.75, 0.68], eyeR: 0.22, gap: 0.32, lidColor: '#c9ced4' });
tFace.g.visible = false;
const toasterGlow = new THREE.PointLight(0xff7a2a, 0, 6, 1.5); toasterGlow.position.set(TX, TY + 2.2, TZ + 0.8); E.scene.add(toasterGlow);

// the whole loaf, jammed in
const loaf = group(toaster, [0, 1.5, 0]);
mesh(rbox(1.25, 2.4, 1.7, 0.45), '#d39a52', loaf, [0, 1.0, 0]);
mesh(rbox(1.2, 0.6, 1.66, 0.3), '#b87a3a', loaf, [0, 2.0, 0]);
for (let i = 0; i < 5; i++) mesh(new THREE.BoxGeometry(1.27, 2.0, 0.03), '#f2dcae', loaf, [0, 0.8, -0.6 + i * 0.3]);
const burnt = mesh(rbox(1.3, 2.45, 1.75, 0.45), mat('#2a1a12', { transparent: true, opacity: 0 }), loaf, [0, 1.0, 0]);
addExtra('loaf', loaf, () => { loaf.position.set(0, 1.5, 0); loaf.rotation.set(0, 0, 0); burnt.material.opacity = 0; });

// smoke puffs
const smoke = group(E.scene);
const puffs = [];
for (let i = 0; i < 16; i++) puffs.push(mesh(sph(0.6, 16, 12), mat('#8a8a8f', { transparent: true, opacity: 0.55, roughness: 1 }), smoke, [0, 0, 0]));
function setSmoke(t, amt = 1, x = TX, y = TY + 3, z = TZ) {
  puffs.forEach((p, i) => {
    const ph = (t * 0.25 + i / puffs.length) % 1;
    p.position.set(x + Math.sin(i * 2.3 + t) * (0.6 + ph * 3), y + ph * 7, z + Math.cos(i * 1.7) * (0.5 + ph * 2) + ph * 2);
    p.scale.setScalar((0.6 + ph * 2.4) * amt);
    p.material.opacity = 0.55 * Math.sin(ph * Math.PI);
  });
}
addExtra('smoke', smoke);
const haze = (a) => ({ type: 'custom', draw: (ctx) => { ctx.fillStyle = `rgba(110,110,118,${a})`; ctx.fillRect(0, 0, 720, 1280); } });

// smoke alarm on the wall above the cabinets
const alarm = group(sets.kitchen, [-1.5, 11.6, -6.05]);
mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.35, 32), '#f4f4f2', alarm, [0, 0, 0.18], [1, 1, 1], [Math.PI / 2, 0, 0]);
for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.25 + i * 0.18, 0.03, 6, 24), '#c9ccd1', alarm, [0, 0, 0.37]);
const alarmLed = new THREE.MeshStandardMaterial({ color: '#ff2020', emissive: '#ff0000', emissiveIntensity: 0 });
mesh(sph(0.1), alarmLed, alarm, [0.55, 0.3, 0.36]);

// tea towel (in hand)
const towel = group(hero.arms[1].sh, [0, -2.0, 0.1]);
const towelM = mesh(rbox(0.9, 1.6, 0.05, 0.02), '#ffffff', towel, [0, -0.7, 0]);
for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.92, 0.1, 0.06), '#d8333a', towel, [0, -0.2 - i * 0.45, 0]);
addExtra('towel', towel, () => { towel.rotation.set(0, 0, 0); });

// Gary: fire helmet + hose
const helmet = group(peng.head, [0, 0.55, 0]);
mesh(new THREE.SphereGeometry(0.85, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#d8333a', helmet, [0, 0, 0], [1, 0.85, 1]);
mesh(new THREE.CylinderGeometry(1.15, 1.2, 0.08, 32), '#b82a30', helmet, [0, 0.02, -0.15], [1, 1, 1.15]);
mesh(rbox(0.45, 0.5, 0.08, 0.06), mat('#f2c230', { metalness: 0.6, roughness: 0.3 }), helmet, [0, 0.4, 0.78], [1, 1, 1], [-0.4, 0, 0]);
addExtra('helmet', helmet);
const hose = group(peng.flip[1].f, [0.15, -1.3, 0.3]);
mesh(cap(0.12, 0.9), '#d8333a', hose, [0, 0, 0.3], [1, 1, 1], [Math.PI / 2, 0, 0]);
mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.35, 16), mat('#d9b25a', { metalness: 0.7, roughness: 0.3 }), hose, [0, 0, 0.95], [1, 1, 1], [Math.PI / 2, 0, 0]);
addExtra('hose', hose);
const water = group(E.scene);
const wdrops = [];
for (let i = 0; i < 18; i++) wdrops.push(mesh(sph(0.14, 10, 8), mat('#5ab0ff', { roughness: 0.1, transparent: true, opacity: 0.85 }), water, [0, 0, 0]));
addExtra('water', water);
function spray(t, from, to) {
  wdrops.forEach((m, i) => {
    const ph = (t * 1.6 + i / wdrops.length) % 1;
    m.position.set(lerp(from[0], to[0], ph), lerp(from[1], to[1], ph) + Math.sin(ph * Math.PI) * 1.2, lerp(from[2], to[2], ph));
  });
}

function kk(chars, show) { kitchen(chars, show); toasterGlow.intensity = 0; tFace.g.visible = false; alarmLed.emissiveIntensity = 0; alarm.position.x = -1.5; }

export const SHOTS = {
  arrive(lt, d) {
    kk([hero]);
    const p = clamp(lt / (d * 0.8));
    hero.root.position.set(lerp(-1, -5.0, easeOut(p)), 0, 1.6); hero.root.rotation.y = -0.6 - p * 0.6;
    hero.walk(lt, 1.3, 0.45 * (1 - p));
    sway(hero, lt, 2.4);
    hero.face({ lid: 0.6, smile: true, brow: 0.2 });
    cam([-3.0, 5.6, 16.0], [-4.5, 4.2, -1.5], 42);
    return { overlays: [card('TIME', '3:21 AM', 'HUNGER: CRITICAL', 0.2)] };
  },
  loaf(lt, d) {
    kk([hero], ['loaf']);
    hero.root.position.set(TX + 1.6, 0, TZ + 3.2); hero.root.rotation.y = Math.PI + 0.35;
    const push = easeOut(clamp(lt / (d * 0.6)));
    loaf.position.y = lerp(4.5, 1.5, push);
    loaf.rotation.z = Math.sin(lt * 30) * 0.03 * (push > 0.9 ? 1 : 0);
    hero.arm(1, 2.0 - push * 0.4, -0.3); hero.arm(0, 2.0 - push * 0.4, -0.3);
    sway(hero, lt, 1);
    cam([TX - 3.0, 6.8, TZ + 10.5], [TX + 0.2, 4.4, TZ + 0.5], 42);
    return { overlays: [push > 0.9 ? card('SLICES', 'ALL OF THEM', 'TOASTER CAPACITY: 2', d * 0.6) : null] };
  },
  toaster(lt, d) {
    kk([], ['loaf']);
    tFace.g.visible = true;
    tFace.set({ lid: 0.5, brow: -0.9, look: [0, 0.4], open: 0.2 + Math.abs(Math.sin(lt * 9)) * 0.5 * (lt < d * 0.6 ? 1 : 0) });
    cam([TX + 0.3, TY + 2.0, TZ + 5.6 - lt * 0.3], [TX, TY + 1.6, TZ], 42);
    return { overlays: [bubble('REALLY?', 380, 320, 0.2)] };
  },
  smoke(lt, d) {
    kk([hero], ['loaf', 'smoke']);
    tFace.g.visible = true; tFace.set({ lid: 0.85, brow: 1, frown: true });
    burnt.material.opacity = 0.85;
    toasterGlow.intensity = 6;
    setSmoke(lt + 2, 1);
    hero.root.position.set(TX + 4.6, 0, TZ + 4.2); hero.root.rotation.y = -0.5;
    hero.face({ lid: 0.7, smile: true, look: [0.2, 0] });
    sway(hero, lt, 1.4);
    cam([TX + 2.6, 7.2, TZ + 16], [TX + 2.4, 5.0, TZ], 46);
    return { overlays: [haze(0.15 + lt * 0.05), card('TOAST', 'DONE', 'VERY DONE', 0.3)] };
  },
  alarm(lt, d) {
    kk([], ['smoke']);
    setSmoke(lt + 5, 0.45, -1.5, 6.5, -5);
    alarmLed.emissiveIntensity = Math.sin(lt * 20) > 0 ? 3 : 0;
    alarm.position.x = -1.5 + Math.sin(lt * 70) * 0.03;
    cam([-1.3, 10.8, -0.5 - lt * 0.2], [-1.5, 11.5, -6], 40);
    return { overlays: [haze(0.12), sfx('BEEP BEEP BEEP', 360, 330, '#ff3b3b', 0, 76, -0.06)], shake: Math.sin(lt * 60) * 0.03 };
  },
  waft(lt, d) {
    kk([hero], ['loaf', 'smoke', 'towel']);
    burnt.material.opacity = 0.85;
    setSmoke(lt + 8, 1.2);
    hero.root.position.set(-2.5, 0, 1.0); hero.root.rotation.y = 0.2;
    const w = Math.sin(lt * 9);
    hero.arm(1, 2.6, 0.4 + w * 0.6);
    towel.rotation.z = w * 0.5;
    hero.face({ lid: 0.5, brow: 0.6, mouth: 0.4 });
    cam([-2.5, 5.8, 12 - lt * 0.3], [-2.5, 5.2, 0.5], 42);
    return { overlays: [haze(0.3), sfx('WAFT', 520, 300, '#ffffff', 0.2, 80, 0.1)] };
  },
  dance(lt, d) {
    kk([hero], ['loaf', 'smoke', 'towel']);
    burnt.material.opacity = 0.85;
    setSmoke(lt + 10, 1.2);
    hero.root.position.set(-2.5, 0, 1.0);
    const b = lt * 8;
    hero.root.rotation.y = Math.sin(lt * 3) * 0.6;
    hero.body.position.y = 5.55 + Math.abs(Math.sin(b)) * 0.4;
    hero.arm(1, 2.9, 0.3 + Math.sin(b) * 0.4); hero.arm(0, 2.4 + Math.sin(b + 1) * 0.5, 0.6);
    hero.legs[0].hip.rotation.x = Math.sin(b) * 0.4; hero.legs[1].hip.rotation.x = -Math.sin(b) * 0.4;
    towel.rotation.z = lt * 12;
    hero.face({ lid: 0.85, smile: true, brow: 0.3 });
    hero.head.rotation.z = Math.sin(b) * 0.2;
    const disco = { type: 'custom', draw: (ctx, age) => { ctx.fillStyle = ['rgba(255,60,120,0.15)', 'rgba(60,160,255,0.15)', 'rgba(255,220,60,0.15)'][Math.floor(age * 4) % 3]; ctx.fillRect(0, 0, 720, 1280); } };
    cam([-2.5, 5.6, 13.5], [-2.5, 4.6, 0.5], 42);
    return { overlays: [haze(0.2), disco, card('NOW PLAYING', 'SMOKE ALARM', '(EXTENDED MIX)', 0.2)] };
  },
  brigade(lt, d) {
    kk([hero], ['loaf', 'smoke', 'towel']);
    setSmoke(lt + 12, 1.2);
    hero.root.position.set(-2.5, 0, 1.0); hero.root.rotation.y = -0.9;
    hero.arm(1, 2.9, 0.3);
    hero.face({ lid: 0.1, brow: 0.9, mouth: 0.7, look: [-0.8, 0] });
    const flash = { type: 'custom', draw: (ctx, age) => { ctx.fillStyle = Math.sin(age * 14) > 0 ? 'rgba(40,90,255,0.28)' : 'rgba(255,40,40,0.22)'; ctx.fillRect(0, 0, 720, 1280); } };
    cam([-1.0, 5.8, 13.0], [-3.0, 4.6, 0.5], 42);
    return { overlays: [haze(0.2), flash, sfx('NEE NAW', 380, 300, '#ffffff', 0.15, 100, -0.08)] };
  },
  gary(lt, d) {
    kk([], ['peng', 'garyBrows', 'helmet', 'smoke']);
    setSmoke(lt + 14, 1.0, -6, 4, -3);
    const p = easeOut(clamp(lt / (d * 0.6)));
    peng.root.position.set(lerp(-11, -5.0, p), 0, 1.5); peng.root.rotation.y = lerp(1.4, 0.3, p);
    peng.body.rotation.z = Math.sin(lt * 10) * 0.1 * (1 - p);
    peng.flip[0].f.rotation.z = -0.3; peng.flip[1].f.rotation.set(-1.4 * p, 0, 0.2);
    cam([-4.6, 3.6, 9.0 - lt * 0.3], [-5.0, 3.0, 1.5], 42);
    return { overlays: [haze(0.12), card('FIREFIGHTER', 'GARY', 'QUALIFICATIONS: NONE', 0.3)] };
  },
  rent(lt, d) {
    kk([hero], ['peng', 'garyBrows', 'helmet', 'hose', 'water', 'loaf']);
    burnt.material.opacity = 0.85;
    peng.root.position.set(TX + 2.6, 0, TZ + 4.4); peng.root.rotation.y = lt < d * 0.55 ? Math.PI + 0.55 : 1.2;
    peng.flip[1].f.rotation.set(-1.5, 0, 0.1);
    const on = lt < d * 0.55;
    water.visible = on;
    if (on) spray(lt, [TX + 2.2, 2.8, TZ + 3.2], [TX, TY + 2.4, TZ + 0.2]);
    hero.root.position.set(TX + 5.6, 0, TZ + 4.6); hero.root.rotation.y = -0.6;
    hero.face({ lid: 0.6, brow: 1, frown: true, look: [-0.6, 0] });
    cam([TX + 5.0, 6.4, TZ + 15.5], [TX + 2.6, 4.0, TZ + 1.5], 44);
    return { overlays: [lt > d * 0.5 ? card('RENT', '12 FISH', '+ 1 LOAF OF TOAST', d * 0.5) : sfx('*PSSHH*', 470, 300, '#7cc8ff', 0.1, 84, 0.1)] };
  },
};
