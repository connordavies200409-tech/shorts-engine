import * as E from '../engine.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, peng, pengFish, heroFish, phone, fridge, fridgeGlow, sets } = E;

export // Each shot: (lt, d) => { overlays: [...], shake }
const SHOTS = {
  arrive(lt, d) {
    stage({ chars: [hero] });
    const p = lt / d;
    hero.root.position.set(lerp(-8.5, -3.2, easeOut(p)), 0, 1.5);
    hero.root.rotation.y = 0.55 - p * 0.3;
    hero.walk(lt, 1.3, 0.45);
    sway(hero, lt, 2.2);
    hero.body.rotation.z += Math.sin(lt * 5) * 0.08;
    hero.face({ lid: 0.6, mouth: 0.35, brow: 0.3, look: [0.4, 0] });
    cam([-1.5, 5.2, 17], [-2.5, 4.2, 0]);
    return { overlays: [card('TIME', '3:07 AM', 'ON A TUESDAY')] };
  },
  face_drunk(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(-2, 0, 0);
    sway(hero, lt, 2.4);
    const hic = clamp((lt - d * 0.62) / 0.15);
    const hicK = hic > 0 && hic < 1 ? Math.sin(hic * Math.PI) : 0;
    hero.head.position.y = hicK * 0.18;
    hero.face({ lid: 0.58 - hicK * 0.4, mouth: 0.3 + hicK * 0.6, brow: 0.2, look: [Math.sin(lt * 1.5) * 0.6, 0] });
    cam([-2 + Math.sin(lt) * 0.2, 5.2, 5.6 - lt * 0.25], [-2, 5.15, 0], 38);
    return { overlays: [card('ALCOHOL LEVEL', '97%', 'MOSTLY TEQUILA'), sfx('HIC!', 560, 360, '#ffd23f', d * 0.62, 100, 0.12)] };
  },
  phone(lt, d) {
    stage({ chars: [hero], showPhone: true }); phone.set('order');
    hero.root.position.set(-2, 0, 0);
    sway(hero, lt, 1.2);
    hero.face({ lid: 0.62, mouth: 0.1, smile: true, look: [0, -0.8] });
    hero.head.rotation.x += 0.25;
    phone.g.position.set(-2 + Math.sin(lt * 2) * 0.1, 4.0 + Math.sin(lt * 1.5) * 0.08, 2.4);
    phone.g.rotation.set(-0.25, Math.sin(lt * 1.2) * 0.12, Math.sin(lt * 2) * 0.12);
    hero.arm(1, 1.5, -0.35, 0);
    cam([-1.1, 4.6, 6.2], [-1.9, 4.4, 0], 40);
    return { overlays: [] };
  },
  phone_eta(lt, d) {
    stage({ chars: [hero], showPhone: true }); phone.set('eta');
    hero.root.position.set(-2, 0, 0);
    hero.face({ lid: 0.62, mouth: 0.4, look: [0, -0.8] });
    phone.g.position.set(-2, 4.2, 2.4); phone.g.rotation.set(0, 0, Math.sin(lt * 2) * 0.05);
    cam([-2, 4.15, 6.0 - lt * 0.3], [-2, 4.2, 2.4], 34);
    return { overlays: [] };
  },
  face_think(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(-2, 0, 0);
    sway(hero, lt, 1.2);
    const nah = clamp((lt - d * 0.62) / (d * 0.3));
    hero.head.rotation.y = nah > 0 && nah < 1 ? Math.sin(nah * Math.PI * 4) * 0.3 : 0;
    hero.face({ lid: 0.55, brow: lt < d * 0.6 ? 0.8 : -0.9, mouth: 0.2, look: lt < d * 0.6 ? [0.6, 0.6] : [0, 0], frown: lt >= d * 0.6 });
    cam([-2.6, 5.0, 6.6], [-2, 4.6, 0], 40);
    return { overlays: [lt < d * 0.6 ? { type: 'qmarks', x: 520, y: 270, at: 0 } : sfx('NAH.', 360, 260, '#ffffff', d * 0.6, 110, -0.05)] };
  },
  walk(lt, d) {
    stage({ chars: [hero] });
    const p = lt / d;
    hero.root.position.set(lerp(-3, 2.4, p), 0, lerp(1.5, -0.2, p));
    hero.root.rotation.y = 1.2;
    hero.walk(lt, 1.7, 0.65);
    hero.body.rotation.z += Math.sin(lt * 6) * 0.06;
    hero.face({ lid: 0.5, brow: -0.9, mouth: 0.1, frown: true });
    hero.torso.rotation.x = 0.12;
    cam([lerp(-4, 0.5, p), 4.8, 13], [lerp(-2, 2.5, p), 4.0, 0], 42);
    return { overlays: [sfx('DETERMINED', 360, 230, '#ffd23f', 0.1, 70, -0.04)] };
  },
  door_back(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(4.2, 0, 1.4); hero.root.rotation.y = Math.PI + 0.25;
    sway(hero, lt, 1);
    const reach = easeOut(lt / (d * 0.7));
    hero.arm(0, reach * 1.45, 0.1);
    cam([2.0, 7.6, 7.8 - lt * 0.3], [5.0, 4.8, -2.5], 42);
    return { overlays: [] };
  },
  door_back2(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(4.2, 0, 1.4); hero.root.rotation.y = Math.PI + 0.25;
    hero.arm(0, 1.45, 0.1);
    sway(hero, lt, 0.6);
    const sh = lt > d * 0.5 ? Math.sin(lt * 40) * 0.03 : 0;
    fridge.g.rotation.z = sh;
    cam([3.0, 6.6, 6.2], [5.0, 5.0, -2.5], 38);
    return { overlays: [sfx('*RATTLE*', 470, 280, '#ffffff', d * 0.5, 60, 0.1)] };
  },
  fridge_eyes(lt, d) {
    stage({ chars: [] });
    fridge.g.rotation.z = 0;
    const pop = backOut(clamp(lt / 0.3));
    fridge.setFace(true, { lid: lerp(0.95, 0.05, clamp(lt / 0.25)), brow: 0.6, scale: pop });
    cam([5.0, 3.6, 5.2 + lt * 0.3], [5.0, 3.5, -2.8], 40);
    return { overlays: [sfx('BLINK', 520, 250, '#ffffff', 0.05, 70, 0.1)] };
  },
  fridge_stare(lt, d) {
    stage({ chars: [] });
    const lidv = lt < d * 0.45 ? 0.15 : 0.55;
    fridge.setFace(true, { lid: lidv, brow: lt < d * 0.45 ? 0 : -0.8, look: [0, 0] });
    cam([5.0, 3.7, 4.4 - lt * 0.25], [5.0, 3.45, -2.8], 40);
    return { overlays: [card('TIMES THIS WEEK', '4', 'FRIDGE IS TIRED', 0.2), lt > d * 0.45 ? bubble('MATE. NOT AGAIN.', 360, 330, d * 0.45) : null] };
  },
  climb_in(lt, d) {
    stage({ chars: [hero] });
    const op = easeOut(lt / (d * 0.35));
    fridge.open(op); fridgeGlow.position.set(5, 4, -1.5); fridgeGlow.intensity = op * 30;
    fridge.setFace(true, { lid: 0.55, brow: -0.8 });
    const p = clamp((lt - d * 0.3) / (d * 0.6));
    hero.root.position.set(lerp(3.8, 5.0, p), lerp(0, 1.2, p), lerp(2.6, -2.8, easeOut(p)));
    hero.root.rotation.y = Math.PI;
    hero.root.scale.setScalar(lerp(1, 0.35, p * p));
    hero.torso.rotation.x = p * 0.6;
    hero.arm(0, 2.6 * Math.min(1, p * 2), 0.2); hero.arm(1, 2.6 * Math.min(1, p * 2), 0.2);
    hero.walk(lt, 2, 0.5 * (1 - p));
    const flash = clamp((lt - d * 0.85) / (d * 0.15));
    cam([3.5, 6.2, 9.5], [5, 4.0, -2.5], 42);
    return { overlays: [sfx('WHOOSH', 300, 260, '#ff8a1f', d * 0.35, 100, -0.1), { type: 'flash', a: flash }] };
  },
  antarctica(lt, d) {
    stage({ set: 'ice', chars: [hero] });
    hero.root.position.set(300, 0, 0);
    hero.face({ lid: 0.4, brow: 0.9, mouth: 0.7, look: [0, 0.3] });
    hero.head.rotation.y = Math.sin(lt * 2) * 0.4;
    hero.body.position.y = 5.55;
    const flashIn = 1 - clamp(lt / 0.25);
    cam([300 + lt * 0.8, 9 + lt * 0.5, 24 + lt * 1.2], [300, 4.5, -4], 44);
    return { overlays: [card('TEMPERATURE', '-40°C', 'FEELS LIKE -60', 0.35), { type: 'snow' }, { type: 'flash', a: flashIn }] };
  },
  boxers(lt, d) {
    stage({ set: 'ice', chars: [hero] });
    hero.setBoxers(true);
    hero.root.position.set(300, 0, 0);
    hero.root.position.x += Math.sin(lt * 60) * 0.04;
    hero.face({ lid: 0.35, brow: 0.9, mouth: 0.25, look: [0, -0.6] });
    hero.head.rotation.x = 0.35;
    hero.arm(0, 1.0, -0.5, 0.3); hero.arm(1, 1.0, -0.5, -0.3);
    hero.legs[0].hip.rotation.z = 0.06; hero.legs[1].hip.rotation.z = -0.06;
    cam([300.5, 4.8, 12.5 - lt * 0.6], [300, 3.3, 0], 42);
    return { overlays: [card('OUTFIT', 'BOXERS', '+ ONE (1) SOCK', 0.15), { type: 'snow' }, sfx('SHIVER', 520, 300, '#9fd3ff', 0.1, 64, 0.1)] };
  },
  penguin_arrive(lt, d) {
    stage({ set: 'ice', chars: [hero], showPeng: true });
    hero.setBoxers(true);
    hero.root.position.set(298.2, 0, 0); hero.root.rotation.y = 0.5;
    hero.face({ lid: 0.55, brow: 0.5, mouth: 0.4, look: [0.8, -0.3] });
    hero.arm(0, 1.0, -0.5, 0.3); hero.arm(1, 1.0, -0.5, -0.3);
    const p = easeOut(lt / (d * 0.8));
    peng.root.position.set(lerp(310, 302.5, p), 0, 0.6); peng.root.rotation.y = -0.6;
    peng.body.rotation.z = Math.sin(lt * 10) * 0.12 * (1 - p * 0.7);
    peng.flip[0].f.rotation.z = -0.3 - Math.abs(Math.sin(lt * 10)) * 0.3; peng.flip[1].f.rotation.z = 0.3 + Math.abs(Math.sin(lt * 10)) * 0.3;
    cam([300.5, 4.8, 15], [300.3, 3.4, 0], 42);
    return { overlays: [{ type: 'snow' }, bubble('YOU ALRIGHT MATE?', 470, 420, d * 0.3)] };
  },
  hug(lt, d) {
    stage({ set: 'ice', chars: [hero], showPeng: true });
    hero.setBoxers(true);
    hero.root.position.set(299.3, 0, 0); hero.root.rotation.y = 0.75;
    hero.torso.rotation.x = 0; hero.body.rotation.x = 0.28;
    hero.body.position.y = 5.2;
    hero.arm(0, 1.35, -0.55); hero.arm(1, 1.35, -0.55);
    hero.face({ lid: 0.92, smile: true, brow: 0.6 });
    peng.root.position.set(301.4, 0, 1.3); peng.root.rotation.y = -0.9;
    peng.body.rotation.z = Math.sin(lt * 3) * 0.05;
    peng.flip[0].f.rotation.z = -0.8; peng.flip[1].f.rotation.z = 0.8;
    cam([302, 5.0, 11.5 - lt * 0.5], [300.4, 3.4, 0.5], 40);
    return { overlays: [{ type: 'snow' }, { type: 'hearts' }, bubble('ILY BRO', 260, 330, 0.2)] };
  },
  fish_give(lt, d) {
    stage({ set: 'ice', chars: [hero], showPeng: true });
    hero.setBoxers(true);
    hero.root.position.set(298.6, 0, 0); hero.root.rotation.y = 0.6;
    hero.face({ lid: 0.3, brow: 0.6, mouth: 0.75, look: [0.6, -0.4] });
    hero.arm(1, 0.9 * easeOut(lt / d), 0.0);
    hero.arm(0, 0.2, 0.1);
    peng.root.position.set(302, 0, 1.0); peng.root.rotation.y = -0.8;
    pengFish.visible = true;
    const raise = backOut(clamp(lt / 0.5));
    peng.flip[1].f.rotation.set(-1.5 * raise, 0, 0.3);
    cam([300.8, 4.0, 11], [300.6, 3.2, 0.3], 40);
    return { overlays: [{ type: 'snow' }, sfx('*FISH*', 520, 300, '#9fd3ff', 0.2, 72, 0.12)] };
  },
  fish_cry(lt, d) {
    stage({ set: 'ice', chars: [hero] });
    hero.setBoxers(true);
    hero.root.position.set(300, 0, 0);
    heroFish.visible = true;
    hero.arm(1, 1.55, -0.35, 0); // hold fish up
    const sob = Math.sin(lt * 14) * 0.5 + 0.5;
    hero.face({ lid: 0.35, brow: 1, mouth: 0.4 + sob * 0.35, look: [0, 0.2] });
    hero.cry(lt);
    hero.head.position.y = sob * 0.06;
    cam([300.2, 5.3, 5.4 - lt * 0.2], [300.2, 5.0, 0], 42);
    return { overlays: [{ type: 'snow' }, card('KEBAB RATING', '11/10', "IT'S A FISH", 0.25), sfx('SOB!', 560, 330, '#7ec4ff', 0.1, 84, 0.12)] };
  },
  flatmate_open(lt, d) {
    stage({ chars: [hero, mate] });
    const op = easeOut(clamp((lt - 0.3) / (d * 0.4)));
    fridge.open(op); fridgeGlow.position.set(5, 4, -1); fridgeGlow.intensity = op * 30;
    fridge.frost.visible = true;
    // hero crammed inside
    hero.root.position.set(5.0, 2.95, -2.6); hero.root.scale.setScalar(0.42);
    hero.legs[0].hip.rotation.x = -1.45; hero.legs[1].hip.rotation.x = -1.45;
    hero.body.position.y = 3.3;
    heroFish.visible = true; hero.arm(1, 1.1, -0.6); hero.arm(0, 1.1, -0.6);
    hero.face({ lid: 0.5, smile: true, look: [-0.4, 0] });
    hero.setBoxers(true);
    // flatmate
    mate.root.position.set(1.7, 0, 1.4); mate.root.rotation.y = 2.2;
    mate.arm(0, 1.2 * (1 - op * 0.6), 0.2);
    mate.face({ lid: 0.05, brow: 0.6, mouth: 0.5 * op, look: [0, 0] });
    cam([0.0, 6.2, 11.8], [3.6, 4.0, -2], 42);
    return { overlays: [] };
  },
  flatmate_face(lt, d) {
    stage({ chars: [mate] });
    mate.root.position.set(1.0, 0, 1.0); mate.root.rotation.y = 0.0;
    mate.face({ lid: 0.12, brow: -1, look: [0.3, 0] });
    mate.talk(lt, 11, 0.9);
    mate.head.rotation.z = Math.sin(lt * 3) * 0.05;
    cam([1.0, 5.0, 6.4 - lt * 0.3], [1.0, 5.0, 1.0], 40);
    return { overlays: [sfx('?!', 560, 250, '#ffd23f', 0.05, 110, 0.12)] };
  },
  doorbell(lt, d) {
    stage({ set: 'hall', chars: [], showBag: true });
    const shake = lt < 0.7 ? Math.sin(lt * 50) * 0.05 * (1 - lt / 0.7) : 0;
    sets.hallDoor.position.x = shake;
    cam([60.5, 4.6, 9.5 - lt * 0.5], [60, 3.8, -2.6], 44);
    return { overlays: [sfx('DING DONG!', 360, 290, '#ff8a1f', 0, 100, -0.07), card('DELIVERY', '45:00', 'EXACTLY ON TIME', 0.5)], shake: shake * 2 };
  },
  asleep(lt, d) {
    stage({ chars: [hero] });
    fridge.open(1); fridgeGlow.position.set(5, 4, -1); fridgeGlow.intensity = 30;
    fridge.frost.visible = true;
    hero.setBoxers(true);
    hero.root.position.set(5.0, 2.95, -2.6); hero.root.scale.setScalar(0.42);
    hero.legs[0].hip.rotation.x = -1.45; hero.legs[1].hip.rotation.x = -1.45;
    hero.body.position.y = 3.3;
    heroFish.visible = true; hero.arm(1, 1.1, -0.6); hero.arm(0, 1.1, -0.6);
    hero.head.rotation.z = 0.35; hero.head.rotation.x = 0.15;
    hero.face({ lid: 1, smile: true });
    hero.body.scale.setScalar(1 + Math.sin(lt * 3) * 0.015);
    cam([5.0, 4.4, 4.4 - lt * 0.25], [5.0, 3.9, -2.6], 40);
    return { overlays: [{ type: 'zzz' }] };
  },
  follow(lt, d) {
    stage({ chars: [hero] });
    hero.root.position.set(-1, 0, 0);
    sway(hero, lt, 1.5);
    hero.arm(1, 0.3, 2.6 + Math.sin(lt * 9) * 0.35);
    hero.face({ lid: 0.55, smile: true, brow: 0.2 });
    cam([-1, 5.0, 13.5], [-1, 3.8, 0], 42);
    return { overlays: [{ type: 'follow', at: 0.2 }] };
  },
};

