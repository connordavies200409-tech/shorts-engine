import * as E from '../engine.js';
import { kitchen, fridgeTalk, lazyTex } from './kit.js';
import { LX, loungeStage, sitOnSofa } from './lounge.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, fridge, sets, canvasTex,
  mesh, mat, sph, rbox, cap, group, addExtra, Character, allChars } = E;

const FX = 5.0, FZ = -4.4;

// ---------- wrapping paper ----------
const paperTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c8202f'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2f7a3c'; for (let x = -256; x < 512; x += 64) { g.save(); g.translate(x, 0); g.rotate(0.6); g.fillRect(0, -40, 14, 600); g.restore(); }
  g.fillStyle = '#f2c230'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(hash(i) * w, hash(i + 7) * h, 5, 0, 7); g.fill(); }
});
paperTex.wrapS = paperTex.wrapT = THREE.RepeatWrapping; paperTex.repeat.set(1.5, 1.5);
const paperMat = new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.55 });
const ribbon = mat('#f2c230', { metalness: 0.3, roughness: 0.35 });
function wrapped(parent, w, h, d, { bow = true, ribbonY = true } = {}) {
  const g = group(parent);
  mesh(rbox(w, h, d, Math.min(0.15, w / 4)), paperMat, g, [0, h / 2, 0]);
  if (ribbonY) mesh(new THREE.BoxGeometry(w * 0.14, h + 0.02, d + 0.02), ribbon, g, [0, h / 2, 0]);
  mesh(new THREE.BoxGeometry(w + 0.02, h * 0.12, d + 0.02), ribbon, g, [0, h * 0.55, 0]);
  if (bow) for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.16, Math.min(w, d) * 0.05, 10, 24), ribbon, g, [s * Math.min(w, d) * 0.15, h + 0.12, 0], [1, 1, 1], [0, 0, s * 0.6]);
  return g;
}

// presents under the tree + the tree itself (lounge)
const tree = group(sets.lounge, [5.6, 0, -2.8]);
mesh(new THREE.CylinderGeometry(0.35, 0.4, 1.2, 12), '#6a4a2a', tree, [0, 0.6, 0]);
[[3.0, 3.2, 2.6], [2.4, 2.8, 4.4], [1.7, 2.4, 6.0]].forEach(([r, h, y]) => mesh(new THREE.ConeGeometry(r, h, 18), '#2f8a4a', tree, [0, y, 0]));
mesh(new THREE.OctahedronGeometry(0.5), mat('#f2c230', { emissive: '#f2c230', emissiveIntensity: 0.5 }), tree, [0, 7.6, 0]);
for (let i = 0; i < 12; i++) { const a = i * 2.1, y = 2.4 + (i % 4) * 1.1, r = 2.5 - (y - 2) * 0.35; mesh(sph(0.22), ['#e0342f', '#f2c230', '#3a7ad8', '#ffffff'][i % 4], tree, [Math.sin(a) * r, y, Math.cos(a) * r]); }
const pile = group(sets.lounge, [0, 0, 0]);
[[3.6, 1.2, 1.4, 1.4], [6.8, 1.0, 1.0, 1.2], [4.6, 0.8, 0.9, 0.8]].forEach(([x, w, h, d]) => { const p = wrapped(pile, w, h, d); p.position.set(x, 0, -0.6); });

// kitchen: everything wrapped
const kWrapped = group(sets.kitchen);
{ const k = wrapped(kWrapped, 1.4, 1.6, 1.3); k.position.set(-9, 3.53, -4.8);          // the kettle
  const a = wrapped(kWrapped, 1.6, 1.2, 1.2); a.position.set(-6.0, 3.53, -4.7);
  const b = wrapped(kWrapped, 1.0, 2.0, 1.0); b.position.set(-3.2, 3.53, -4.9); b.rotation.y = 0.3;
  const c = wrapped(kWrapped, 2.2, 1.6, 1.8); c.position.set(-1.0, 0, -1.0); c.rotation.y = -0.4;   // the bin
}
addExtra('kWrapped', kWrapped);
// fridge wrap: bands above and below the face, plus a bow
const fWrap = group(fridge.g);
mesh(rbox(4.0, 2.2, 3.2, 0.2), paperMat, fWrap, [0, 1.1, 0.05]);
mesh(rbox(4.0, 3.4, 3.2, 0.2), paperMat, fWrap, [0, 6.6, 0.05]);
mesh(new THREE.BoxGeometry(0.5, 8.4, 3.3), ribbon, fWrap, [0, 4.2, 0.05]);
for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.7, 0.18, 10, 24), ribbon, fWrap, [s * 0.65, 8.55, 0], [1, 1, 1], [0, 0, s * 0.6]);
addExtra('fWrap', fWrap);

// people-sized wrap (head out)
const personWrap = (parent) => wrapped(parent, 3.7, 4.35, 2.1, { bow: false });
const mateBox = personWrap(E.scene); addExtra('mateBox', mateBox);
const heroBox = personWrap(E.scene); addExtra('heroBox', heroBox);
const heroBow = group(hero.head, [0, 1.0, 0]);
for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.32, 0.09, 10, 24), ribbon, heroBow, [s * 0.3, 0, 0], [1, 1, 1], [0, 0, s * 0.6]);
addExtra('heroBow', heroBow);
// gift tag hanging off the hero's box
const tagTex = lazyTex((g, w, h) => {
  g.fillStyle = '#fff8e8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c8202f'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#c8202f'; g.font = '900 38px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('TO: MUM', w / 2, 70);
  g.fillStyle = '#222'; g.font = '800 26px Mont, sans-serif'; g.fillText('FROM: ME x', w / 2, 120);
}, 256, 160);
const tag = group(heroBox, [1.2, 2.6, 1.08]);
const tagMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 });
mesh(new THREE.PlaneGeometry(1.4, 0.875), tagMat, tag, [0, 0, 0.02], [1, 1, 1], [0, 0, -0.12]).castShadow = false;
// lid for the morning reveal
const lid = wrapped(E.scene, 3.9, 0.5, 2.3, { ribbonY: true }); addExtra('lid', lid);

// sellotape roll + strip on the forehead
const tapeRoll = group(hero.arms[1].sh, [0, -2.15, 0.25]);
mesh(new THREE.TorusGeometry(0.32, 0.14, 12, 24), mat('#e8dcb0', { transparent: true, opacity: 0.85, roughness: 0.2 }), tapeRoll, [0, 0, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
addExtra('tapeRoll', tapeRoll);
const strip = mesh(rbox(1.0, 0.28, 0.04, 0.02), mat('#f4ecd0', { transparent: true, opacity: 0.8, roughness: 0.15 }), hero.head, [0.05, 0.5, 0.86], [1, 1, 1], [-0.5, 0, 0.12]);
addExtra('strip', strip);

// Mum
const mum = new Character({ sweater: '#2f7a3c', pants: '#5a4a6a', hair: '#b8b8c0', bun: true, hairCover: 1.2, shoes: '#6a3a2a' });
allChars.push(mum);
mum.root.visible = false;

// ---------- shots ----------
function lounge(chars, show = [], o = {}) { loungeStage(chars, show, { tv: 0, ...o }); }

export const SHOTS = {
  arrive(lt, d) {
    lounge([hero], ['tapeRoll']);
    const p = clamp(lt / (d * 0.55));
    hero.root.position.set(LX + lerp(-5.0, 1.5, easeOut(p)), 0, 1.8); hero.root.rotation.y = lerp(1.2, 0.3, p);
    hero.walk(lt, 1.3, 0.45 * (1 - p));
    sway(hero, lt, 2.2);
    hero.face({ lid: 0.55, smile: true, brow: 0.3 });
    cam([LX + 1.6, 5.8, 14.0 - lt * 0.3], [LX + 2.4, 4.2, -0.5], 44);
    return { overlays: [card('TIME', '2:14 AM', 'PRESENTS WRAPPED: 0', 0.2)] };
  },
  tape(lt, d) {
    lounge([hero], ['tapeRoll', 'strip']);
    hero.root.position.set(LX + 1.5, 0, 1.8); hero.root.rotation.y = 0;
    hero.arm(1, 1.5, -0.35); hero.arm(0, 1.4, -0.1 + Math.sin(lt * 14) * 0.12);
    tapeRoll.rotation.x = lt * 2;
    hero.face({ lid: 0.6, brow: -0.6, mouth: 0.2, look: [0.3, -0.8] });
    hero.head.rotation.x = 0.25;
    cam([LX + 1.6, 5.4, 8.2 - lt * 0.3], [LX + 1.5, 4.6, 1.8], 40);
    return { overlays: [card('SELLOTAPE', 'END: LOST', 'SEARCH PARTY: 1 MAN', 0.3)] };
  },
  forty(lt, d) {
    lounge([hero], ['tapeRoll', 'strip']);
    hero.root.position.set(LX + 1.5, 0, 1.8); hero.root.rotation.y = 0;
    const up = easeOut(clamp((lt - d * 0.5) / 0.4));
    hero.arm(0, 0.6 + up * 2.4, 0.2 - up * 0.3);
    hero.face({ lid: lt > d * 0.6 ? 0.1 : 0.6, brow: 0.9, mouth: 0.3, look: [0, 0.8] });
    cam([LX + 1.5, 5.7, 6.4 - lt * 0.2], [LX + 1.5, 5.6, 1.8], 38);
    return { overlays: [lt > d * 0.6 ? card('FOUND IT', 'FOREHEAD', 'SEARCH TIME: 40 MIN', d * 0.6) : card('TIME SEARCHING', '40 MIN', 'TAPE: STILL LOST', 0.2)] };
  },
  all(lt, d) {
    kitchen([hero], ['kWrapped', 'fWrap', 'strip']);
    hero.root.position.set(lerp(-6.0, 0.5, clamp(lt / d)), 0, 1.6); hero.root.rotation.y = 1.2;
    hero.walk(lt, 1.6, 0.4);
    hero.face({ lid: 0.5, smile: true, brow: 0.4 });
    cam([0.0, 7.0, 17.0 - lt * 0.6], [0.2, 4.0, -2.0], 48);
    return { overlays: [card('ITEMS WRAPPED', '23', 'INCL. THE BIN', 0.3)] };
  },
  fridge(lt, d) {
    kitchen([], ['fWrap']);
    fridgeTalk(lt, d, { brow: 0.9, lid: 0.25, look: [0.2, 0] });
    cam([FX, 4.5, FZ + 12.0 - lt * 0.4], [FX, 3.8, FZ], 42);
    return { overlays: [bubble("MATE. I CAN'T BREATHE.", 360, 300, 0.2)] };
  },
  mate(lt, d) {
    kitchen([hero, mate], ['kWrapped', 'mateBox', 'strip']);
    const p = clamp(lt / (d * 0.5));
    mate.root.position.set(lerp(6.0, 2.2, easeOut(p)), 0, 1.2); mate.root.rotation.y = -0.4;
    mate.walk(lt, 1.2, 0.4 * (1 - p));
    const w = lt > d * 0.62;
    mateBox.visible = w; mateBox.position.set(2.2, 0, 1.2); mateBox.rotation.y = -0.4;
    mate.face(w ? { lid: 0.2, brow: -0.9, frown: true } : { lid: 0.2, brow: 0.6, mouth: 0.4 });
    hero.root.position.set(-1.2, 0, 1.4); hero.root.rotation.y = 0.5;
    hero.face({ lid: 0.5, smile: true, brow: 0.3 });
    hero.arm(1, w ? 0.3 : 1.2, 0.2);
    cam([0.6, 5.8, 14.0 - lt * 0.3], [0.6, 4.2, 0.8], 44);
    return { overlays: [w ? sfx('*SCRUNCH*', 520, 340, '#ffffff', d * 0.62, 76, 0.1) : null] };
  },
  yourself(lt, d) {
    lounge([hero], ['heroBox', 'heroBow', 'strip']);
    hero.root.position.set(LX + 1.0, 0, 1.6); hero.root.rotation.y = 0;
    heroBox.position.set(LX + 1.0, 0, 1.6); heroBox.rotation.y = 0;
    const lab = lt > d * 0.65;
    tag.visible = lab;
    if (!tagMat.map) { tagMat.map = tagTex(); tagMat.needsUpdate = true; }
    hero.face({ lid: 0.55, smile: true, brow: 0.5 });
    sway(hero, lt, 1);
    cam([LX + 1.4, 5.0, 11.5 - lt * 0.4], [LX + 1.2, 3.6, 1.6], 42);
    return { overlays: [lab ? card('LABEL', 'TO: MUM', 'FROM: ME x', d * 0.65) : card('ITEMS WRAPPED', '25', 'INCL. YOU', 0.2)] };
  },
  morning(lt, d) {
    lounge([mum], ['heroBox', 'lid'], { dark: 0 });
    tag.visible = true;
    heroBox.position.set(LX + 1.0, 0, 1.6); heroBox.rotation.y = 0.2;
    lid.position.set(LX + 1.0, 4.35, 1.6); lid.rotation.y = 0.2;
    mum.root.position.set(LX - 2.6, 0, 2.4); mum.root.rotation.y = 0.7;
    mum.arm(1, 1.2, 0.2); mum.arm(0, 0.9, 0.3);
    mum.face({ lid: 0.15, smile: true, brow: 0.5 });
    cam([LX - 0.4, 5.6, 14.0 - lt * 0.4], [LX - 0.2, 4.0, 1.4], 44);
    return { overlays: [card('CHRISTMAS MORNING', '25 DEC', 'MUM: EXCITED', 0.2)] };
  },
  its_you(lt, d) {
    lounge([mum, hero], ['heroBox', 'lid', 'heroBow', 'strip']);
    tag.visible = true;
    heroBox.position.set(LX + 1.0, 0, 1.6); heroBox.rotation.y = 0.2;
    const pop = easeOut(clamp(lt / 0.45));
    lid.position.set(LX + 1.0 + pop * 3.5, 4.35 + Math.sin(pop * Math.PI) * 4, 1.6 + pop * 1.5); lid.rotation.set(pop * 1.2, 0.2, pop * 2.0);
    hero.root.position.set(LX + 1.0, lerp(-2.2, 0, backOut(clamp(lt / 0.5))), 1.6); hero.root.rotation.y = 0.2;
    hero.face({ lid: 0.8, brow: 1, frown: true });
    hero.head.rotation.z = Math.sin(lt * 1.5) * 0.06;
    mum.root.position.set(LX - 2.6, 0, 2.4); mum.root.rotation.y = 0.7;
    mum.arm(0, 0.4, 1.0); mum.arm(1, 0.4, 1.0);
    mum.face({ lid: 0.0, brow: 0.9, mouth: 0.8 });
    cam([LX - 0.9, 5.6, 13.0 - lt * 0.3], [LX - 0.7, 4.3, 1.6], 46);
    return { overlays: [lt > d * 0.35 ? card('MUM GOT', 'YOU', 'NO GIFT RECEIPT', d * 0.35) : null] };
  },
};
