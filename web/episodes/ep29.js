import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk } from './kit.js';
import { LX, loungeStage, sitOnSofa } from './lounge.js';
import { clipboard, gSuit, lazyCanvas, ensureLabels, openDoor, doorway, IGLOO, quiet } from './gkit.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, peng, heroFish, fridge, fridgeGlow, sets,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

const FX = 5.0, FZ = -4.4, HX = 60;
const [GX, GZ] = IGLOO;

// ---------- the igloo: melted <-> rebuilt ----------
const iglooParts = sets.ice.children.filter(m => m.geometry && ((m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 4) ||
  (m.geometry.type === 'CylinderGeometry' && m.geometry.parameters.radiusTop === 1.3) || (m.geometry.type === 'CircleGeometry' && m.geometry.parameters.radius === 1.15)));
const puddle = mesh(new THREE.CircleGeometry(6.5, 40), mat('#4a9ae0', { roughness: 0.05, transparent: true, opacity: 0.9 }), sets.ice, [-14, 0.04, -17], [1, 1, 1], [-Math.PI / 2, 0, 0]);
puddle.castShadow = false;
function igloo(k) {     // 0 = puddle, 1 = whole
  for (const m of iglooParts) {
    if (m.geometry.type === 'SphereGeometry') { m.scale.set(1, Math.max(0.05, k), 1); m.visible = true; }
    else m.visible = k > 0.6;
  }
  puddle.material.opacity = 0.9 * (1 - k); puddle.visible = k < 0.99;
}

// ---------- lounge: radiator, thermostat, snow drifts ----------
const rad = group(sets.lounge, [-10.0, 0, -4.9]);
mesh(rbox(4.0, 2.4, 0.4, 0.1), '#f4f4f2', rad, [0, 1.8, 0]);
for (let i = 0; i < 9; i++) mesh(rbox(0.25, 2.3, 0.5, 0.08), '#e8e8e6', rad, [-1.7 + i * 0.42, 1.8, 0.05]);
const valve = group(rad, [2.2, 0.8, 0.2]); mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.35, 16), '#d8333a', valve, [0, 0, 0]);
const thermoTex = lazyCanvas(160, 100, () => {});
let lastT = null;
function thermo(v) {
  thermoTex.ensure(); if (v === lastT) return; lastT = v;
  thermoTex.redraw((g, w, h) => {
    g.fillStyle = '#111a24'; g.fillRect(0, 0, w, h);
    g.fillStyle = v < 0 ? '#7cc8ff' : '#ffb35a'; g.font = '900 58px Mont, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(v + '°', w / 2, h / 2 + 4);
  });
}
const tstat = group(sets.lounge, [-1.2, 5.2, -5.12]);
mesh(rbox(1.1, 1.1, 0.15, 0.08), '#f4f4f2', tstat, [0, 0, 0]);
mesh(new THREE.PlaneGeometry(0.85, 0.53), new THREE.MeshBasicMaterial({ map: thermoTex }), tstat, [0, 0.12, 0.08]).castShadow = false;
mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 16), '#c9ccd1', tstat, [0, -0.33, 0.1], [1, 1, 1], [Math.PI / 2, 0, 0]);
const drifts = group(sets.lounge);
for (let i = 0; i < 9; i++) mesh(sph(1.2 + hash(i) * 1.2, 20, 12), mat('#ffffff', { roughness: 0.9 }), drifts, [-7 + i * 1.8, -0.4, -1 + hash(i + 4) * 3], [1.4, 0.45, 1.1]);
addExtra('drifts', drifts);
const frost = (a) => ({ type: 'custom', draw: (ctx, age, gt, W, H) => {
  ctx.fillStyle = `rgba(170,215,255,${a})`; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 800); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${a * 2.5})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
} });

const mug = group(E.scene);
mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.6, 20), '#f2c230', mug, [0, 0, 0]);
mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 16), '#f2c230', mug, [0.34, 0, 0]);
mesh(new THREE.CircleGeometry(0.28, 20), '#7a4a2a', mug, [0, 0.29, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]);
addExtra('mug', mug);
// ---------- the letter ----------
const envTex = lazyCanvas(300, 200, (g, w, h) => {
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d9cfb8'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.55); g.lineTo(w, 0); g.stroke();
  g.fillStyle = '#c8202f'; g.fillRect(w - 64, 14, 48, 56);
  g.fillStyle = '#1d2233'; g.font = '900 24px Mont, sans-serif'; g.textAlign = 'left'; g.fillText('TO: THE TENANT', 22, 150); g.fillText('THE IGLOO', 22, 180);
});
const letTex = lazyCanvas(300, 400, (g, w, h) => {
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1d2233'; g.textAlign = 'center'; g.font = '900 28px Mont, sans-serif'; g.fillText('SUBLET', w / 2, 52); g.fillText('AGREEMENT', w / 2, 86);
  g.textAlign = 'left'; g.font = '800 20px Mont, sans-serif';
  ['PROPERTY: 1 IGLOO', 'TENANT: YOU', 'LANDLORD: GARY'].forEach((l, i) => g.fillText(l, 24, 150 + i * 34));
  g.fillStyle = '#c8202f'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('12 FISH + BILLS', w / 2, 300);
  g.fillStyle = '#1d2233'; g.font = 'italic 800 26px Mont, sans-serif'; g.fillText('- G', w / 2, 360);
});
const letter = group(E.scene);
const envMesh = mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshStandardMaterial({ map: envTex, roughness: 0.8 }), letter, [0, 0, 0]);
const letMesh = mesh(new THREE.PlaneGeometry(1.5, 2.0), new THREE.MeshStandardMaterial({ map: letTex, roughness: 0.8 }), letter, [0, 0, 0]);
envMesh.castShadow = letMesh.castShadow = false;
addExtra('letter', letter);

// ---------- staging ----------
function hall(chars, show = []) { stage({ set: 'hall', chars, show: ['doorway', ...show] }); doorway.material.color.set('#141a36'); openDoor(0); quiet(); ensureLabels(); peng.root.scale.setScalar(1); }
function lounge(chars, show = [], o = {}) { loungeStage(chars, show, { tv: 0, ...o }); quiet(); ensureLabels(); thermo(lastT ?? 21); peng.root.scale.setScalar(1); }
function kk(chars, show = []) { kitchen(chars, show); quiet(); ensureLabels(); peng.root.scale.setScalar(1); }
function ice(chars, show = []) { stage({ set: 'ice', chars, show }); quiet(); ensureLabels(); envTex.ensure(); letTex.ensure(); peng.root.scale.setScalar(1); }
function garyOnSofa(x = 2.0) { peng.root.position.set(LX + x, 1.9, -2.4); peng.root.rotation.y = 0; }

export const SHOTS = {
  bell(lt, d) {
    igloo(1);
    hall([hero]);
    const p = clamp(lt / (d * 0.8));
    hero.root.position.set(HX + lerp(5.0, 1.2, easeOut(p)), 0, 1.6); hero.root.rotation.y = lerp(-1.8, Math.PI + 0.2, p);
    hero.walk(lt, 1.5, 0.5 * (1 - p));
    hero.face({ lid: 0.6, brow: 0.6, mouth: 0.2 });
    cam([HX + 1.5, 5.8, 13.5 - lt * 0.3], [HX + 0.5, 4.4, -1.5], 44);
    return { overlays: [card('TIME', '4:12 AM', 'STATUS: GEEKED', 0.2), lt > d * 0.5 ? sfx('*DING DONG*', 360, 400, '#ffffff', d * 0.5, 70, -0.06) : null] };
  },
  gary(lt, d) {
    hall([], ['peng', 'garyBrows', 'gSuit']);
    openDoor(easeOut(clamp(lt / 0.5)));
    peng.root.position.set(HX + 0.0, 0, -2.0); peng.root.rotation.y = 0;
    gSuit.position.set(HX + 1.4, 0, -1.7); gSuit.rotation.y = -0.2;
    peng.flip[1].f.rotation.set(0, 0, 0.5);
    cam([HX + 0.6, 3.6, 7.5 - lt * 0.3], [HX + 0.5, 2.8, -2.0], 42);
    return { overlays: [card('VISITOR', 'GARY', 'LUGGAGE: 1', 0.35)] };
  },
  melted(lt, d) {
    ice([]);
    igloo(0.12 - lt * 0.02);
    cam([GX + 1.0, 7.5, GZ + 7.0 - lt * 0.4], [GX, 0.5, GZ - 4.5], 44);
    return { overlays: [{ type: 'snow' }, card('IGLOO', 'MELTED', 'NOW: A PUDDLE', 0.3)] };
  },
  night(lt, d) {
    hall([], ['peng', 'garyBrows', 'gSuit']);
    openDoor(1);
    peng.root.position.set(HX + 0.0, 0, -2.0); peng.root.rotation.y = 0;
    gSuit.position.set(HX + 1.4, 0, -1.7); gSuit.rotation.y = -0.2;
    peng.flip[0].f.rotation.set(-0.9, 0, -0.4);
    peng.head.rotation.z = Math.sin(lt * 2) * 0.04;
    cam([HX + 0.2, 3.8, 5.0 - lt * 0.2], [HX + 0.1, 3.4, -2.0], 40);
    return { overlays: [bubble('JUST ONE NIGHT.', 360, 300, 0.2)] };
  },
  heating(lt, d) {
    lounge([], ['peng', 'garyBrows']);
    peng.root.position.set(LX - 8.0, 0, -3.4); peng.root.rotation.y = -0.9;
    const tw = easeOut(clamp((lt - d * 0.3) / 0.5));
    peng.flip[0].f.rotation.set(-0.5, 0, -1.0);
    valve.rotation.y = tw * 3;
    cam([LX - 7.6, 3.8, 5.5 - lt * 0.3], [LX - 8.8, 2.2, -4.4], 42);
    return { overlays: [lt > d * 0.5 ? card('HEATING', 'OFF', 'GARY: DELIGHTED', d * 0.5) : null] };
  },
  thermo(lt, d) {
    lounge([], ['peng', 'garyBrows']);
    const v = Math.round(lerp(21, -20, ease(clamp(lt / (d * 0.85)))));
    thermo(v);
    peng.root.position.set(LX - 2.6, 0, -4.1); peng.root.rotation.y = 0.5;
    peng.flip[1].f.rotation.set(-0.4, 0, 1.6);
    cam([LX - 1.0, 5.0, -1.6], [LX - 1.2, 5.1, -5.1], 40);
    return { overlays: [] };
  },
  snow(lt, d) {
    lounge([hero], ['peng', 'garyBrows', 'drifts'], { dark: 0.15 });
    thermo(-20);
    sitOnSofa(hero, -1.6);
    hero.body.position.x = Math.sin(lt * 50) * 0.03;
    hero.arm(0, 0.9, -0.5); hero.arm(1, 0.9, -0.5);
    hero.face({ lid: 0.2, brow: 1, frown: true });
    garyOnSofa(2.0);
    peng.flip[1].f.rotation.set(0, 0, 0.6);
    cam([LX + 0.3, 5.2, 12.0 - lt * 0.3], [LX + 0.2, 3.6, -2.2], 44);
    return { overlays: [frost(0.12), { type: 'snow' }, card('LOUNGE', '-20°C', 'GARY: COSY', 0.3)] };
  },
  brows(lt, d) {
    lounge([hero], ['drifts'], { dark: 0.15 });
    thermo(-20);
    sitOnSofa(hero, -1.6);
    hero.body.position.x = Math.sin(lt * 50) * 0.03;
    hero.face({ lid: 0.1, brow: 1, frown: true, look: [0, 0.6] });
    cam([LX - 1.6, 5.7, 4.2 - lt * 0.2], [LX - 1.6, 5.6, -2.7], 38);
    return { overlays: [frost(0.18), { type: 'snow' }, card('EYEBROWS', 'FROZEN', 'BLINKING: RISKY', 0.2)] };
  },
  freezer(lt, d) {
    kk([], ['peng', 'garyBrows']);
    fridge.open(1); fridgeGlow.position.set(FX, 4, FZ + 2.5); fridgeGlow.intensity = 25;
    peng.root.scale.setScalar(0.55);
    peng.root.position.set(FX + 1.3, 2.2, FZ + 1.9); peng.root.rotation.set(0, 0, Math.PI / 2);
    peng.body.rotation.x = Math.sin(lt * 2) * 0.03;
    cam([FX - 0.4, 4.6, FZ + 12.0 - lt * 0.3], [FX + 0.2, 3.4, FZ + 1.0], 42);
    return { overlays: [{ type: 'zzz' }, card('GUEST ROOM', 'THE FREEZER', 'HE INSISTED', 0.3)] };
  },
  snores(lt, d) {
    kk([]);
    fridgeTalk(lt, d, { brow: -0.9, lid: 0.65, look: [0.4, 0], open: 0.3 });
    cam([FX + 0.2, 4.4, FZ + 10.5 - lt * 0.3], [FX + 0.3, 3.0, FZ], 42);
    return { overlays: [bubble('MATE. HE SNORES.', 360, 300, 0.2), sfx('ZZZZ', 560, 520, '#ffffff', 0.4, 70, 0.1)] };
  },
  mate(lt, d) {
    lounge([mate], ['peng', 'garyBrows']);
    peng.root.position.set(LX + 1.0, 0, 0.6); peng.root.rotation.y = 0.2;
    mate.root.position.set(LX - 0.9, 0, 0.6); mate.root.rotation.y = 0.5;
    mate.arm(1, 1.2, 0.8); mate.arm(0, 0.5, 0.2);
    mate.face({ lid: 0.6, smile: true, brow: 0.7 });
    mate.body.rotation.z = -0.15;
    cam([LX + 0.2, 4.8, 11.0 - lt * 0.3], [LX + 0.2, 3.6, 0.6], 44);
    return { overlays: [{ type: 'hearts' }, card('FLATMATE', 'IN LOVE', 'WITH A PENGUIN', 0.3)] };
  },
  tea(lt, d) {
    lounge([mate], ['peng', 'garyBrows', 'mug']);
    garyOnSofa(1.0);
    mate.root.position.set(LX - 1.4, 0, 0.4); mate.root.rotation.y = 0.6;
    const p = easeOut(clamp(lt / (d * 0.4)));
    mate.arm(1, 1.4, -0.1);
    mug.position.set(LX + lerp(-0.4, 0.9, p), lerp(3.6, 3.4, p), lerp(1.2, -1.1, p));
    peng.flip[0].f.rotation.set(-1.0 * p, 0, -0.5 * p);
    mate.face({ lid: 0.55, smile: true, brow: 0.6 });
    cam([LX - 0.2, 4.8, 10.5 - lt * 0.3], [LX + 0.2, 3.6, -0.6], 44);
    return { overlays: [card('TEAS MADE', 'GARY: 31', 'YOU: 0', 0.3)] };
  },
  weeks(lt, d) {
    lounge([], ['peng', 'garyBrows', 'drifts'], { tv: 1, t: lt });
    thermo(-20);
    garyOnSofa(0.5);
    peng.body.rotation.x = -0.25;
    peng.flip[0].f.rotation.set(0, 0, -0.9); peng.flip[1].f.rotation.set(0, 0, 0.9);
    const n = Math.min(21, 1 + Math.floor(lt / (d * 0.8) * 21));
    cam([LX + 0.5, 4.8, 9.0 - lt * 0.3], [LX + 0.5, 3.4, -2.2], 42);
    return { overlays: [frost(0.08), card('NIGHTS STAYED', String(n), 'SOFA: HIS NOW', 0)] };
  },
  friday(lt, d) {
    lounge([hero], ['peng', 'garyBrows', 'clipboard', 'drifts']);
    thermo(-20);
    hero.root.position.set(LX - 1.6, 0, 1.0); hero.root.rotation.y = 0.7;
    hero.face({ lid: 0.4, brow: 0.6, mouth: 0.2, look: [0.6, -0.5] });
    peng.root.position.set(LX + 1.4, 0, 1.6); peng.root.rotation.y = -0.8;
    peng.flip[0].f.rotation.set(-0.9, 0, -0.3);
    cam([LX + 0.2, 4.8, 12.0 - lt * 0.3], [LX, 3.6, 1.0], 44);
    return { overlays: [frost(0.06), lt > d * 0.4 ? bubble('RENT. 12 FISH.', 470, 300, d * 0.4) : null] };
  },
  own(lt, d) {
    lounge([hero], ['drifts']);
    hero.root.position.set(LX - 1.6, 0, 1.0); hero.root.rotation.y = 0.2;
    hero.face({ lid: 0.55, brow: 0, mouth: 0.05, look: [0, 0] });
    cam([LX - 1.5, 5.6, 6.2 - lt * 0.2], [LX - 1.6, 5.4, 1.0], 38);
    return { overlays: [frost(0.06), card('YOUR FLAT', 'YOUR RENT', 'HIS SOFA', 0.3)] };
  },
  pay(lt, d) {
    lounge([hero], ['peng', 'garyBrows', 'clipboard', 'drifts']);
    hero.root.position.set(LX - 1.0, 0, 1.0); hero.root.rotation.y = 0.9;
    heroFish.visible = true;
    hero.arm(1, 1.3, -0.1);
    hero.face({ lid: 0.55, brow: 0.4, frown: true });
    peng.root.position.set(LX + 1.4, 0, 1.6); peng.root.rotation.y = -0.8;
    peng.flip[1].f.rotation.set(-1.3, 0, 0.3);
    cam([LX + 0.5, 4.8, 11.5 - lt * 0.3], [LX + 0.2, 3.6, 1.2], 44);
    return { overlays: [frost(0.06), card('PAID', '12 FISH', 'TO LIVE IN YOUR OWN FLAT', 0.3)] };
  },
  leave(lt, d) {
    ice([hero], ['gSuit']);
    igloo(0.1);
    const x = 304 - lt * 1.3;
    hero.root.position.set(x, 0, 2.0); hero.root.rotation.y = -Math.PI / 2;
    hero.walk(lt, 1.0, 0.45);
    hero.arm(0, 0.2, 0.25);
    gSuit.position.set(x + 0.3, 0, 3.1); gSuit.rotation.y = -Math.PI / 2;
    hero.face({ lid: 0.55, brow: 0.3, mouth: 0.1 });
    cam([x - 1.5, 5.0, 14.0], [x - 0.6, 3.6, 2.0], 44);
    return { overlays: [{ type: 'snow' }, card('DESTINATION', 'ANTARCTICA', 'REASON: PEACE', 0.3)] };
  },
  rebuild(lt, d) {
    ice([hero]);
    igloo(lerp(0.12, 1, ease(clamp(lt / (d * 0.9)))));
    hero.root.position.set(GX + 4.4, 0, GZ - 1.4); hero.root.rotation.y = -2.3;
    hero.arm(1, 1.6 + Math.max(0, Math.sin(lt * 10)) * 0.4, 0.1); hero.arm(0, 1.6 + Math.max(0, Math.cos(lt * 10)) * 0.4, -0.1);
    hero.face({ lid: 0.3, brow: -0.6, mouth: 0.3 });
    cam([GX + 3.0, 5.4, GZ + 12.0 - lt * 0.3], [GX + 1.6, 2.6, GZ - 3.0], 46);
    return { overlays: [{ type: 'snow' }, card('IGLOO', 'REBUILT', 'BY HAND. AT 5AM.', d * 0.6)] };
  },
  movein(lt, d) {
    ice([hero]);
    igloo(1);
    hero.root.position.set(GX + 0.8, -1.6, GZ + 2.2); hero.root.rotation.y = 0.3;
    hero.legs[0].hip.rotation.x = -1.45; hero.legs[1].hip.rotation.x = -1.45;
    hero.face({ lid: 0.6, smile: true, brow: 0.3 });
    cam([GX + 1.6, 4.2, GZ + 11.5 - lt * 0.3], [GX + 0.6, 2.6, GZ - 1.0], 44);
    return { overlays: [{ type: 'snow' }, card('PEACE', 'FINALLY', 'NEIGHBOURS: 0', 0.3)] };
  },
  peace(lt, d) {
    ice([hero]);
    igloo(1);
    hero.root.position.set(GX + 0.8, -1.6, GZ + 2.2); hero.root.rotation.y = 0.3;
    hero.legs[0].hip.rotation.x = -1.45; hero.legs[1].hip.rotation.x = -1.45;
    hero.face({ lid: 0.85, smile: true, brow: 0.2 });
    cam([GX + 6.0, 6.5, GZ + 18.0 - lt * 0.6], [GX + 0.6, 2.4, GZ - 1.0], 46);
    return { overlays: [{ type: 'snow' }] };
  },
  letter(lt, d) {
    ice([hero], ['letter']);
    igloo(1);
    hero.root.position.set(GX + 2.0, 0, GZ + 3.4); hero.root.rotation.y = 0.1;
    hero.arm(1, 1.3, -0.3); hero.arm(0, 1.3, -0.3);
    hero.face({ lid: 0.3, brow: 0.8, mouth: 0.3, look: [0, -0.6] });
    hero.head.rotation.x = 0.3;
    const p = easeOut(clamp(lt / 0.6));
    envMesh.visible = true; letMesh.visible = false;
    letter.position.set(GX + 2.1, lerp(9, 4.1, p), GZ + 4.9); letter.rotation.set(-0.5, 0, Math.sin(lt * 5) * 0.3 * (1 - p));
    cam([GX + 2.4, 5.6, GZ + 12.0 - lt * 0.3], [GX + 2.0, 4.2, GZ + 3.4], 42);
    return { overlays: [{ type: 'snow' }] };
  },
  from(lt, d) {
    ice([], ['letter']);
    envMesh.visible = true; letMesh.visible = false;
    letter.position.set(300, 4.0, 8.2); letter.rotation.set(0, 0, 0.03);
    cam([300, 4.0, 12.4 - lt * 0.1], [300, 4.0, 8.2], 40);
    return { overlays: [{ type: 'snow' }, card('FROM', 'GARY', 'POSTMARK: YOUR FLAT', 0.2)] };
  },
  sublet(lt, d) {
    ice([], ['letter']);
    envMesh.visible = false; letMesh.visible = true;
    letter.position.set(300, 4.0, 8.2); letter.rotation.set(0, 0, -0.03);
    cam([300, 4.0, 12.3 - lt * 0.2], [300, 4.0, 8.2], 40);
    return { overlays: [{ type: 'snow' }] };
  },
  fish(lt, d) {
    ice([hero]);
    igloo(1);
    hero.root.position.set(GX + 2.0, 0, GZ + 3.4); hero.root.rotation.y = 0.1;
    hero.face({ lid: 0.6, brow: 0.2, mouth: 0.05 });
    cam([GX + 2.0, 5.6, GZ + 9.2 - lt * 0.3], [GX + 2.0, 5.2, GZ + 3.4], 40);
    return { overlays: [{ type: 'snow' }, card('RENT', '12 FISH', '+ BILLS', 0.3)] };
  },
};
