import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk } from './kit.js';
import { gown, heldShoes, socksOn, makeFF, keeper, driver, SX, IX, BX, bus, streetStage, busInside, seat, IGLOO, ensureLabels, quiet } from './gkit.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, peng, fridge, fridgeGlow, sets,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

const FX = 5.0, FZ = -4.4;
const [GX, GZ] = IGLOO;          // igloo door on the ice
const ff = makeFF(E.scene); addExtra('ff', ff, () => { ff.scale.setScalar(1); ff.rotation.set(0, 0, 0); });
function ffInHands(rx = 0) {     // box held out in front of the chest
  const v = new THREE.Vector3(); hero.torso.getWorldPosition(v);
  const ry = hero.root.rotation.y;
  ff.position.set(v.x + Math.sin(ry) * 1.6, v.y - 0.5, v.z + Math.cos(ry) * 1.6); ff.rotation.set(rx, ry, 0);
  hero.arm(0, 1.35, -0.25); hero.arm(1, 1.35, -0.25);
}
function iceStage(chars = [], show = []) { stage({ set: 'ice', chars, show }); quiet(); ensureLabels(); }
function shopStage(chars, show = []) { stage({ set: 'shop', chars, show }); quiet(); ensureLabels(); keeper.root.position.set(SX + 2.5, 0, -0.4); keeper.root.rotation.y = 0; }
const countFx = (d) => ({ type: 'custom', draw: (ctx, age) => {
  const n = Math.min(11, 1 + Math.floor(age / (d * 0.85) * 11));
  ctx.save(); ctx.font = '900 120px Mont, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 22; ctx.strokeStyle = '#0b0b0b'; ctx.strokeText(String(n), 560, 380); ctx.fillStyle = '#ffe94a'; ctx.fillText(String(n), 560, 380); ctx.restore();
} });

export const SHOTS = {
  friday(lt, d) {
    kitchen([hero]); quiet(); ensureLabels();
    hero.root.position.set(-1.5, 0, 0.8); hero.root.rotation.y = 0.1;
    sway(hero, lt, 1.2);
    const fist = easeOut(clamp((lt - d * 0.55) / 0.4));
    hero.arm(1, 0.4 + fist * 1.4, 0.2 + fist * 1.2);
    hero.face({ lid: 0.6, brow: -0.6 * fist, smile: fist > 0.5, mouth: 0.1 });
    cam([-1.3, 5.6, 12.0 - lt * 0.3], [-1.3, 4.6, 0.6], 42);
    return { overlays: [card('TODAY', 'FRIDAY', 'RENT DUE: 12 FISH', 0.3)] };
  },
  need(lt, d) {
    kitchen([]); quiet();
    fridgeTalk(lt, d, { brow: 0.8, lid: 0.3, look: [0, -0.4], open: 0.35 });
    cam([FX - 0.6, 4.4, FZ + 10.5 - lt * 0.3], [FX - 0.3, 3.0, FZ], 42);
    return { overlays: [card('FISH IN FLAT', '0', 'YOGHURTS: 3', 0.3)] };
  },
  shop(lt, d) {
    shopStage([hero, keeper]);
    const p = clamp(lt / (d * 0.6));
    hero.root.position.set(SX + lerp(-5.5, -0.6, easeOut(p)), 0, 4.4); hero.root.rotation.y = lerp(1.5, Math.PI - 0.6, p);
    hero.walk(lt, 1.4, 0.45 * (1 - p));
    hero.face({ lid: 0.6, smile: true, brow: 0.2 });
    keeper.face({ lid: 0.4, brow: 0.3, mouth: 0.1 });
    cam([SX + 3.2, 6.0, 14.5 - lt * 0.3], [SX + 1.0, 4.0, 0.5], 44);
    return { overlays: [card('FISH IN STOCK', '0', 'CRISPS: 400', d * 0.6)] };
  },
  keeper(lt, d) {
    shopStage([keeper]);
    keeper.face({ lid: 0.45, brow: -0.4, look: [0, 0] }); keeper.talk(lt, 10, 0.8);
    keeper.head.rotation.z = Math.sin(lt * 2) * 0.05;
    cam([SX + 2.5, 5.6, 8.4 - lt * 0.2], [SX + 2.5, 4.9, -0.4], 40);
    return { overlays: [bubble("MATE. IT'S 4AM.", 360, 300, 0.2)] };
  },
  fingers(lt, d) {
    shopStage([hero, keeper], ['ff']);
    hero.root.position.set(SX - 0.4, 0, 4.4); hero.root.rotation.y = -0.4;
    ffInHands(-0.2);
    hero.face({ lid: 0.55, smile: true, brow: 0.6 });
    keeper.face({ lid: 0.5, brow: 0.6, frown: true });
    cam([SX + 0.2, 5.8, 14.5 - lt * 0.3], [SX + 0.8, 4.0, 2.0], 44);
    return { overlays: [card('FISH FINGERS', 'x12', 'BASICALLY FISH', 0.3)] };
  },
  bus(lt, d) {
    streetStage([hero], ['ff']);
    const p = easeOut(clamp(lt / (d * 0.6)));
    bus.position.set(lerp(-40, 0, p), 0, -4.5);
    hero.root.position.set(BX + 4.0, 0, 1.6); hero.root.rotation.y = -1.2;
    ffInHands();
    hero.face({ lid: 0.6, smile: true, brow: 0.3 });
    cam([BX + 1.5, 4.6, 23.0 - lt * 0.3], [BX + 1.0, 3.6, -3.0], 50);
    return { overlays: [lt > d * 0.5 ? card('NIGHT BUS', 'N29', 'TO: ANTARCTICA', d * 0.5) : null] };
  },
  driver(lt, d) {
    busInside([driver], [], lt);
    driver.root.position.set(IX + 12.3, 0.1, 0.8); driver.root.rotation.y = -Math.PI / 2;
    driver.legs[0].hip.rotation.x = -1.45; driver.legs[1].hip.rotation.x = -1.45;
    driver.arm(0, 1.3, -0.1); driver.arm(1, 1.3, -0.1);
    driver.face({ lid: 0.55, brow: 0.7, mouth: 0.2 });
    driver.head.rotation.y = 0.6;
    cam([IX + 5.8, 5.8, 6.0], [IX + 12.0, 4.8, 0.8], 44);
    return { overlays: [bubble('AGAIN?', 300, 300, 0.25)] };
  },
  month(lt, d) {
    busInside([driver], [], lt);
    driver.root.position.set(IX + 12.3, 0.1, 0.8); driver.root.rotation.y = -Math.PI / 2;
    driver.legs[0].hip.rotation.x = -1.45; driver.legs[1].hip.rotation.x = -1.45;
    driver.arm(0, 1.3, -0.1); driver.arm(1, 1.3, -0.1);
    driver.face({ lid: 0.6, brow: 0.9, frown: true });
    driver.head.rotation.y = 0.6;
    cam([IX + 5.8, 5.8, 6.0], [IX + 12.0, 4.8, 0.8], 44);
    return { overlays: [card('TRIPS TO ANTARCTICA', '4', 'THIS MONTH', 0.2)] };
  },
  sleep(lt, d) {
    busInside([hero], ['ff'], lt);
    seat(hero, -4.4);
    hero.root.position.y = 0.35;
    hero.head.rotation.set(0.2, 0, 0.35 + Math.sin(lt * 2) * 0.04);
    hero.face({ lid: 1, smile: true });
    ff.position.set(IX - 4.4, 3.2, -0.9); ff.rotation.set(-1.2, 0, 0);
    hero.arm(0, 0.8, -0.2); hero.arm(1, 0.8, -0.2);
    cam([IX - 4.2, 5.0, 6.5], [IX - 4.4, 4.2, -2.0], 42);
    return { overlays: [{ type: 'zzz' }, card('STOPS MISSED', '41', 'FISH FINGERS: 12', 0.3)] };
  },
  wake(lt, d) {
    iceStage([hero], ['ff']);
    hero.root.position.set(298.0, 0, 2.0); hero.root.rotation.y = lerp(0.6, -0.4, ease(clamp(lt / d)));
    ffInHands();
    hero.face({ lid: 0.3, brow: 0.9, mouth: 0.4 });
    cam([299.0, 5.6, 13.0 - lt * 0.4], [297.5, 3.8, 0.0], 44);
    return { overlays: [{ type: 'snow' }, card('LAST STOP', 'ANTARCTICA', 'NEXT BUS: MARCH', 0.3)] };
  },
  knock(lt, d) {
    iceStage([hero], ['ff']);
    hero.root.position.set(GX + 1.8, 0, GZ + 2.4); hero.root.rotation.y = Math.PI + 0.6;
    hero.arm(1, 1.6 + Math.max(0, Math.sin(lt * 14)) * 0.3, 0.1);
    hero.arm(0, 1.2, -0.2);
    ff.position.set(GX + 1.0, 3.2, GZ + 2.0); ff.rotation.set(0, 0.6, 0);
    cam([GX + 6.0, 5.4, GZ + 10.0], [GX + 0.5, 3.0, GZ - 1.0], 44);
    return { overlays: [{ type: 'snow' }, lt > d * 0.35 ? sfx('*KNOCK KNOCK*', 360, 420, '#ffffff', d * 0.35, 66, -0.06) : null] };
  },
  gown(lt, d) {
    iceStage([], ['peng', 'garyBrows', 'gown']);
    const p = easeOut(clamp(lt / (d * 0.6)));
    peng.root.position.set(GX, 0, GZ - 1.2 + p * 2.0); peng.root.rotation.y = 0;
    peng.body.rotation.z = Math.sin(lt * 8) * 0.06 * (1 - p);
    cam([GX + 0.8, 3.8, GZ + 8.0 - lt * 0.3], [GX + 0.2, 2.8, GZ], 42);
    return { overlays: [{ type: 'snow' }, card('GARY', 'OFF DUTY', 'STILL CHARGING', d * 0.4)] };
  },
  hand(lt, d) {
    iceStage([hero], ['peng', 'garyBrows', 'gown', 'ff']);
    peng.root.position.set(GX, 0, GZ + 0.8); peng.root.rotation.y = 0.5;
    hero.root.position.set(GX + 3.2, 0, GZ + 3.6); hero.root.rotation.y = -2.3;
    const p = easeOut(clamp((lt - 0.2) / (d * 0.6)));
    ff.position.set(lerp(GX + 2.2, GX + 0.6, p), lerp(3.6, 2.4, p), lerp(GZ + 2.6, GZ + 1.8, p)); ff.rotation.set(0, 0.5, 0);
    hero.arm(1, 1.4, -0.3); hero.arm(0, 1.4, -0.3);
    peng.flip[0].f.rotation.set(-1.3 * p, 0, -0.4 * p); peng.flip[1].f.rotation.set(-1.3 * p, 0, 0.4 * p);
    hero.face({ lid: 0.55, smile: true, brow: 0.5 });
    cam([GX - 2.5, 5.0, GZ + 11.0 - lt * 0.3], [GX + 1.2, 3.0, GZ + 1.5], 44);
    return { overlays: [{ type: 'snow' }] };
  },
  stare(lt, d) {
    iceStage([], ['peng', 'garyBrows', 'gown', 'ff']);
    peng.root.position.set(GX, 0, GZ + 0.8); peng.root.rotation.y = 0;
    peng.flip[0].f.rotation.set(-1.3, 0, -0.4); peng.flip[1].f.rotation.set(-1.3, 0, 0.4);
    ff.position.set(GX, 2.0, GZ + 2.0); ff.rotation.set(-0.6, 0, 0);
    peng.head.rotation.x = 0.35;
    cam([GX, 4.8, GZ + 8.0 - lt * 0.4], [GX, 2.8, GZ + 0.8], 40);
    return { overlays: [{ type: 'snow' }, card('SILENCE', '14 SECONDS', 'WIND: LOUD', d * 0.5)] };
  },
  count(lt, d) {
    iceStage([], ['peng', 'garyBrows', 'gown', 'ff']);
    peng.root.position.set(GX, 0, GZ + 0.8); peng.root.rotation.y = 0;
    peng.flip[0].f.rotation.set(-1.3, 0, -0.4); peng.flip[1].f.rotation.set(-1.3 + Math.max(0, Math.sin(lt * 18)) * 0.3, 0, 0.4);
    ff.position.set(GX, 2.0, GZ + 2.0); ff.rotation.set(-0.6, 0, 0);
    peng.head.rotation.x = 0.4;
    cam([GX + 0.3, 4.6, GZ + 7.2], [GX, 2.8, GZ + 0.8], 40);
    return { overlays: [{ type: 'snow' }, countFx(d)] };
  },
  eleven(lt, d) {
    iceStage([], ['peng', 'garyBrows', 'gown', 'ff']);
    peng.root.position.set(GX, 0, GZ + 0.8); peng.root.rotation.y = 0;
    peng.flip[0].f.rotation.set(-1.3, 0, -0.4); peng.flip[1].f.rotation.set(-1.3, 0, 0.4);
    ff.position.set(GX, 2.0, GZ + 2.0); ff.rotation.set(-0.6, 0, 0);
    cam([GX, 3.7, GZ + 4.4 - lt * 0.2], [GX, 3.5, GZ + 0.8], 38);
    return { overlays: [{ type: 'snow' }, card('COUNT', '11', 'AGREED: 12', 0.1)] };
  },
  ate(lt, d) {
    iceStage([hero]);
    hero.root.position.set(GX + 3.2, 0, GZ + 3.6); hero.root.rotation.y = -0.3;
    hero.face({ lid: 0.5, smile: true, brow: 0.9, look: [-0.6, 0.3] });
    hero.head.rotation.z = 0.12;
    cam([GX + 3.0, 5.6, GZ + 9.5 - lt * 0.3], [GX + 3.1, 5.2, GZ + 3.6], 40);
    return { overlays: [{ type: 'snow' }, card('BUS SNACK', '1 FISH FINGER', 'NO REGRETS', 0.2)] };
  },
  shoes(lt, d) {
    iceStage([hero], ['peng', 'garyBrows', 'gown', 'heldShoes', 'sock0', 'sock1']);
    peng.root.position.set(GX, 0, GZ + 0.8); peng.root.rotation.y = 0.5;
    const p = easeOut(clamp((lt - d * 0.3) / 0.5));
    if (p > 0.05) socksOn(); else { E.extras.sock0.obj.visible = false; E.extras.sock1.obj.visible = false; }
    heldShoes.visible = p > 0.05; heldShoes.scale.setScalar(1);
    heldShoes.position.set(GX + 0.4, 2.3 + p * 0.3, GZ + 1.9); heldShoes.rotation.set(0, 0.5, 0);
    peng.flip[0].f.rotation.set(-1.3, 0, -0.4); peng.flip[1].f.rotation.set(-1.3, 0, 0.4);
    hero.root.position.set(GX + 3.2, 0, GZ + 3.6); hero.root.rotation.y = -2.1;
    hero.face({ lid: 0.3, brow: 1, frown: true, look: [0, -0.6] });
    cam([GX - 2.2, 4.8, GZ + 11.5 - lt * 0.3], [GX + 1.4, 2.6, GZ + 1.8], 44);
    return { overlays: [{ type: 'snow' }, p > 0.5 ? card('DEPOSIT', '2 SHOES', 'NON-REFUNDABLE', d * 0.5) : null] };
  },
  wave(lt, d) {
    iceStage([], ['peng', 'garyBrows', 'gown', 'heldShoes']);
    peng.root.position.set(GX + 1.0, 0.45, GZ + 3.0); peng.root.rotation.y = 0.3;
    heldShoes.position.set(GX + 1.15, 0.45, GZ + 3.45); heldShoes.rotation.set(0, 0.3, 0); heldShoes.scale.setScalar(0.85);
    peng.flip[1].f.rotation.set(0, 0, 2.3 + Math.sin(lt * 9) * 0.35);
    cam([GX + 1.6, 3.4, GZ + 14.5 - lt * 0.3], [GX + 1.1, 2.6, GZ + 3.0], 44);
    return { overlays: [{ type: 'snow' }, card('NEW SHOES', 'GARY', 'SIZE: TOO BIG', 0.4)] };
  },
  walk(lt, d) {
    iceStage([hero], ['sock0', 'sock1']);
    socksOn();
    hero.root.position.set(300 + lt * 1.2, 0, 2.0); hero.root.rotation.y = Math.PI / 2;
    hero.walk(lt, 1.0, 0.4);
    hero.face({ lid: 0.7, brow: 1, frown: true });
    hero.body.rotation.z = -0.08;
    cam([302.0 + lt * 1.2, 5.0, 13.0], [300.6 + lt * 1.2, 3.6, 2.0], 44);
    return { overlays: [{ type: 'snow' }, card('DISTANCE HOME', '14,000 KM', 'FOOTWEAR: SOCKS', 0.2)] };
  },
  home(lt, d) {
    kitchen([hero], ['sock0', 'sock1']); quiet();
    socksOn();
    fridge.setFace(true, { lid: 0.3, brow: 0.6, look: [-0.6, 0] });
    const p = clamp(lt / (d * 0.45));
    hero.root.position.set(lerp(-6.0, -1.5, easeOut(p)), 0, 1.0); hero.root.rotation.y = lerp(1.4, 0.3, p);
    hero.walk(lt, 0.8, 0.35 * (1 - p));
    hero.body.rotation.x = 0.12; sway(hero, lt, 1.5);
    hero.face({ lid: 0.85, brow: 1, frown: true });
    cam([0.5, 6.0, 14.0 - lt * 0.3], [0.5, 4.2, -0.5], 46);
    return { overlays: [lt > d * 0.5 ? card('TODAY', 'FRIDAY', 'RENT DUE: 12 FISH', d * 0.5) : null] };
  },
};
