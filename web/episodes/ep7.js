import * as E from '../engine.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, peng, sets, setInfo,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, Character, allChars } = E;

// ---------- kebab shop at x = -400 ----------
const KX = -400;
const shop = group(E.scene, [KX, 0, 0]); sets.shop = shop;
setInfo.shop = { center: [KX, 0, 0], bg: '#f6e7b8' };
const CZ = -1.5;  // counter front
{
  const tileTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#f1f1ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#d64541'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); });
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(10, 10);
  const fl = mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.5 }), shop, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); fl.castShadow = false;
  mesh(new THREE.PlaneGeometry(40, 20), '#f6e7b8', shop, [0, 10, -7]).castShadow = false;
  mesh(new THREE.PlaneGeometry(40, 1.2), '#d64541', shop, [0, 9.4, -6.95]).castShadow = false;
  // counter with glass
  mesh(rbox(12, 3.4, 2.4, 0.15), '#c9ccd1', shop, [0, 1.7, CZ - 1.2]);
  mesh(rbox(12.2, 0.25, 2.6, 0.08), '#e9ecef', shop, [0, 3.5, CZ - 1.2]);
  const glass = mesh(new THREE.BoxGeometry(6, 1.3, 0.06), mat('#dff4ff', { transparent: true, opacity: 0.35, roughness: 0.05 }), shop, [-2.5, 4.3, CZ - 0.3], [1, 1, 1], [-0.35, 0, 0]);
  glass.castShadow = false;
  // salad trays
  ['#5cb848', '#e24a3a', '#f2e6c9', '#9b59b6'].forEach((c, i) => mesh(rbox(1.2, 0.3, 1.2, 0.1), c, shop, [-4.6 + i * 1.4, 3.75, CZ - 1.4]));
  // menu board
  const menu = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#1d1d1f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c230'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#f2c230'; g.font = '900 40px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('KEBAB KING', w / 2, 56);
    g.fillStyle = '#fff'; g.font = '800 26px Mont, sans-serif'; g.textAlign = 'left';
    [['DONER', '£7.50'], ['CHIPS', '£3.00'], ['GARLIC SAUCE', '£0.50'], ['THE FAN', '???']].forEach(([a, b], i) => { g.fillText(a, 40, 110 + i * 38); g.textAlign = 'right'; g.fillText(b, w - 40, 110 + i * 38); g.textAlign = 'left'; });
  });
  shop.userData.menu = menu;
  mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ map: menu }), shop, [-1, 7.2, -6.9]);
}
// doner spit
const spit = group(shop, [3.5, 3.6, -4.8]);
mesh(new THREE.CylinderGeometry(0.06, 0.06, 5, 8), mat('#bbbbbb', { metalness: 0.8 }), spit, [0, 2.2, 0]);
const meat = mesh(new THREE.CylinderGeometry(0.9, 0.55, 3.2, 20), mat('#8a4a22', { roughness: 0.8 }), spit, [0, 2.1, 0]);
for (let i = 0; i < 10; i++) mesh(sph(0.18), '#6d3714', meat, [Math.sin(i * 2.4) * 0.75, (hash(i) - 0.5) * 2.6, Math.cos(i * 2.4) * 0.75], [1, 0.6, 1]);
mesh(rbox(1.0, 4.6, 0.3, 0.1), mat('#ff7a2a', { emissive: '#ff5a10', emissiveIntensity: 0.6 }), spit, [0, 2.1, -1.0]);
// ceiling fan
function makeFan(parent) {
  const f = group(parent);
  mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.5, 20), '#e9e9e9', f, [0, 0, 0]);
  const blades = group(f, [0, -0.1, 0]);
  for (let i = 0; i < 4; i++) {
    const b = group(blades); b.rotation.y = i * Math.PI / 2;
    mesh(rbox(2.4, 0.06, 0.6, 0.03), '#a5683a', b, [1.45, 0, 0]);
  }
  f.userData.blades = blades;
  return f;
}
const ceilingFan = makeFan(shop); ceilingFan.position.set(-1.5, 9.2, 1.5);
mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), '#999', shop, [-1.5, 9.9, 1.5]);

// kebab guy
const guy = new Character({ sweater: '#ffffff', pants: '#3a3a40', hair: '#1f1a18', hairCover: 1.05, hem: '#d64541' });
allChars.push(guy);
mesh(cap(0.09, 0.7), '#1f1a18', guy.head, [0, -0.32, 0.93], [1, 1, 0.7], [0, 0, Math.PI / 2]);  // moustache
const apron = mesh(rbox(1.6, 1.8, 0.12, 0.06), '#d64541', guy.torso, [0, -1.3, 0.62]);

// the fan wrapped in a pitta (held by hero or on counter)
const fanWrap = group(E.scene);
{
  mesh(new THREE.ConeGeometry(0.75, 2.2, 24), '#e8c88f', fanWrap, [0, -0.4, 0], [1, 1, 1], [Math.PI, 0, 0]);
  mesh(new THREE.TorusGeometry(0.7, 0.12, 8, 24), '#f2e6c9', fanWrap, [0, 0.7, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  const f = makeFan(fanWrap); f.position.set(0, 0.95, 0); f.scale.setScalar(0.42);
  fanWrap.userData.blades = f.userData.blades;
  mesh(sph(0.16), '#5cb848', fanWrap, [0.4, 0.75, 0.2]); mesh(sph(0.13), '#e24a3a', fanWrap, [-0.35, 0.78, 0.25]);
}
addExtra('fanWrap', fanWrap, () => { fanWrap.position.set(0, 0, 0); fanWrap.rotation.set(0, 0, 0); fanWrap.scale.setScalar(1); if (fanWrap.parent !== E.scene) E.scene.add(fanWrap); });

const garyBrows = group(peng.head);
for (const s of [-1, 1]) mesh(cap(0.04, 0.28), '#111111', garyBrows, [s * 0.3, 0.42, 0.72], [1, 1, 0.6], [0, 0, Math.PI / 2 - s * 0.35]);
addExtra('garyBrows', garyBrows);

function shopStage(chars, show = []) {
  stage({ set: 'shop', chars, show });
  guy.root.position.set(KX + 0.5, 0, CZ - 3.8); guy.root.rotation.y = 0;
  hero.root.position.set(KX - 0.5, 0, CZ + 2.5); hero.root.rotation.y = Math.PI;
}
const bite0 = (lt, d) => lt > d * 0.6;
const spin = (t) => { ceilingFan.userData.blades.rotation.y = t * 9; meat.rotation.y = t * 1.2; };
function windLines(ctx, age, gt, W, H) {
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const y = 250 + hash(i) * 700, x = ((age * 1400 + hash(i + 4) * W * 2) % (W + 300)) - 150;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90 + hash(i + 2) * 80, y - 10); ctx.stroke();
  }
}

export const SHOTS = {
  enter(lt, d) {
    shopStage([hero, guy]); spin(lt);
    const p = clamp(lt / (d * 0.8));
    hero.root.position.set(KX + lerp(-5, -1, easeOut(p)), 0, CZ + 3.5); hero.root.rotation.y = Math.PI - 0.6 * (1 - p);
    hero.walk(lt, 1.2, 0.45 * (1 - p)); sway(hero, lt, 2.4);
    guy.face({ lid: 0.3, brow: 0.2 });
    cam([KX + 4.5, 6.5, CZ + 13], [KX - 0.5, 4.2, CZ - 1.5], 44);
    return { overlays: [card('VISITS THIS WEEK', '6', "IT'S TUESDAY", 0.2)] };
  },
  guy_sigh(lt, d) {
    shopStage([guy]); spin(lt);
    const s = Math.sin(clamp(lt / d) * Math.PI);
    guy.face({ lid: 0.55 + s * 0.3, brow: 0.6, frown: true });
    guy.body.position.y = 5.55 - s * 0.15; guy.head.rotation.x = s * 0.15;
    cam([KX + 0.5, 5.4, CZ + 1.8 - lt * 0.2], [KX + 0.5, 5.3, CZ - 3.8], 40);
    return { overlays: [sfx('*SIGH*', 520, 280, '#ffffff', 0.3, 70, 0.1)] };
  },
  order(lt, d) {
    shopStage([hero, guy]); spin(lt);
    const r = easeOut(clamp(lt / 0.4));
    hero.root.rotation.y = 0; hero.root.position.set(KX - 1.2, 0, CZ + 3.2);
    hero.arm(1, 2.6 * r, 0.25);
    hero.face({ lid: 0.6, smile: true, look: [0.3, 0.8] });
    hero.head.rotation.x = -0.3 * r;
    cam([KX - 1.0, 5.0, CZ + 12], [KX - 1.3, 6.0, CZ + 1], 44);
    return { overlays: [lt > d * 0.5 ? sfx('THAT ONE', 470, 230, '#ffd23f', d * 0.5, 76, 0.08) : null] };
  },
  thats_fan(lt, d) {
    shopStage([guy]); spin(lt);
    guy.face({ lid: 0.45, brow: -0.6 }); guy.talk(lt, 9, 0.7);
    guy.arm(1, 0.4, 2.3);
    cam([KX + 0.6, 6.4, CZ + 4 - lt * 0.2], [KX + 0.2, 6.2, CZ - 3.8], 46);
    return { overlays: [bubble("MATE. THAT'S THE FAN.", 360, 260, 0.1)] };
  },
  anyway(lt, d) {
    shopStage([hero, guy]); spin(lt);
    hero.root.position.set(KX - 0.8, 0, CZ + 2.2); hero.root.rotation.y = Math.PI - 0.2;
    hero.arm(1, 1.5, -0.1); hero.face({ lid: 0.55, smile: true });
    guy.face({ lid: 0.5, brow: 0.9, frown: true });
    cam([KX + 3.5, 6.0, CZ + 8], [KX, 5.0, CZ - 2], 42);
    return { overlays: [card('ORDER', '1x FAN', '+ EXTRA GARLIC SAUCE', 0.15)] };
  },
  wraps(lt, d) {
    shopStage([guy], ['fanWrap']); spin(lt);
    fanWrap.position.set(KX + 0.4, 3.62 + 1.1, CZ - 1.2);
    fanWrap.userData.blades.rotation.y = lt * 14;
    const roll = easeOut(clamp(lt / (d * 0.7)));
    fanWrap.scale.set(1, lerp(0.2, 1, roll), 1);
    guy.arm(0, 1.3, -0.3); guy.arm(1, 1.3, -0.3);
    guy.face({ lid: 0.6, brow: 0.9, frown: true, look: [0, -0.8] });
    cam([KX + 0.4, 6.4, CZ + 4.5], [KX + 0.4, 4.4, CZ - 1.6], 42);
    return { overlays: [lt > d * 0.7 ? sfx('VOILÀ', 520, 290, '#ffd23f', d * 0.7, 80, 0.1) : null] };
  },
  home(lt, d) {
    stage({ chars: [hero], show: ['fanWrap'] });
    hero.root.position.set(-1, 0, 0);
    hero.arms[1].sh.add(fanWrap); fanWrap.position.set(0, -2.2, 0.3); fanWrap.rotation.set(1.4, 0, 0); fanWrap.scale.setScalar(0.62);
    hero.arm(1, bite0(lt, d) ? 2.15 : 1.5, bite0(lt, d) ? -0.35 : 0.3);
    fanWrap.userData.blades.rotation.y = lt * 16;
    const bite = bite0(lt, d);
    hero.face({ lid: 0.6, mouth: bite ? 0.9 : 0.4 });
    cam([-0.6, 5.2, 7.5 - lt * 0.3], [-1, 4.8, 0], 40);
    return { overlays: [bite ? sfx('CLANK', 520, 300, '#ffffff', d * 0.6, 84, 0.1) : null] };
  },
  aircon(lt, d) {
    stage({ chars: [hero], show: ['fanWrap'] });
    hero.root.position.set(-1, 0, 0);
    hero.arms[1].sh.add(fanWrap); fanWrap.position.set(0, -2.2, 0.3); fanWrap.rotation.set(1.2, 0, -0.9); fanWrap.scale.setScalar(0.62);
    hero.arm(1, 1.75, 0.55);
    fanWrap.userData.blades.rotation.y = lt * 22;
    hero.face({ lid: 0.85, smile: true, brow: 0.4 });
    hero.head.position.x = Math.sin(lt * 40) * 0.03;
    cam([-0.8, 5.0, 8.6 - lt * 0.2], [0.2, 4.6, 0], 40);
    return { overlays: [{ type: 'custom', draw: windLines }, card('BILL', '£14.50', 'FOR ONE (1) FAN', 0.3)] };
  },
  gary(lt, d) {
    stage({ set: 'ice', chars: [], show: ['peng', 'garyBrows'] });
    peng.root.position.set(300, 0, 0); peng.root.rotation.y = 0;
    peng.head.rotation.y = Math.sin(lt * 0.9) * 0.25;
    peng.body.rotation.z = Math.sin(lt * 1.5) * 0.03;
    cam([300, 3.9, 7.4 - lt * 0.35], [300, 3.2, 0], 40);
    return { overlays: [{ type: 'snow' }, card('GARY', 'JEALOUS', "DOESN'T KNOW WHY", 0.3)] };
  },
};
