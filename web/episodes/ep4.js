import * as E from '../engine.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, peng, phone, sets, setInfo,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra } = E;

// ---------- night street at x = -200 ----------
const SX = -200;
const street = group(E.scene, [SX, 0, 0]); sets.street = street;
const nightSky = canvasTex(64, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1030'); gr.addColorStop(0.7, '#27346e'); gr.addColorStop(1, '#46508a');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect(hash(i) * w, hash(i + 9) * h * 0.6, 1.2, 1.2);
});
setInfo.street = { center: [SX, 0, 0], sky: true, skyTex: nightSky, fog: '#27346e', ground: '#3a3550', night: true };
{
  const road = mesh(new THREE.PlaneGeometry(400, 14), '#3d3f48', street, [0, 0.01, 6], [1, 1, 1], [-Math.PI / 2, 0, 0]); road.castShadow = false;
  const pave = mesh(new THREE.PlaneGeometry(400, 8), '#8d8a86', street, [0, 0.02, -2], [1, 1, 1], [-Math.PI / 2, 0, 0]); pave.castShadow = false;
  mesh(new THREE.BoxGeometry(400, 0.3, 0.4), '#b3afa8', street, [0, 0.15, 2.0]);
  for (let i = -20; i < 20; i++) mesh(new THREE.BoxGeometry(2.4, 0.02, 0.3), '#f2f2e8', street, [i * 5, 0.03, 7]);
  // houses
  for (let i = -8; i < 8; i++) {
    const x = i * 9, c = ['#d98b6a', '#e8c27a', '#9fb7d6', '#c9a3d1', '#a8c79a'][((i % 5) + 5) % 5];
    mesh(rbox(8, 8, 6, 0.3), c, street, [x, 4, -9]);
    const roof = mesh(new THREE.CylinderGeometry(4.8, 4.8, 6.4, 3), '#b0403a', street, [x, 9.2, -9], [1, 0.55, 1], [Math.PI / 2, 0, Math.PI / 2]);
    for (const wx of [-2, 2]) mesh(new THREE.BoxGeometry(1.8, 1.8, 0.1), mat('#ffd98a', { emissive: '#ffcc66', emissiveIntensity: hash(i + wx) > 0.4 ? 0.9 : 0.05 }), street, [x + wx, 5.5, -5.95]);
    mesh(new THREE.BoxGeometry(1.6, 3.2, 0.1), '#6a3b24', street, [x, 1.6, -5.95]);
  }
  // lampposts
  for (let i = -10; i < 10; i++) {
    const x = i * 12 + 4;
    mesh(new THREE.CylinderGeometry(0.15, 0.2, 8, 10), '#2b2d33', street, [x, 4, 1.4]);
    mesh(cap(0.12, 1.4), '#2b2d33', street, [x, 8, 2.0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    mesh(sph(0.45), mat('#fff3c4', { emissive: '#ffe08a', emissiveIntensity: 2.5 }), street, [x, 7.7, 2.7]).castShadow = false;
  }
  // pub
  const pub = group(street, [0, 0, -0.2]);
  mesh(rbox(12, 9, 6.5, 0.3), '#2f4a3a', pub, [0, 4.5, -9]);
  mesh(new THREE.BoxGeometry(2.6, 4.4, 0.2), '#5a3018', pub, [0, 2.2, -5.7]);
  for (const wx of [-4, 4]) mesh(new THREE.BoxGeometry(2.8, 2.6, 0.1), mat('#ffcf7a', { emissive: '#ffb347', emissiveIntensity: 1.2 }), pub, [wx, 3, -5.7]);
  const signTex = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = '#1d2b22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c230'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#f2c230'; g.font = '900 54px Mont, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE WONKY DUCK', w / 2, h / 2 + 4);
  });
  street.userData.signTex = signTex;
  mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: signTex }), pub, [0, 7.0, -5.68]);
  sets.street.userData.pub = pub;
}
const lampLights = [];
for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xffd98a, 0, 16, 1.4); street.add(l); lampLights.push(l); }

// ---------- house on the ice ----------
const iceHouse = group(E.scene);
{
  mesh(rbox(7, 6.5, 6, 0.3), '#e8c27a', iceHouse, [0, 3.25, 0]);
  mesh(new THREE.CylinderGeometry(4.3, 4.3, 6.4, 3), '#b0403a', iceHouse, [0, 7.6, 0], [1, 0.55, 1], [Math.PI / 2, 0, Math.PI / 2]);
  mesh(new THREE.BoxGeometry(1.6, 3.2, 0.1), '#6a3b24', iceHouse, [0, 1.6, 3.02]);
  for (const wx of [-2.2, 2.2]) mesh(new THREE.BoxGeometry(1.6, 1.6, 0.1), mat('#ffd98a', { emissive: '#ffcc66', emissiveIntensity: 0.8 }), iceHouse, [wx, 4.2, 3.02]);
  mesh(rbox(0.8, 2, 0.8, 0.1), '#8b4a3a', iceHouse, [2.3, 8.6, -0.8]);
  // snow on roof
}
const HX = 309, HZ = -9;
addExtra('iceHouse', iceHouse, () => { iceHouse.position.set(HX, 0, HZ); iceHouse.rotation.set(0, -0.4, 0); iceHouse.scale.setScalar(1); });

// penguin eyebrows (Gary is unimpressed)
const garyBrows = group(peng.head);
for (const s of [-1, 1]) mesh(cap(0.04, 0.28), '#111111', garyBrows, [s * 0.3, 0.38, 0.72], [1, 1, 0.6], [0, 0, Math.PI / 2 + s * 0.08]);
addExtra('garyBrows', garyBrows);

// map screen
const mapTex = () => {
  if (!mapTex.t) mapTex.t = canvasTex(300, 600, (g, w, h) => {
    g.fillStyle = '#e9efe3'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 16;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 80 + i * 90); g.lineTo(w, 40 + i * 100); g.stroke(); }
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40 + i * 80, 0); g.lineTo(70 + i * 70, h); g.stroke(); }
    g.fillStyle = '#b9dca8'; g.fillRect(170, 330, 90, 70);
    g.strokeStyle = '#2f7bf6'; g.lineWidth = 10; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(80, 470); g.lineTo(110, 300); g.lineTo(210, 260); g.lineTo(220, 140); g.stroke();
    g.fillStyle = '#2f7bf6'; g.beginPath(); g.arc(80, 470, 14, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#e0342f'; g.beginPath(); g.arc(220, 130, 16, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(20, 520, w - 40, 62, 18); g.fill();
    g.fillStyle = '#1a8f3a'; g.font = '900 34px Mont, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10 MIN • HOME', w / 2, 553);
  });
  return mapTex.t;
};

function streetStage(chars, show = []) {
  stage({ set: 'street', chars, show });
  lampLights[0].position.set(4, 7, 3); lampLights[1].position.set(-8, 7, 3);
  lampLights.forEach(l => l.intensity = 40);
}
function iceStage(chars, show = []) {
  stage({ set: 'ice', chars, show });
  lampLights.forEach(l => l.intensity = 0);
}

export const SHOTS = {
  pub_exit(lt, d) {
    streetStage([hero]);
    const p = clamp(lt / d);
    hero.root.position.set(SX + lerp(-0.5, 1.5, p), 0, lerp(-4.5, 0.5, easeOut(p)));
    hero.root.rotation.y = 0.3;
    hero.walk(lt, 1.2, 0.45); sway(hero, lt, 2.6);
    hero.body.rotation.z += Math.sin(lt * 4) * 0.1;
    hero.face({ lid: 0.62, mouth: 0.35, smile: lt > d * 0.5, brow: 0.2 });
    cam([SX + 1.5, 5.2, 13], [SX + 0.5, 4.8, -3], 44);
    return { overlays: [card('PINTS', '9', 'LOST COUNT AT 4', 0.2)] };
  },
  maps(lt, d) {
    streetStage([hero], ['phone']); phone.setTex(mapTex());
    hero.root.position.set(SX, 0, 0);
    sway(hero, lt, 1.5);
    hero.face({ lid: 0.6, mouth: 0.2, look: [0, -0.8] });
    phone.g.position.set(SX + Math.sin(lt * 2) * 0.08, 4.15, 2.4); phone.g.rotation.set(-0.1, Math.sin(lt * 1.3) * 0.08, Math.sin(lt * 2) * 0.05);
    cam([SX, 4.15, 6.0 - lt * 0.2], [SX, 4.15, 2.4], 34);
    return { overlays: [] };
  },
  easy(lt, d) {
    streetStage([hero]);
    hero.root.position.set(SX, 0, 0);
    hero.arm(1, 1.5, -0.1); hero.arm(0, 0.1, 0.1);
    hero.face({ lid: 0.55, smile: true, brow: -0.3 });
    hero.head.rotation.z = 0.12;
    cam([SX - 0.4, 5.2, 7.5], [SX, 4.6, 0], 40);
    return { overlays: [sfx('EASY.', 360, 260, '#7cff8a', 0, 110, -0.08)] };
  },
  walking(lt, d) {
    streetStage([hero]);
    const x = SX + lt * 3.2;
    hero.root.position.set(x, 0, 0.5); hero.root.rotation.y = Math.PI / 2;
    hero.walk(lt, 1.4, 0.55); sway(hero, lt, 2);
    hero.face({ lid: 0.6, smile: true });
    cam([x + 0.5, 5.0, 14], [x + 0.5, 3.6, 0], 42);
    return { overlays: [] };
  },
  hours(lt, d) {
    // transition: street fades to snow
    iceStage([hero]);
    hero.setBoxers(false);
    const x = 300 - 6 + lt * 3;
    hero.root.position.set(x, 0, 0.5); hero.root.rotation.y = Math.PI / 2;
    hero.walk(lt, 1.2, 0.5); sway(hero, lt, 1.5);
    hero.face({ lid: 0.7, mouth: 0.2 });
    cam([x + 0.5, 5.0, 14], [x + 0.5, 3.6, 0], 42);
    return { overlays: [card('WALKING TIME', '3:00:00', 'ETA: STILL 10 MIN', 0.15), { type: 'snow' }, { type: 'flash', a: 1 - clamp(lt / 0.3) }] };
  },
  antarctica(lt, d) {
    iceStage([hero]);
    hero.root.position.set(300, 0, 0);
    hero.face({ lid: 0.4, brow: 1, mouth: 0.6, frown: lt > d * 0.6 });
    hero.head.rotation.y = Math.sin(lt * 2.2) * 0.35;
    cam([300 + lt * 0.8, 9 + lt * 0.4, 24 + lt * 1.0], [300, 4.5, -4], 44);
    return { overlays: [{ type: 'snow' }, sfx('AGAIN?!', 360, 300, '#9fd3ff', d * 0.6, 100, -0.06)] };
  },
  gary_stare(lt, d) {
    iceStage([], ['garyBrows']); peng.root.visible = true;
    peng.root.position.set(300, 0, 0);
    peng.body.rotation.z = Math.sin(lt * 1.2) * 0.02;
    cam([300, 3.8, 7.2 - lt * 0.4], [300, 3.2, 0], 40);
    return { overlays: [{ type: 'snow' }, sfx('...', 540, 300, '#ffffff', 0.3, 100, 0)] };
  },
  not_surprised(lt, d) {
    iceStage([hero], ['garyBrows']); peng.root.visible = true;
    peng.root.position.set(302, 0, 0.6); peng.root.rotation.y = -0.6;
    hero.root.position.set(298.4, 0, 0); hero.root.rotation.y = 0.5;
    hero.face({ lid: 0.55, smile: true, brow: 0.3 });
    hero.arm(1, 0.2, 2.5 + Math.sin(lt * 9) * 0.3);
    peng.flip[0].f.rotation.z = -0.15; peng.flip[1].f.rotation.z = 0.15;
    cam([300.5, 4.8, 15], [300.3, 3.4, 0], 42);
    return { overlays: [{ type: 'snow' }, card('VISITS THIS MONTH', '3', 'GARY IS NOT AMUSED', 0.2)] };
  },
  gary_point(lt, d) {
    iceStage([hero], ['garyBrows']); peng.root.visible = true;
    peng.root.position.set(302, 0, 0.6); peng.root.rotation.y = -0.3;
    const r = backOut(clamp(lt / 0.4));
    peng.flip[1].f.rotation.set(-0.3 * r, 0, 2.0 * r);
    hero.root.position.set(298.4, 0, 0); hero.root.rotation.y = 0.5;
    hero.face({ lid: 0.5, brow: 0.6, look: [0.8, 0.4] });
    hero.head.rotation.y = 0.4 * r;
    cam([300.5, 4.8, 15], [300.3, 3.4, 0], 42);
    return { overlays: [{ type: 'snow' }] };
  },
  house(lt, d) {
    iceStage([hero], ['iceHouse']);
    hero.root.position.set(298.6, 0, 7); hero.root.rotation.y = Math.PI - 0.6;
    hero.face({ lid: 0.5 });
    cam([298 + lt * 0.4, 7, 23 + lt * 0.5], [305, 5, -6], 46);
    return { overlays: [{ type: 'snow' }, sfx('HOME!', 520, 300, '#7cff8a', d * 0.45, 100, 0.08)] };
  },
  bed(lt, d) {
    iceStage([hero], ['iceHouse']);
    const p = clamp(lt / (d * 0.85));
    // walk from in front of the house to its door
    const door = new THREE.Vector3(0, 0, 3.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.4).add(new THREE.Vector3(HX, 0, HZ));
    const start = door.clone().add(new THREE.Vector3(-2.5, 0, 8));
    const pos = start.clone().lerp(door, p);
    hero.root.position.copy(pos); hero.root.rotation.y = Math.atan2(door.x - start.x, door.z - start.z);
    hero.walk(lt, 1.3, 0.5); sway(hero, lt, 1.2);
    hero.root.visible = p < 0.98;
    cam([door.x - 3, 6, door.z + 16], [door.x, 3.5, door.z], 42);
    return { overlays: [{ type: 'snow' }, card('SLEEP QUALITY', '10/10', 'CENTRAL HEATING: NONE', 0.4)] };
  },
  rent(lt, d) {
    iceStage([], ['garyBrows', 'iceHouse']); peng.root.visible = true;
    peng.root.position.set(305, 0, -1.5); peng.root.rotation.y = -0.25;
    pengFish => 0;
    E.pengFish.visible = true;
    peng.flip[1].f.rotation.set(-1.4, 0, 0.3);
    cam([303.8, 4.6, 7.5 - lt * 0.3], [304.8, 3.8, -3], 42);
    return { overlays: [{ type: 'snow' }, card('RENT DUE', '12 FISH', 'EVERY FRIDAY. NO EXCEPTIONS.', 0.2)] };
  },
};
