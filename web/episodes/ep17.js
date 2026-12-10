import * as E from '../engine.js';
import { garyBrows } from './kit.js';
import { LX, loungeStage, sitOnSofa, tvFrame } from './lounge.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, peng, pengFish, sets, scene,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

// a few extras for the colony (static copies of the penguin, no eyebrows: only Gary has those)
pengFish.visible = false;
const colony = group(sets.ice);
[[-5.5, -6, 0.5, 0.85], [-2.2, -9, -0.3, 0.8], [4.8, -8, 0.9, 0.9], [7.5, -4, -0.6, 0.82], [-8, -12, 0.2, 0.75]].forEach(([x, z, ry, s]) => {
  const c = peng.root.clone(); c.position.set(x, 0, z); c.rotation.y = ry; c.scale.setScalar(s); colony.add(c);
});
addExtra('colony', colony);

// popcorn + remote
const bowl = group(scene);
mesh(new THREE.CylinderGeometry(0.75, 0.5, 0.6, 20), '#e0342f', bowl, [0, 0, 0]);
for (let i = 0; i < 14; i++) mesh(sph(0.17, 10, 8), '#fff6d8', bowl, [(hash(i) - 0.5) * 1.0, 0.32 + hash(i + 3) * 0.2, (hash(i + 6) - 0.5) * 1.0]);
addExtra('bowl', bowl);
const remote = group(hero.arms[0].sh, [0, -2.0, 0.25]);
mesh(rbox(0.38, 1.1, 0.16, 0.06), '#1d1d22', remote, [0, 0, 0], [1, 1, 1], [0.9, 0, 0]);
mesh(sph(0.07), '#e0342f', remote, [0, 0.2, 0.36]);
addExtra('remote', remote);

const GX = 301.5, GZ = -2;   // Gary's spot on the ice
function onTelly(show = ['peng', 'colony']) {
  stage({ set: 'ice', chars: [], show });
  peng.root.position.set(GX, 0, GZ);
}
function couch(lt, show = [], o = {}) {
  loungeStage([hero], ['bowl', ...show], { t: lt, ...o });
  sitOnSofa(hero);
  bowl.position.set(LX + 0.1, 2.75, -1.6);
}

export const SHOTS = {
  sofa(lt, d) {
    couch(lt);
    hero.arm(1, 1.0, -0.35); hero.arm(0, 0.3, 0.15);
    const munch = Math.sin(lt * 7) > 0.2;
    hero.face({ lid: 0.72, smile: !munch, mouth: munch ? 0.5 : 0.1, brow: 0.2 });
    hero.head.rotation.z = Math.sin(lt * 1.2) * 0.06;
    cam([LX + 0.6, 4.6, 12.5 - lt * 0.4], [LX, 3.6, -2.2], 42);
    return { overlays: [card('NOW WATCHING', 'PLANET ICE', 'EPISODE 4: PENGUINS', 0.3)] };
  },
  penguins(lt, d) {
    onTelly(); peng.root.rotation.y = 2.6;
    peng.body.rotation.z = Math.sin(lt * 3) * 0.04;
    cam([300 + lt * 0.4, 5.5, 20 - lt * 0.5], [300.5, 2.2, -5], 42);
    return { overlays: [{ type: 'snow' }, tvFrame({ lower: ['EMPEROR PENGUINS', 'ANTARCTICA'] })] };
  },
  recognise(lt, d) {
    onTelly();
    const turn = ease(clamp((lt - d * 0.35) / (d * 0.45)));
    peng.root.rotation.y = lerp(2.6, 0.1, turn);
    cam([GX - 0.6, 4.0, GZ + 12 - lt * 1.6], [GX, 2.8, GZ], 40);
    return { overlays: [{ type: 'snow' }, tvFrame(), { type: 'qmarks', x: 470, y: 330, at: 0.3 }] };
  },
  gary(lt, d) {
    onTelly(['peng', 'colony', 'garyBrows']); peng.root.rotation.y = 0.05;
    peng.head.rotation.z = Math.sin(lt * 2) * 0.04;
    cam([GX, 3.9, GZ + 6.6 - lt * 0.4], [GX, 3.2, GZ], 40);
    return { overlays: [{ type: 'snow' }, tvFrame(), card('THAT IS', 'GARY', 'YOUR LANDLORD', 0.1)] };
  },
  wave(lt, d) {
    couch(lt);
    hero.arm(1, 0.3, 2.6 + Math.sin(lt * 10) * 0.35); hero.arm(0, 0.3, 0.15);
    hero.face({ lid: 0.6, smile: true, brow: 0.7 });
    hero.body.position.y = 5.55 + Math.abs(Math.sin(lt * 10)) * 0.08;
    cam([LX + 0.6, 4.8, 11.5], [LX, 4.0, -2.2], 42);
    return { overlays: [bubble('ALRIGHT GARY!', 360, 300, 0.2)] };
  },
  waves_back(lt, d) {
    onTelly(['peng', 'colony', 'garyBrows']); peng.root.rotation.y = 0.05;
    const r = backOut(clamp(lt / 0.4));
    peng.flip[1].f.rotation.set(0, 0, r * (1.6 + Math.sin(lt * 9) * 0.35));
    cam([GX, 3.9, GZ + 8.2], [GX, 3.0, GZ], 40);
    return { overlays: [{ type: 'snow' }, tvFrame(), sfx('?!', 180, 330, '#ffd23f', 0.3, 120, -0.1)] };
  },
  doc1(lt, d) {
    onTelly(['peng', 'colony', 'garyBrows']); peng.root.rotation.y = 0.05;
    peng.flip[0].f.rotation.z = -0.5; peng.flip[1].f.rotation.z = 0.5;      // flippers on hips
    cam([GX + 0.3, 4.2, GZ + 9.0 - lt * 0.3], [GX, 2.9, GZ], 40);
    return { overlays: [{ type: 'snow' }, tvFrame({ lower: ['MALE PENGUIN', 'OWED: 12 FISH'] })] };
  },
  stare(lt, d) {
    onTelly(['peng', 'garyBrows']); peng.root.rotation.y = 0;
    cam([GX, 3.75, GZ + 5.6 - lt * 0.5], [GX, 3.45, GZ], 38);
    return { overlays: [{ type: 'snow' }, tvFrame()] };
  },
  doc2(lt, d) {
    onTelly(['peng', 'garyBrows']); peng.root.rotation.y = 0;
    cam([GX, 3.72, GZ + 4.3 - lt * 0.15], [GX, 3.45, GZ], 38);
    return { overlays: [{ type: 'snow' }, tvFrame({ lower: ['RENT STATUS', 'DUE: LAST FRIDAY'], lowerCol: '#a11b1b' })] };
  },
  off(lt, d) {
    const off = lt > d * 0.6;
    couch(lt, ['remote'], { tv: off ? 0 : 1, dark: off ? 0.45 : 0 });
    hero.arm(0, 1.5, 0.0); hero.arm(1, 0.4, 0.3);
    hero.arms[0].sh.rotation.x += off ? 0 : Math.sin(lt * 40) * 0.03;
    hero.face({ lid: 0.05, brow: 1, mouth: off ? 0.1 : 0.5 });
    cam([LX + 0.6, 4.8, 11.5 - lt * 0.2], [LX, 4.0, -2.2], 42);
    return { overlays: [off ? sfx('*CLICK*', 520, 330, '#ffffff', d * 0.6, 80, 0.1) : null] };
  },
  still(lt, d) {
    onTelly(['peng', 'garyBrows']); peng.root.rotation.y = 0;
    cam([GX, 3.72, GZ + 4.6 - lt * 0.15], [GX, 3.45, GZ], 38);
    return { overlays: [tvFrame({ off: 0.8 }), card('TELLY', 'OFF', 'GARY: STILL ON', 0.5)] };
  },
};
