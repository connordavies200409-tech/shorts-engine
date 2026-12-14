import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk } from './kit.js';
import { LX, loungeStage, sitOnSofa } from './lounge.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, peng, phone, bag, fridge, fridgeGlow, sets,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

const FX = 5.0, FZ = -4.4;

// ---------- the takeaway app (redrawn on demand) ----------
const appC = document.createElement('canvas'); appC.width = 300; appC.height = 600;
const appTex = new THREE.CanvasTexture(appC); appTex.colorSpace = THREE.SRGBColorSpace;
const PLACES = [['PIZZA PALACE', '#e0342f'], ['WOK THIS WAY', '#f2a03a'], ['BURGER BARN', '#8a5a2a'], ['CURRY CORNER', '#e8b923'],
  ['THE CHIPPY', '#3a7ad8'], ['SUSHI SAN', '#ff8fa3'], ['TACO TOWN', '#35b06a'], ['NOODLE BAR', '#c0602a'], ['PASTA LA VISTA', '#d84a8a'],
  ['WING WORLD', '#d86a2a'], ['THAI ME UP', '#6a4ad8'], ['BAGEL BOYS', '#c99a62']];
let appKey = '';
function drawApp(mode, scroll = 0, closedN = 0) {
  const key = mode + ':' + Math.round(scroll) + ':' + closedN; if (key === appKey) return; appKey = key;
  const g = appC.getContext('2d'), w = 300, h = 600;
  g.fillStyle = '#f4f4f6'; g.fillRect(0, 0, w, h);
  if (mode === 'basket') {
    g.fillStyle = '#e0342f'; g.fillRect(0, 0, w, 90);
    g.fillStyle = '#fff'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('YOUR BASKET', w / 2, 58);
    g.textAlign = 'left'; g.fillStyle = '#222'; g.font = '800 19px Mont, sans-serif';
    ['DONER LARGE x4', 'CHIPS x6', 'GARLIC MAYO x9', 'FALAFEL x3', 'THE FAN x1', 'BAKLAVA x7'].forEach((l, i) => g.fillText(l, 22, 135 + i * 34));
    g.fillStyle = '#111'; g.font = '900 60px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('£214', w / 2, 430);
    g.fillStyle = '#35c759'; g.beginPath(); g.roundRect(30, 480, w - 60, 76, 38); g.fill();
    g.fillStyle = '#fff'; g.font = '900 30px Mont, sans-serif'; g.fillText('ORDER', w / 2, 528);
    appTex.needsUpdate = true; return;
  }
  const rows = mode === 'kebab' ? [['KEBAB KING', '#e0342f', 'open'], ...PLACES.map(p => [...p, 'closed'])]
    : PLACES.map((p, i) => [...p, i < closedN ? 'closed' : 'open']);
  const y0 = 150 - (scroll % (PLACES.length * 84));
  for (let k = 0; k < rows.length * 2; k++) {
    const r = rows[k % rows.length]; const y = y0 + k * 84; if (y < 90 || y > h + 60) continue;
    const shut = r[2] === 'closed';
    g.fillStyle = shut ? '#e2e2e6' : '#ffffff'; g.fillRect(12, y - 34, w - 24, 72);
    if (mode === 'kebab' && !shut) { g.strokeStyle = '#35c759'; g.lineWidth = 6; g.strokeRect(12, y - 34, w - 24, 72); }
    g.fillStyle = shut ? '#b0b0b8' : r[1]; g.beginPath(); g.arc(48, y + 2, 24, 0, 7); g.fill();
    g.textAlign = 'left'; g.fillStyle = shut ? '#9a9aa2' : '#111'; g.font = '900 20px Mont, sans-serif'; g.fillText(r[0], 84, y - 2);
    g.font = '800 15px Mont, sans-serif'; g.fillStyle = shut ? '#e0342f' : '#35a35a'; g.fillText(shut ? 'CLOSED' : (mode === 'kebab' ? 'OPEN NOW' : 'OPEN · 25 MIN'), 84, y + 22);
  }
  g.fillStyle = '#e0342f'; g.fillRect(0, 0, w, 90);
  g.fillStyle = '#fff'; g.font = '900 34px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('FEED ME', w / 2, 46);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(20, 60, w - 40, 22, 11); g.fill();
  appTex.needsUpdate = true;
}
const phoneGlow = new THREE.PointLight(0x9fc8ff, 0, 8, 1.5); E.scene.add(phoneGlow);

// yoghurt pot
const yog = group(E.scene);
mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.9, 24), '#ffffff', yog, [0, 0, 0]);
mesh(new THREE.CylinderGeometry(0.56, 0.5, 0.45, 24, 1, true), '#ff8fa3', yog, [0, 0.0, 0]);
mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 24), mat('#d9dde2', { metalness: 0.6, roughness: 0.3 }), yog, [0, 0.47, 0]);
addExtra('yog', yog);

// front door at night + Gary's delivery cap
const HX = 60;
const night = mesh(new THREE.PlaneGeometry(3.8, 8.0), new THREE.MeshBasicMaterial({ color: '#1b2140' }), sets.hall, [0, 4.0, -2.69]);
night.castShadow = false; addExtra('night', night);
const capG = group(peng.head, [0, 0.55, 0.05]);
mesh(new THREE.SphereGeometry(0.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#e0342f', capG, [0, 0, 0], [1, 0.7, 1]);
mesh(rbox(1.1, 0.08, 0.8, 0.04), '#e0342f', capG, [0, 0.02, 0.75]);
mesh(rbox(0.5, 0.25, 0.05, 0.03), '#ffffff', capG, [0, 0.35, 0.7], [1, 1, 1], [-0.5, 0, 0]);
addExtra('cap', capG);
function openDoor(a) {   // hinge on the left edge, swinging into the hall
  const th = -1.45 * a, d = sets.hallDoor;
  d.rotation.y = th; d.position.x = -1.9 + 1.9 * Math.cos(th); d.position.z = -2.6 - 1.9 * Math.sin(th);
}

// ---------- staging ----------
function sofa(lt, o = {}) {
  loungeStage([hero], ['phone'], { t: lt, ...o });
  sitOnSofa(hero);
  phone.setTex(appTex);
  phone.g.position.set(LX + 0.3, 3.85, -1.0); phone.g.rotation.set(-0.6, Math.PI, 0); phone.g.scale.setScalar(0.75);
  hero.arm(1, 1.0, -0.3); hero.arm(0, 1.0, -0.2);
  hero.head.rotation.x = 0.3;
  phoneGlow.position.set(LX + 0.4, 5.0, -0.6); phoneGlow.intensity = 6;
}
function screen(lt, tilt = 0) {           // phone screen close-up, held in the lounge
  loungeStage([], ['phone'], { t: lt, tv: 0, dark: 0.5 });
  phone.setTex(appTex); phoneGlow.intensity = 0;
  phone.g.position.set(LX, 5.0, 2.5); phone.g.rotation.set(-0.05, Math.sin(lt * 1.3) * 0.05 + tilt, Math.sin(lt * 1.7) * 0.03); phone.g.scale.setScalar(1);
  cam([LX, 5.0, 5.15], [LX, 5.0, 2.5], 40);
}
function hall(chars, show = []) {
  stage({ set: 'hall', chars, show: ['night', ...show] });
  phoneGlow.intensity = 0; openDoor(0);
}

export const SHOTS = {
  open(lt, d) {
    drawApp('list', lt * 40);
    sofa(lt, { tv: 0 });
    hero.face({ lid: 0.7, smile: true, brow: 0.2, look: [0.2, -0.6] });
    cam([LX + 0.8, 4.8, 11.0 - lt * 0.4], [LX, 3.8, -2.0], 42);
    return { overlays: [card('STATUS', 'GEEKED', 'HUNGER: 11/10', 0.3)] };
  },
  scroll(lt, d) {
    drawApp('list', lt * 520);
    screen(lt);
    return { overlays: [card('TIME SCROLLING', '20 MIN', 'DECIDED: NOTHING', 0.4)] };
  },
  hour(lt, d) {
    drawApp('list', 900 + lt * 300);
    sofa(lt, { tv: 0, dark: 0.55 });
    hero.face({ lid: 0.82, brow: 0.3, mouth: 0.05, look: [0.2, -0.6] });
    hero.arms[1].sh.rotation.x += Math.sin(lt * 14) * 0.04;
    cam([LX + 0.6, 5.0, 8.5 - lt * 0.3], [LX, 4.6, -2.0], 40);
    return { overlays: [card('TIME SCROLLING', '1 HR 14 MIN', 'DECIDED: STILL NOTHING', 0.15)] };
  },
  closed(lt, d) {
    drawApp('list', 600, Math.min(PLACES.length, Math.floor(lt / (d * 0.8) * PLACES.length)));
    screen(lt);
    return { overlays: [lt > d * 0.7 ? sfx('CLOSED', 360, 330, '#ff453a', d * 0.7, 110, -0.1) : null] };
  },
  fridge(lt, d) {
    kitchen([], ['yog']);
    fridgeTalk(lt, d, { brow: 0.5, lid: 0.3, look: [-0.3, -0.2], open: 0.14 });
    const p = backOut(clamp((lt - 0.2) / 0.5));
    yog.position.set(FX - 0.9, 0.9 + p * 0.5, FZ + 2.4 + p * 1.8); yog.rotation.set(0.2, lt, 0);
    cam([FX - 0.6, 4.0, FZ + 10.5 - lt * 0.3], [FX - 0.3, 2.3, FZ], 42);
    return { overlays: [bubble('YOGHURT?', 360, 300, 0.25)] };
  },
  animal(lt, d) {
    kitchen([hero], ['phone']);
    drawApp('list', 600, PLACES.length);
    phone.setTex(appTex);
    hero.root.position.set(1.4, 0, -0.6); hero.root.rotation.y = 0.75;
    hero.arm(1, 1.2, -0.2);
    const v = new THREE.Vector3(); hero.arms[1].hand.getWorldPosition(v);
    phone.g.position.set(v.x, v.y + 0.5, v.z + 0.3); phone.g.rotation.set(-0.4, 0.75, 0); phone.g.scale.setScalar(0.75);
    hero.face({ lid: 0.5, brow: -0.9, mouth: 0.5 + Math.abs(Math.sin(lt * 9)) * 0.3, look: [0.6, 0] });
    hero.head.rotation.y = 0.3; hero.head.rotation.x = -0.1;
    cam([0.2, 5.6, 9.5 - lt * 0.3], [2.0, 4.6, -1.5], 42);
    return { overlays: [bubble("I'M NOT AN ANIMAL.", 360, 300, 0.2)] };
  },
  kebab(lt, d) {
    drawApp(lt > d * 0.5 ? 'kebab' : 'list', lt > d * 0.5 ? 0 : 600, PLACES.length);
    screen(lt);
    return { overlays: [lt > d * 0.5 ? card('OPEN NOW', 'KEBAB KING', 'THE ONLY ONE', d * 0.5) : null] };
  },
  order(lt, d) {
    drawApp('basket');
    screen(lt);
    return { overlays: [card('BASKET', '37 ITEMS', 'INCL. 1 FAN', d * 0.35)] };
  },
  knock(lt, d) {
    hall([hero]);
    const p = clamp(lt / (d * 0.7));
    hero.root.position.set(HX + lerp(4.5, 1.0, easeOut(p)), 0, 1.6); hero.root.rotation.y = lerp(-2.2, Math.PI + 0.2, p);
    hero.walk(lt, 1.6, 0.5 * (1 - p));
    hero.face({ lid: 0.6, smile: true, brow: 0.2 });
    const shake = lt > d * 0.5 && lt < d * 0.5 + 0.9 ? Math.sin(lt * 50) * 0.04 : 0;
    sets.hallDoor.position.z = -2.6 + shake;
    cam([HX + 1.5, 5.8, 13.5 - lt * 0.3], [HX + 0.5, 4.4, -1.5], 44);
    return { overlays: [card('40 MIN LATER', 'KNOCK KNOCK', 'FOOD: INCOMING', 0.2), lt > d * 0.5 ? sfx('*KNOCK KNOCK*', 360, 380, '#ffffff', d * 0.5, 66, -0.06) : null] };
  },
  gary(lt, d) {
    hall([], ['peng', 'garyBrows', 'cap', 'bag']);
    openDoor(easeOut(clamp(lt / 0.5)));
    peng.root.position.set(HX + 0.2, 0, -2.2); peng.root.rotation.y = 0;
    bag.position.set(1.5, 0, -1.9);
    peng.flip[1].f.rotation.set(0, 0, 0.4);
    cam([HX + 0.6, 3.6, 7.0 - lt * 0.3], [HX + 0.5, 2.9, -2.2], 42);
    return { overlays: [card('YOUR DRIVER', 'GARY', 'RATING: 1.2 STARS', 0.35)] };
  },
  fee(lt, d) {
    hall([], ['peng', 'garyBrows', 'cap', 'bag']);
    openDoor(1);
    peng.root.position.set(HX + 0.2, 0, -2.2); peng.root.rotation.y = 0;
    bag.position.set(1.5, 0, -1.9);
    peng.flip[0].f.rotation.set(-1.4, 0, -0.3);     // flipper out: pay up
    peng.head.rotation.z = Math.sin(lt * 2) * 0.03;
    cam([HX + 0.3, 3.8, 5.0 - lt * 0.2], [HX + 0.2, 3.3, -2.2], 40);
    return { overlays: [card('DELIVERY FEE', '12 FISH', 'TIP NOT INCLUDED', 0.4)] };
  },
};
