import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk, lazyTex } from './kit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, peng, phone, fridge, fridgeGlow, sets,
  mesh, mat, sph, rbox, cap, group, addExtra, makeFace } = E;

const FX = 5.0, FZ = -4.4;

// kettle face (the kettle lives at -9, 4.2, -4.8 in the kitchen)
const kface = makeFace(sets.kitchen, { pos: [-9, 4.35, -4.27], eyeR: 0.16, gap: 0.22, lidColor: '#d8463c' });
addExtra('kface', kface.g, () => kface.set({}));

// fridge tears + puddle
const tears = group(E.scene); const drops = [];
for (let i = 0; i < 12; i++) drops.push(mesh(sph(0.14, 12, 10), mat('#5ab0ff', { roughness: 0.1, emissive: '#2a6ad0', emissiveIntensity: 0.25 }), tears, [0, 0, 0], [0.8, 1.2, 0.8]));
addExtra('tears', tears);
const puddle = mesh(new THREE.CircleGeometry(1, 40), mat('#8fd0ff', { roughness: 0.05, transparent: true, opacity: 0.75 }), E.scene, [FX, 0.03, FZ + 2.8], [1, 1, 1], [-Math.PI / 2, 0, 0]);
puddle.castShadow = false;
addExtra('puddle', puddle, () => puddle.scale.setScalar(1));
function fridgeCry(t, amt = 1) {
  drops.forEach((m, i) => {
    const side = i % 2 ? 1 : -1;
    const ph = (t * 1.1 + i / drops.length) % 1;
    m.position.set(FX + side * (0.78 + ph * 0.25), 3.05 - ph * 3.0, FZ + 1.95 + ph * 0.5);
    m.scale.setScalar((0.8 + Math.sin(ph * Math.PI) * 0.4) * amt);
  });
}

// phone "calling Gary" screen
const callTex = lazyTex((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3a5a'); gr.addColorStop(1, '#0f1424'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#23262e'; g.beginPath(); g.arc(w / 2, 190, 80, 0, 7); g.fill();
  g.fillStyle = '#fbfbf7'; g.beginPath(); g.ellipse(w / 2, 205, 52, 46, 0, 0, 7); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(w / 2 - 24, 190, 9, 0, 7); g.arc(w / 2 + 24, 190, 9, 0, 7); g.fill();
  g.fillStyle = '#ff9a1e'; g.beginPath(); g.moveTo(w / 2 - 12, 210); g.lineTo(w / 2 + 12, 210); g.lineTo(w / 2, 232); g.fill();
  g.fillStyle = '#fff'; g.font = '900 44px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('GARY', w / 2, 330);
  g.font = '800 22px Mont, sans-serif'; g.fillStyle = '#9fb4d8'; g.fillText('LANDLORD', w / 2, 368);
  g.fillStyle = '#35c759'; g.beginPath(); g.arc(w / 2, 500, 40, 0, 7); g.fill();
});

function heroCry(lt, o = {}) { hero.cry(lt); hero.face({ lid: 0.5, brow: 1, mouth: 0.25 + Math.abs(Math.sin(lt * 7)) * 0.3, ...o }); }
function heroPhone() {
  phone.g.visible = true; phone.setTex(callTex());
  const v = new THREE.Vector3(); hero.head.getWorldPosition(v);
  phone.g.position.set(v.x + 1.15, v.y - 0.05, v.z + 0.1); phone.g.rotation.set(0, -1.35, 0.15); phone.g.scale.setScalar(0.75);
  hero.arm(1, 0.15, 2.8);
}

export const SHOTS = {
  arrive(lt, d) {
    kitchen([hero]);
    const p = clamp(lt / (d * 0.6));
    hero.root.position.set(lerp(3.0, -2.0, easeOut(p)), 0, 0.6); hero.root.rotation.y = lerp(-1.2, -0.1, p);
    hero.walk(lt, 1.2, 0.45 * (1 - p));
    sway(hero, lt, 2.4);
    if (p > 0.6) heroCry(lt, { smile: false }); else hero.face({ lid: 0.55, smile: true, brow: 0.4 });
    cam([-1.0, 5.6, 13.0 - lt * 0.4], [-1.6, 4.4, 0.0], 42);
    return { overlays: [card('PINTS', '9', 'MOOD: SOPPY', 0.2)] };
  },
  mate(lt, d) {
    kitchen([hero, mate]);
    mate.root.position.set(0.4, 0, 0.6); mate.root.rotation.y = -0.25;
    mate.face({ lid: 0.35, brow: -0.2, mouth: 0.1 });
    hero.root.position.set(-1.9, 0, 0.9); hero.root.rotation.y = 0.45;
    hero.arm(1, 0.5, 1.75);           // arm round her shoulder
    hero.body.rotation.z = -0.12; sway(hero, lt, 1.2);
    heroCry(lt, { smile: true });
    cam([-0.6, 5.4, 12.0 - lt * 0.3], [-0.6, 4.6, 0.5], 42);
    return { overlays: [{ type: 'hearts' }, card('BEST FRIEND', 'RANKING: #1', '(OF 47 TONIGHT)', 0.4)] };
  },
  mate_ask(lt, d) {
    E.mate.reset();
    stage({ set: 'kitchen', chars: [mate] });
    mate.root.position.set(1.0, 0, 1.0);
    mate.face({ lid: 0.4, brow: -0.7, look: [0.2, 0] });
    mate.talk(lt, 11, 0.9);
    cam([1.0, 5.3, 10.0 - lt * 0.25], [1.0, 4.4, 1.0], 40);
    return { overlays: [bubble('ARE YOU CRYING AGAIN?', 360, 300, 0.2)] };
  },
  kettle(lt, d) {
    kitchen([hero], ['kface']);
    kface.set({ lid: 0.3, brow: 0.6, look: [0.6, 0], open: 0.1 });
    hero.root.position.set(-6.6, 0, -2.4); hero.root.rotation.y = -1.75;
    hero.arm(0, 1.3 + Math.abs(Math.sin(lt * 6)) * 0.15, 0.1);   // patting
    sway(hero, lt, 1.3);
    heroCry(lt, { smile: true });
    cam([-7.6, 5.6, 6.5 - lt * 0.25], [-7.8, 4.5, -3.2], 42);
    return { overlays: [card('THE KETTLE', 'ALWAYS THERE', 'BOILED: 4,018 TIMES', 0.3)] };
  },
  fridge(lt, d) {
    kitchen([hero]);
    fridge.setFace(true, { lid: 0.2, brow: 0.6, look: [-0.5, -0.4] });
    hero.root.position.set(FX - 0.2, 0, FZ + 3.5); hero.root.rotation.y = Math.PI;
    hero.arm(0, 1.4, 0.75); hero.arm(1, 1.4, 0.75);
    hero.head.rotation.y = 0.5;
    heroCry(lt, { smile: false });
    hero.body.position.y = 5.55 + Math.sin(lt * 7) * 0.05;
    cam([FX + 6.5, 6.2, FZ + 9.5 - lt * 0.3], [FX - 0.2, 4.0, FZ + 2.0], 42);
    return { overlays: [{ type: 'hearts' }, card('RELATIONSHIP', 'BROTHERS', 'SINCE 3:12 AM', 0.4)] };
  },
  fridge_cry(lt, d) {
    kitchen([], ['tears', 'puddle']);
    fridgeTalk(lt, d, { brow: 0.9, lid: 0.55, look: [0, -0.3] });
    fridgeCry(lt);
    puddle.scale.setScalar(0.8 + lt * 0.5);
    cam([FX, 4.4, FZ + 10.0 - lt * 0.3], [FX, 2.6, FZ], 42);
    return { overlays: [card('FRIDGE STATUS', 'DEFROSTING', '(EMOTIONALLY)', d * 0.4)] };
  },
  ring(lt, d) {
    kitchen([hero]);
    hero.root.position.set(-1.5, 0, 1.0); hero.root.rotation.y = -0.2;
    heroPhone();
    sway(hero, lt, 1.2);
    heroCry(lt);
    cam([-1.6, 5.6, 10.0 - lt * 0.3], [-1.3, 5.0, 1.0], 40);
    return { overlays: [card('CALLING...', 'GARY', 'ANTARCTICA - 4:02 AM', 0.2)] };
  },
  love(lt, d) {
    kitchen([hero]);
    hero.root.position.set(-1.5, 0, 1.0); hero.root.rotation.y = -0.2;
    heroPhone();
    sway(hero, lt, 1.4);
    heroCry(lt * 1.4, { mouth: 0.4 + Math.abs(Math.sin(lt * 9)) * 0.5 });
    cam([-1.3, 5.7, 7.4 - lt * 0.3], [-1.3, 5.3, 1.0], 38);
    return { overlays: [{ type: 'hearts' }, bubble('I LOVE YOU GARY', 360, 300, 0.25)] };
  },
  pause(lt, d) {
    stage({ set: 'ice', chars: [], show: ['peng', 'garyBrows', 'phone'] });
    phone.setTex(callTex());
    peng.root.position.set(300, 0, 0); peng.root.rotation.y = 0;
    peng.flip[1].f.rotation.set(0, 0, 2.5);
    phone.g.position.set(300.95, 3.55, 0.15); phone.g.rotation.set(0, -1.3, 0.1); phone.g.scale.setScalar(0.6);
    cam([300, 3.6, 8.5 - lt * 0.6], [300, 3.0, 0], 40);
    return { overlays: [{ type: 'snow' }, sfx('. . .', 190, 330, '#ffffff', 0.3, 90, 0)] };
  },
  rent(lt, d) {
    stage({ set: 'ice', chars: [], show: ['peng', 'garyBrows', 'phone'] });
    phone.setTex(callTex());
    peng.root.position.set(300, 0, 0); peng.root.rotation.y = 0;
    peng.flip[1].f.rotation.set(0, 0, 2.5);
    phone.g.position.set(300.95, 3.55, 0.15); phone.g.rotation.set(0, -1.3, 0.1); phone.g.scale.setScalar(0.6);
    peng.head.rotation.z = Math.sin(lt * 2) * 0.03;
    cam([300, 3.8, 5.6 - lt * 0.2], [300, 3.3, 0], 40);
    return { overlays: [{ type: 'snow' }, lt < d * 0.55 ? bubble("LOVE YOU TOO.", 360, 300, 0.1) : card('TODAY IS', 'FRIDAY', 'RENT: 12 FISH', 0)] };
  },
};
