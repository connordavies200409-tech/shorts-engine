import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk, lazyTex } from './kit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, peng, phone, fridge, sets,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

const FX = 5.0, FZ = -4.4;

// one hiccup = a quick hop; returns height for time lt given hiccup times
function hop(lt, times, amp = 1.2, dur = 0.42) {
  let y = 0;
  for (const t0 of times) { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) y = Math.max(y, Math.sin(k * Math.PI) * amp); }
  return y;
}
// glass of water in the left hand
const glass = group(hero.arms[1].sh, [0, -2.15, 0.15]);
mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.85, 20, 1, true), mat('#dff4ff', { transparent: true, opacity: 0.5, roughness: 0.05, side: THREE.DoubleSide }), glass, [0, 0, 0]);
const glassWater = mesh(new THREE.CylinderGeometry(0.29, 0.25, 0.5, 20), mat('#7cc8ff', { transparent: true, opacity: 0.7, roughness: 0.1 }), glass, [0, -0.15, 0]);
addExtra('glass', glass);
const spill = group(E.scene); const spillBits = [];
for (let i = 0; i < 14; i++) spillBits.push(mesh(sph(0.13, 10, 8), mat('#5ab0ff', { roughness: 0.1, transparent: true, opacity: 0.85 }), spill, [0, 0, 0]));
addExtra('spill', spill);

// the electric bill, held up in front of the fridge
const billTex = lazyTex((g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e0342f'; g.fillRect(0, 0, w, 70);
  g.fillStyle = '#fff'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('ELECTRIC BILL', w / 2, 47);
  g.fillStyle = '#222'; g.font = '800 20px Mont, sans-serif'; g.textAlign = 'left';
  ['FRIDGE ........ £388', 'KETTLE .......... £19', 'FAIRY LIGHTS .. £5'].forEach((l, i) => g.fillText(l, 22, 120 + i * 34));
  g.fillStyle = '#e0342f'; g.font = '900 64px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('£412', w / 2, 300);
  g.fillStyle = '#222'; g.font = '900 22px Mont, sans-serif'; g.fillText('FINAL DEMAND', w / 2, 345);
}, 300, 380);
const bill = group(E.scene);
const billMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 });
mesh(new THREE.PlaneGeometry(2.4, 3.04), billMat, bill, [0, 0, 0]).castShadow = false;
addExtra('bill', bill);

const endTex = lazyTex((g, w, h) => {
  g.fillStyle = '#0f1424'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.font = '900 44px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('GARY', w / 2, 240);
  g.fillStyle = '#ff453a'; g.font = '800 26px Mont, sans-serif'; g.fillText('CALL ENDED', w / 2, 290);
  g.fillStyle = '#ff453a'; g.beginPath(); g.arc(w / 2, 500, 40, 0, 7); g.fill();
});
const tenantTex = lazyTex((g, w, h) => {
  g.fillStyle = '#16263a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.font = '900 40px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('TENANT', w / 2, 240);
  g.fillStyle = '#35c759'; g.font = '800 26px Mont, sans-serif'; g.fillText('00:04', w / 2, 290);
  g.fillStyle = '#ff453a'; g.beginPath(); g.arc(w / 2, 500, 40, 0, 7); g.fill();
});
function garyPhone() {
  phone.setTex(tenantTex());
  stage({ set: 'ice', chars: [], show: ['peng', 'garyBrows', 'phone'] });
  peng.root.position.set(300, 0, 0); peng.root.rotation.y = 0;
  peng.flip[1].f.rotation.set(0, 0, 2.5);
  phone.g.position.set(300.95, 3.55, 0.15); phone.g.rotation.set(0, -1.3, 0.1); phone.g.scale.setScalar(0.6);
}

export const SHOTS = {
  arrive(lt, d) {
    kitchen([hero]);
    const p = clamp(lt / (d * 0.6));
    hero.root.position.set(lerp(3.5, -1.5, easeOut(p)), hop(lt, [d * 0.82], 0.9), 0.6); hero.root.rotation.y = lerp(-1.2, -0.1, p);
    hero.walk(lt, 1.2, 0.45 * (1 - p));
    sway(hero, lt, 2.2);
    const h = lt > d * 0.82 && lt < d * 0.82 + 0.4;
    hero.face(h ? { lid: 0.0, brow: 1, mouth: 0.9 } : { lid: 0.55, smile: true, brow: 0.2 });
    cam([-0.5, 5.6, 13.0 - lt * 0.4], [-1.0, 4.4, 0.0], 42);
    return { overlays: [card('TIME', '3:33 AM', 'DIAPHRAGM: REBELLING', 0.2), sfx('*HIC*', 520, 360, '#ffe94a', d * 0.82, 88, 0.12)] };
  },
  jump(lt, d) {
    kitchen([hero]);
    const T = [d * 0.15, d * 0.55];
    const y = hop(lt, T, 2.0, 0.5);
    hero.root.position.set(-1.5, y, 0.6); hero.root.rotation.y = -0.1;
    hero.arm(0, 0.3, 0.3 + y * 0.35); hero.arm(1, 0.3, 0.3 + y * 0.35);
    hero.legs[0].hip.rotation.x = -y * 0.15; hero.legs[1].hip.rotation.x = y * 0.1;
    hero.face(y > 0.2 ? { lid: 0.0, brow: 1, mouth: 0.9 } : { lid: 0.5, brow: 0.6, frown: true });
    const n = lt > T[1] ? 2 : lt > T[0] ? 1 : 0;
    cam([-1.2, 6.6, 16.5], [-1.3, 6.0, 0.0], 46);
    return { overlays: [card('HICCUPS', String(n + 11), 'HEIGHT: ONE FOOT', 0.1), ...T.map(t => sfx('*HIC*', 520, 380, '#ffe94a', t, 88, 0.12))] };
  },
  water(lt, d) {
    kitchen([hero], ['glass', 'spill']);
    const flip = easeOut(clamp(lt / 0.5));
    hero.root.position.set(-1.5, lerp(0, 6.6, flip) + hop(lt, [d * 0.7], 0.6), 0.6);
    hero.root.rotation.z = Math.PI * flip;
    hero.root.rotation.y = -0.15;
    hero.arm(1, 2.2, 0.1); hero.arm(0, 0.1, 0.9);
    hero.legs[0].hip.rotation.z = 0.25; hero.legs[1].hip.rotation.z = -0.25;
    hero.face({ lid: 0.3, brow: 0.8, mouth: 0.5 });
    spillBits.forEach((b, i) => {
      const ph = (lt * 1.2 + i / spillBits.length) % 1;
      b.position.set(-1.0 + (hash(i) - 0.5) * 1.2, 2.6 - ph * 2.6, 2.0 + hash(i + 4) * 0.8);
    });
    cam([-1.0, 4.4, 13.0 - lt * 0.3], [-1.4, 3.6, 0.0], 44);
    return { overlays: [card('TECHNIQUE', 'UPSIDE DOWN', 'SUCCESS RATE: 0%', 0.3), sfx('*HIC*', 520, 380, '#ffe94a', d * 0.7, 88, 0.12)] };
  },
  boo(lt, d) {
    kitchen([hero, mate]);
    const p = backOut(clamp((lt - d * 0.4) / 0.3));
    mate.root.position.set(lerp(6.0, 1.2, clamp((lt - d * 0.35) / 0.3)), p * 0.6, 1.0); mate.root.rotation.y = -0.7;
    mate.arm(0, 0.2, 2.6 * p); mate.arm(1, 0.2, 2.6 * p);
    mate.face({ lid: 0.0, brow: -0.9, mouth: 0.9 * p });
    hero.root.position.set(-1.6, 0, 0.6); hero.root.rotation.y = 0.4;
    hero.face({ lid: 0.55, brow: 0.2, mouth: 0.1, look: [0.6, 0] });
    sway(hero, lt, 1);
    cam([-0.2, 5.6, 13.0], [-0.2, 4.4, 0.5], 44);
    return { overlays: [lt > d * 0.45 ? bubble('BOO!', 470, 300, d * 0.45) : null] };
  },
  nothing(lt, d) {
    kitchen([hero, mate]);
    mate.root.position.set(1.2, 0, 1.0); mate.root.rotation.y = -0.7;
    mate.arm(0, 0.2, 2.4); mate.arm(1, 0.2, 2.4);
    mate.face({ lid: 0.3, brow: 0.5, mouth: 0.3 });
    hero.root.position.set(-1.6, hop(lt, [d * 0.35], 1.4), 0.6); hero.root.rotation.y = 0.2;
    hero.face({ lid: 0.6, brow: 0, mouth: 0.1, look: [-0.2, 0] });
    cam([-1.4, 6.0, 10.5], [-1.4, 5.0, 0.6], 40);
    return { overlays: [sfx('*HIC*', 520, 380, '#ffe94a', d * 0.35, 88, 0.12)] };
  },
  fridge(lt, d) {
    kitchen([]);
    fridgeTalk(lt, d, { brow: -0.9, lid: 0.3, look: [0, -0.2] });
    const up = backOut(clamp((lt - d * 0.4) / 0.35));
    bill.visible = up > 0.01;
    if (!billMat.map) { billMat.map = billTex(); billMat.needsUpdate = true; }
    bill.position.set(FX + 0.9, lerp(-0.5, 1.15, up), FZ + 2.5); bill.rotation.set(-0.05, -0.15, 0.08); bill.scale.setScalar(0.62);
    cam([FX + 0.5, 4.0, FZ + 13.0 - lt * 0.3], [FX + 0.5, 2.5, FZ], 42);
    return { overlays: [lt > d * 0.55 ? card('SCARIEST THING', '£412', 'IN THE FLAT', d * 0.55) : null] };
  },
  still(lt, d) {
    kitchen([hero]);
    hero.root.position.set(-1.6, hop(lt, [d * 0.4], 1.6), 0.6); hero.root.rotation.y = 0.1;
    hero.face(lt > d * 0.4 && lt < d * 0.4 + 0.4 ? { lid: 0, brow: 1, mouth: 0.9 } : { lid: 0.6, brow: 0.5, frown: true });
    sway(hero, lt, 1);
    cam([-1.4, 6.0, 11.0], [-1.4, 5.0, 0.6], 40);
    return { overlays: [card('HICCUPS', '57', 'AND COUNTING', 0.1), sfx('*HIC*', 520, 380, '#ffe94a', d * 0.4, 88, 0.12)] };
  },
  gary(lt, d) {
    garyPhone();
    peng.head.rotation.z = Math.sin(lt * 2) * 0.03;
    cam([300, 3.8, 6.2 - lt * 0.3], [300, 3.3, 0], 40);
    return { overlays: [{ type: 'snow' }, bubble("RENT'S GONE UP.", 360, 300, d * 0.45)] };
  },
  gone(lt, d) {
    kitchen([hero], ['phone']);
    phone.setTex(endTex());
    const v = new THREE.Vector3(); hero.root.position.set(-1.5, 0, 1.0); hero.root.rotation.y = -0.1;
    hero.head.getWorldPosition(v);
    phone.g.position.set(v.x + 1.15, v.y - 0.05, v.z + 0.1); phone.g.rotation.set(0, -1.35, 0.15); phone.g.scale.setScalar(0.75);
    hero.arm(1, 0.15, 2.8);
    hero.face({ lid: 0.0, brow: 1, mouth: 0.05, look: [0, 0] });
    cam([-1.3, 5.7, 7.4 - lt * 0.2], [-1.3, 5.3, 1.0], 38);
    return { overlays: [card('NEW RENT', '13 FISH', 'HICCUPS: CURED', 0.2)] };
  },
  mate_hic(lt, d) {
    kitchen([hero, mate]);
    const T = [d * 0.45, d * 0.8];
    mate.root.position.set(1.2, hop(lt, T, 0.9), 1.0); mate.root.rotation.y = -0.3;
    const h = T.some(t => lt > t && lt < t + 0.4);
    mate.face(h ? { lid: 0, brow: 1, mouth: 0.9 } : { lid: 0.3, brow: 0.6, frown: true });
    hero.root.position.set(-1.8, 0, 0.8); hero.root.rotation.y = 0.35;
    hero.face({ lid: 0.55, smile: true, brow: 0, look: [0.6, 0] });
    sway(hero, lt, 0.8);
    cam([-0.3, 6.0, 14.5 - lt * 0.3], [-0.3, 5.0, 0.6], 46);
    return { overlays: T.map(t => sfx('*HIC*', 540, 360, '#ffe94a', t, 88, 0.12)) };
  },
};
