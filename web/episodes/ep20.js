import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk } from './kit.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, peng, fridge, sets,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

// ---------- advent calendar on the counter ----------
const CX = -11.0, CY = 3.53, CZ = -5.0;
const calCanvas = document.createElement('canvas'); calCanvas.width = 320; calCanvas.height = 380;
const calTex = new THREE.CanvasTexture(calCanvas); calTex.colorSpace = THREE.SRGBColorSpace;
const ORDER = [13, 3, 21, 8, 17, 1, 10, 24, 6, 15, 19, 2, 11, 22, 5, 18, 9, 14, 4, 23, 7, 12, 20, 16];
let calKey = '';
function drawCal(opened) {
  const key = 'o' + opened; if (key === calKey) return; calKey = key;
  const g = calCanvas.getContext('2d'), w = 320, h = 380;
  g.fillStyle = '#c8202f'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#f2c230'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = '#ffffff'; g.font = '900 34px Mont, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ADVENT', w / 2, 40);
  g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(hash(i) * w, 70 + hash(i + 5) * 300, 2 + hash(i + 9) * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 24; i++) {
    const c = i % 4, r = Math.floor(i / 4);
    const x = 26 + c * 70, y = 78 + r * 49, dw = 58, dh = 41;
    if (i < opened) {
      g.fillStyle = '#3a1a10'; g.fillRect(x, y, dw, dh);
      g.fillStyle = '#f4f0e6'; g.fillRect(x - 10, y + 2, 10, dh - 4);
    } else {
      g.fillStyle = '#e8343f'; g.fillRect(x, y, dw, dh);
      g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.setLineDash([5, 4]); g.strokeRect(x, y, dw, dh); g.setLineDash([]);
      g.fillStyle = '#ffffff'; g.font = '900 24px Mont, sans-serif'; g.fillText(String(ORDER[i]), x + dw / 2, y + dh / 2 + 1);
    }
  }
  calTex.needsUpdate = true;
}
function makeCal(parent) {
  const g = group(parent);
  mesh(rbox(3.2, 3.8, 0.35, 0.06), '#a8121e', g, [0, 1.9, 0]);
  mesh(new THREE.PlaneGeometry(3.2, 3.8), new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.6 }), g, [0, 1.9, 0.18]).castShadow = false;
  return g;
}
const cal = makeCal(sets.kitchen); cal.position.set(CX, CY, CZ); cal.rotation.y = 0.18;
addExtra('cal', cal, () => { cal.position.set(CX, CY, CZ); cal.rotation.set(0, 0.18, 0); cal.scale.set(1, 1, 1); });
// held version (being eaten)
const held = makeCal(E.scene);
addExtra('held', held, () => { held.scale.set(0.55, 0.55, 0.55); held.rotation.set(0, 0, 0); });
const crumbs = group(E.scene); const crumbBits = [];
for (let i = 0; i < 14; i++) crumbBits.push(mesh(rbox(0.16, 0.12, 0.04, 0.02), i % 3 ? '#c8202f' : '#3a1a10', crumbs, [0, 0, 0]));
addExtra('crumbs', crumbs);

// ---------- door 25 in the skirting ----------
const DX = 1.1, DZ = -6.12;
const doorCanvas = document.createElement('canvas'); doorCanvas.width = 128; doorCanvas.height = 200;
const doorTex = new THREE.CanvasTexture(doorCanvas); doorTex.colorSpace = THREE.SRGBColorSpace;
let doorDrawn = false;
function drawDoor() {
  if (doorDrawn) return; doorDrawn = true;
  const g = doorCanvas.getContext('2d');
  g.fillStyle = '#2f7a3c'; g.fillRect(0, 0, 128, 200);
  g.strokeStyle = '#f2c230'; g.lineWidth = 8; g.strokeRect(4, 4, 120, 192);
  g.fillStyle = '#f2c230'; g.font = '900 64px Mont, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('25', 64, 80);
  g.beginPath(); g.arc(100, 130, 8, 0, 7); g.fill();
  doorTex.needsUpdate = true;
}
const d25 = group(sets.kitchen, [DX, 0, DZ]);
mesh(rbox(1.7, 2.5, 0.12, 0.05), '#f2c230', d25, [0, 1.25, 0]);
mesh(new THREE.PlaneGeometry(1.4, 2.2), '#0e0a08', d25, [0, 1.1, 0.07]).castShadow = false;
const hinge = group(d25, [-0.7, 0, 0.12]);
mesh(rbox(1.4, 2.2, 0.1, 0.04), new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.5 }), hinge, [0.7, 1.1, 0]);
addExtra('d25', d25, () => { hinge.rotation.y = 0; });

// ---------- shots ----------
function kk(chars = [hero], show = []) { kitchen(chars, ['cal', 'd25', ...show]); peng.root.scale.setScalar(1); drawCal(0); drawDoor(); }
function miniGary(open = 1) {
  hinge.rotation.y = -1.75 * open;
  peng.root.scale.setScalar(0.42);
  peng.root.position.set(DX, 0, DZ + 0.45); peng.root.rotation.y = 0;
}

export const SHOTS = {
  arrive(lt, d) {
    kk([hero]);
    const p = clamp(lt / (d * 0.75));
    hero.root.position.set(lerp(-4.5, -8.0, easeOut(p)), 0, -0.4); hero.root.rotation.y = lerp(-0.4, -2.1, ease(clamp((lt - d * 0.45) / (d * 0.4))));
    hero.walk(lt, 1.3, 0.45 * (1 - p));
    sway(hero, lt, 2.2);
    hero.face({ lid: 0.55, smile: true, brow: 0.3, look: [-0.6, 0.2] });
    cam([-5.0, 6.2, 12.5], [-9.0, 4.6, -3.0], 44);
    return { overlays: [card('TIME', '3:07 AM', 'DAYS TILL XMAS: 8', 0.2)] };
  },
  one(lt, d) {
    kk([hero]);
    const k = clamp((lt - d * 0.45) / 0.2);
    drawCal(k > 0.5 ? 1 : 0);
    hero.root.position.set(CX + 3.0, 0, CZ + 2.4); hero.root.rotation.y = Math.PI + 1.0;
    hero.arm(1, 1.6 + k * 0.3, -0.1);
    sway(hero, lt, 1);
    cam([CX + 0.4, 6.0, CZ + 9.0 - lt * 0.3], [CX + 1.2, 4.8, CZ], 42);
    return { overlays: [k > 0.5 ? card('DOORS OPENED', '1', 'SELF CONTROL: ELITE', d * 0.5) : null] };
  },
  all(lt, d) {
    kk([hero]);
    const n = Math.min(24, Math.floor(1 + lt / (d * 0.8) * 24));
    drawCal(n);
    hero.root.position.set(CX + 3.0, 0, CZ + 2.4); hero.root.rotation.y = Math.PI + 1.0;
    hero.arm(1, 1.7 + Math.sin(lt * 18) * 0.25, -0.1 + Math.sin(lt * 9) * 0.2);
    hero.arm(0, 1.6 + Math.cos(lt * 18) * 0.25, 0.3);
    sway(hero, lt, 1.4);
    cam([CX + 0.4, 5.8, CZ + 8.2 - lt * 0.5], [CX + 1.0, 4.9, CZ], 42);
    return { overlays: [n >= 24 ? card('DOORS OPENED', '24 / 24', 'SELF CONTROL: GONE', 0) : sfx(String(n), 560, 330, '#ffe94a', 0, 110, 0.1)] };
  },
  cardboard(lt, d) {
    kk([hero], ['held', 'crumbs']);
    cal.visible = false;
    hero.root.position.set(-4.0, 0, 0.2); hero.root.rotation.y = 0.15;
    hero.arm(0, 1.5, -0.25); hero.arm(1, 1.5, -0.25);
    const chomp = Math.abs(Math.sin(lt * 10));
    hero.face({ lid: 0.6, mouth: chomp, brow: -0.2 });
    hero.head.rotation.x = -0.05 + chomp * 0.06;
    const eaten = clamp(lt / (d * 0.95));
    const hv = new THREE.Vector3(); hero.head.getWorldPosition(hv);
    held.position.set(hv.x + 0.15, hv.y - 1.75, hv.z + 1.3);
    held.scale.set(0.55, 0.55 * (1 - eaten * 0.8), 0.55);
    held.rotation.set(0.05, 0.15, Math.sin(lt * 10) * 0.04);
    crumbBits.forEach((c, i) => {
      const ph = (lt * 1.4 + i / crumbBits.length) % 1;
      c.position.set(hv.x + (hash(i) - 0.5) * 1.6, hv.y - 0.6 - ph * 5, hv.z + 1.2 + hash(i + 3) * 0.4);
      c.rotation.set(ph * 9, i, ph * 6);
    });
    cam([-3.6, 5.4, 9.0], [-3.9, 4.8, 0.2], 40);
    return { overlays: [sfx('CRUNCH', 520, 360, '#ffffff', 0.15, 84, 0.12), card('FIBRE INTAKE', '100%', 'CHOCOLATE: 0%', 0.6)] };
  },
  fridge(lt, d) {
    kk([]);
    fridgeTalk(lt, d, { brow: -0.8, lid: 0.45, look: [-0.3, -0.1] });
    cam([4.8, 4.4, 6.2 - lt * 0.25], [5.0, 2.7, -2.8], 42);
    return { overlays: [bubble('MATE. THAT WAS MINE.', 360, 300, 0.2), card('PROPERTY OF', 'THE FRIDGE', 'IT HAD HIS NAME ON IT', d * 0.5)] };
  },
  door25(lt, d) {
    kk([]);
    cam([3.4, 3.2, 3.5 - lt * 0.3], [0.6, 2.0, -5.0], 44);
    return { overlays: [{ type: 'qmarks', x: 430, y: 300, at: d * 0.45 }] };
  },
  open25(lt, d) {
    kk([], ['peng', 'garyBrows']);
    const o = easeOut(clamp((lt - d * 0.35) / 0.5));
    miniGary(o);
    peng.root.visible = o > 0.2;
    cam([DX + 0.6, 1.4, DZ + 4.2 - lt * 0.3], [DX, 1.1, DZ], 40);
    return { overlays: [sfx('*CREAK*', 470, 330, '#ffffff', d * 0.35, 78, 0.1)] };
  },
  gary(lt, d) {
    kk([], ['peng', 'garyBrows']);
    miniGary(1);
    peng.head.rotation.z = Math.sin(lt * 2) * 0.04;
    cam([DX, 1.55, DZ + 3.0 - lt * 0.2], [DX, 1.45, DZ], 38);
    return { overlays: [card('DOOR 25', 'GARY', 'NOT CHOCOLATE', 0.15)] };
  },
  rent(lt, d) {
    kk([hero], ['peng', 'garyBrows']);
    miniGary(1);
    peng.root.rotation.y = 0.35;
    peng.flip[1].f.rotation.set(-1.4, 0, 0.3);
    hero.root.position.set(-1.2, 0, -2.6); hero.root.rotation.y = 0.6;
    hero.head.rotation.x = 0.35;
    hero.face({ lid: 0.15, brow: 1, frown: true, look: [0.5, -0.8] });
    cam([3.4, 5.0, 8.0 - lt * 0.25], [-0.2, 3.0, -3.8], 46);
    return { overlays: [lt > d * 0.45 ? card('DECEMBER RENT', '24 CHOCOLATES', 'STATUS: EATEN', d * 0.45) : null] };
  },
};
