import * as E from '../engine.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, sets, setInfo,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, Character, allChars } = E;

// ---------- bathroom at x = -100 ----------
const BX = -100;
const bath = group(E.scene, [BX, 0, 0]); sets.bath = bath;
setInfo.bath = { center: [BX, 0, 0], bg: '#cfe6ee' };
const tileTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#bfe0ea'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffffff'; g.lineWidth = 6;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
});
tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
function tiles(w, h, pos, rot = [0, 0, 0]) {
  const t = tileTex.clone(); t.needsUpdate = true; t.repeat.set(w / 3, h / 3);
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }), bath, pos, [1, 1, 1], rot);
  m.castShadow = false; return m;
}
const MZ = -2;                      // mirror wall plane
const MX0 = -2.4, MX1 = 2.4, MY0 = 3.6, MY1 = 8.6;
{
  const floor = mesh(new THREE.PlaneGeometry(40, 40), '#e9eef0', bath, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); floor.castShadow = false;
  // wall around the mirror hole
  tiles(20, 16, [MX0 - 10, 8, MZ]); tiles(20, 16, [MX1 + 10, 8, MZ]);
  tiles(MX1 - MX0, MY0, [0, MY0 / 2, MZ]); tiles(MX1 - MX0, 16 - MY1, [0, MY1 + (16 - MY1) / 2, MZ]);
  // the "mirror world" behind
  tiles(20, 16, [0, 8, MZ - 9]);
  tiles(12, 16, [-5, 8, MZ - 4.5], [0, Math.PI / 2, 0]); tiles(12, 16, [5, 8, MZ - 4.5], [0, -Math.PI / 2, 0]);
  const f2 = mesh(new THREE.PlaneGeometry(20, 12), '#e9eef0', bath, [0, 0.01, MZ - 5], [1, 1, 1], [-Math.PI / 2, 0, 0]); f2.castShadow = false;
  // mirror frame + faint glass
  const fr = mat('#d9b25a', { metalness: 0.5, roughness: 0.35 });
  mesh(rbox(MX1 - MX0 + 0.6, 0.3, 0.3, 0.1), fr, bath, [0, MY1 + 0.15, MZ + 0.1]);
  mesh(rbox(MX1 - MX0 + 0.6, 0.3, 0.3, 0.1), fr, bath, [0, MY0 - 0.15, MZ + 0.1]);
  mesh(rbox(0.3, MY1 - MY0 + 0.6, 0.3, 0.1), fr, bath, [MX0 - 0.15, (MY0 + MY1) / 2, MZ + 0.1]);
  mesh(rbox(0.3, MY1 - MY0 + 0.6, 0.3, 0.1), fr, bath, [MX1 + 0.15, (MY0 + MY1) / 2, MZ + 0.1]);
  const glass = mesh(new THREE.PlaneGeometry(MX1 - MX0, MY1 - MY0), new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2 }), bath, [0, (MY0 + MY1) / 2, MZ + 0.02]);
  glass.castShadow = false; glass.receiveShadow = false;
  // sink on our side, its twin on the mirror side
  for (const side of [1, -1]) {
    const z = MZ + side * 1.1;
    mesh(rbox(3.4, 0.6, 2.0, 0.25), '#ffffff', bath, [0, 3.1, z]);
    mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.8, 16), '#ffffff', bath, [0, 1.4, z]);
    mesh(cap(0.08, 0.6), mat('#c8ced6', { metalness: 0.7, roughness: 0.3 }), bath, [0, 3.75, MZ + side * 0.4], [1, 1, 1], [side * 1.2, 0, 0]);
  }
  // toothbrush cup on both sides
  for (const side of [1, -1]) mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.6, 16), '#ff8fb3', bath, [1.2, 3.7, MZ + side * 1.0]);
}

// ---------- the reflection (a second you) ----------
const refl = new Character({ sweater: '#25252b', pants: '#2d4479', hair: '#5b3a22', drunk: true, hairCover: 1.32 });
allChars.push(refl);
// kebab wrap held by the reflection
const wrap = group(refl.arms[1].sh, [0, -2.2, 0.35]);
mesh(new THREE.ConeGeometry(0.45, 1.5, 20), '#e8c88f', wrap, [0, -0.2, 0], [1, 1, 1], [Math.PI, 0, 0]);
mesh(sph(0.42), '#7a3e1c', wrap, [0, 0.55, 0], [1, 0.45, 1]);
mesh(sph(0.2), '#5cb848', wrap, [-0.15, 0.7, 0.1]); mesh(sph(0.15), '#e24a3a', wrap, [0.18, 0.72, 0]);
addExtra('wrap', wrap);
// tie + briefcase for Monday
const tie = group(refl.torso, [0, -0.35, 0.64]);
mesh(rbox(0.3, 1.1, 0.08, 0.04), '#d6303a', tie, [0, -0.55, 0]);
mesh(rbox(0.36, 0.25, 0.1, 0.04), '#d6303a', tie, [0, 0, 0]);
addExtra('tie', tie);
const brief = group(refl.arms[0].sh, [0, -2.4, 0]);
mesh(rbox(1.3, 0.95, 0.35, 0.08), '#5a3a22', brief, [0, -0.3, 0]);
mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 16, Math.PI), '#2b1a10', brief, [0, 0.2, 0]);
addExtra('brief', brief);

const HZ = 1.4;                     // hero distance in front of mirror
function bathStage(show = [], reflOn = true) {
  stage({ set: 'bath', chars: reflOn ? [hero, refl] : [hero], show });
  hero.root.position.set(BX, 0, HZ); hero.root.rotation.y = Math.PI;
  refl.root.position.set(BX, 0, MZ - (HZ - MZ)); refl.root.rotation.y = 0; refl.root.scale.set(-1, 1, 1);
}
// mirror the hero's pose onto the reflection
function copyPose() {
  refl.body.rotation.copy(hero.body.rotation); refl.head.rotation.copy(hero.head.rotation);
  refl.arms.forEach((a, i) => a.sh.rotation.copy(hero.arms[i].sh.rotation));
}
const RZ = MZ - (HZ - MZ);
const overShoulder = (lt, push = 0) => cam([BX + 3.4, 6.2, HZ + 7.5 - lt * push], [BX - 0.4, 5.2, MZ - 1.5], 40);
const reflClose = (lt, push = 0.2) => cam([BX + 2.1, 5.9, HZ + 0.4 - lt * push], [BX - 0.1, 5.5, RZ], 36);

function confetti(ctx, age, gt, W, H) {
  const cols = ['#ff4d6d', '#ffd23f', '#4dabff', '#7cff8a', '#ff8a1f'];
  for (let i = 0; i < 70; i++) {
    const x = hash(i) * W + Math.sin(age * 3 + i) * 30, y = ((hash(i + 3) * 0.4 - 0.4) * H + age * (300 + hash(i + 7) * 300)) % (H + 50);
    ctx.save(); ctx.translate(x, y); ctx.rotate(age * 5 + i); ctx.fillStyle = cols[i % 5]; ctx.fillRect(-7, -4, 14, 8); ctx.restore();
  }
}

export const SHOTS = {
  look(lt, d) {
    bathStage();
    sway(hero, lt, 0.9); copyPose();
    hero.face({ lid: 0.4, mouth: 0.3 }); refl.face({ lid: 0.4, mouth: 0.3 });
    overShoulder(lt, 0.4);
    return { overlays: [] };
  },
  blink(lt, d) {
    bathStage();
    hero.face({ lid: 0.35, mouth: 0.2 });
    const b = lt > d * 0.45 && lt < d * 0.65 ? 1 : 0.35;
    refl.face({ lid: b, mouth: 0.2 });
    reflClose(lt);
    return { overlays: [lt > d * 0.45 ? sfx('*BLINK*', 520, 270, '#ffffff', d * 0.45, 70, 0.1) : null] };
  },
  not_you(lt, d) {
    bathStage([], false);
    hero.root.rotation.y = 0;
    hero.face({ lid: 0.05, mouth: 0.5, brow: 1 });
    cam([BX, 5.6, HZ + 4.6 - lt * 0.5], [BX, 5.5, HZ], 40);
    return { overlays: [card('BLINKS', 'YOU: 0', 'HIM: 1', 0.15)] };
  },
  wave(lt, d) {
    bathStage();
    hero.arm(1, 0.3, 2.6 + Math.sin(lt * 10) * 0.35);
    hero.face({ lid: 0.45, smile: true });
    refl.arm(0, 1.35, -0.75); refl.arm(1, 1.35, -0.75);   // arms folded
    refl.face({ lid: 0.6, brow: -0.6, frown: true });
    overShoulder(lt, 0.3);
    return { overlays: [lt > d * 0.5 ? sfx('NOPE', 470, 300, '#ff5a5a', d * 0.5, 84, 0.1) : null] };
  },
  sort_life(lt, d) {
    bathStage();
    refl.arm(0, 1.35, -0.75); refl.arm(1, 1.35, -0.75);
    refl.face({ lid: 0.5, brow: -1 });
    refl.talk(lt, 10, 0.8);
    reflClose(lt);
    return { overlays: [bubble('SORT YOUR LIFE OUT.', 360, 300, 0.1)] };
  },
  walk_off(lt, d) {
    bathStage();
    const p = clamp(lt / d);
    refl.root.position.x = BX + lerp(0, 5.5, easeOut(p));
    refl.root.rotation.y = -Math.PI / 2 * clamp(p * 4);
    refl.walk(lt, 1.6, 0.55);
    hero.face({ lid: 0.1, mouth: 0.6, brow: 1 });
    overShoulder(lt, 0);
    return { overlays: [] };
  },
  empty(lt, d) {
    bathStage([], false);
    hero.face({ lid: 0.2, mouth: 0.6, brow: 1 });
    sway(hero, lt, 0.4);
    overShoulder(lt, 0.4);
    return { overlays: [card('REFLECTION', 'MISSING', 'LAST SEEN: 2 MINS AGO', 0.15)] };
  },
  back(lt, d) {
    bathStage(lt > d * 0.45 ? ['wrap'] : []);
    const p = clamp(lt / (d * 0.5));
    refl.root.visible = lt > d * 0.45;
    refl.root.position.x = BX + lerp(5.5, 0, easeOut(clamp((lt - d * 0.45) / (d * 0.4))));
    refl.root.rotation.y = Math.PI / 2 * (1 - clamp((lt - d * 0.8) * 5));
    refl.walk(lt, 1.6, 0.5 * (1 - clamp((lt - d * 0.8) * 5)));
    refl.arm(1, 1.4, -0.3);
    refl.face({ lid: 0.4, smile: true });
    hero.face({ lid: 0.3, brow: 1, mouth: 0.4 });
    overShoulder(lt, 0.2);
    return { overlays: [card('TIME AWAY', '10:00', 'MINUTES', 0.1)] };
  },
  no_kebab(lt, d) {
    bathStage(['wrap']);
    refl.arm(1, 2.3, -0.55);
    const chew = Math.abs(Math.sin(lt * 7));
    refl.face({ lid: 0.6, mouth: 0.2 + chew * 0.45 });
    reflClose(lt, 0.25);
    return { overlays: [sfx('*CHEW*', 520, 280, '#ffffff', 0.1, 66, 0.1)] };
  },
  betrayed(lt, d) {
    bathStage([], false);
    hero.root.rotation.y = 0;
    hero.face({ lid: 0.35, brow: 1, mouth: 0.4 + Math.abs(Math.sin(lt * 12)) * 0.3 });
    hero.cry(lt);
    cam([BX, 5.6, HZ + 4.4 - lt * 0.3], [BX, 5.45, HZ], 40);
    return { overlays: [card('BETRAYAL LEVEL', '100%', 'DIDN\'T EVEN ASK', 0.15), sfx('SOB!', 560, 330, '#7ec4ff', 0.3, 84, 0.12)] };
  },
  monday(lt, d) {
    bathStage(['tie', 'brief']);
    refl.arm(1, 0.3, 2.5 + Math.sin(lt * 8) * 0.3);
    refl.face({ lid: 0.25, smile: true, brow: -0.2 });
    hero.face({ lid: 0.5, frown: true });
    hero.root.position.y = 0;
    overShoulder(lt, 0.3);
    return { overlays: [card('MONDAY', '9:00 AM', 'HE HAS A BRIEFCASE NOW', 0.15)] };
  },
  promoted(lt, d) {
    bathStage(['tie', 'brief']);
    refl.arm(0, 0.2, 0.1); refl.arm(1, 0.4, 2.8);
    refl.face({ lid: 0.2, smile: true });
    refl.body.position.y = 5.55 + Math.abs(Math.sin(lt * 8)) * 0.3;
    reflClose(lt, 0.2);
    return { overlays: [{ type: 'custom', draw: confetti }, card('PROMOTION', 'APPROVED', 'YOU: STILL IN THE BATHROOM', 0.1)] };
  },
};
