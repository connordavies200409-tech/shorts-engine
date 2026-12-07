// Shared props/helpers for batch 2 episodes (ep8..ep14).
import * as E from '../engine.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, peng, phone, fridge, fridgeGlow, sets,
  mesh, mat, sph, rbox, cap, group, canvasTex, addExtra, makeFace } = E;

// Gary's unimpressed eyebrows
export const garyBrows = group(peng.head);
for (const s of [-1, 1]) mesh(cap(0.04, 0.28), '#111111', garyBrows, [s * 0.3, 0.4, 0.72], [1, 1, 0.6], [0, 0, Math.PI / 2 + s * 0.12]);
addExtra('garyBrows', garyBrows);

// cardboard parcel
export function makeBox(parent, w = 2, h = 1.6, d = 1.8, color = '#c99a62') {
  const g = group(parent);
  mesh(rbox(w, h, d, 0.08), color, g, [0, h / 2, 0]);
  mesh(new THREE.BoxGeometry(w + 0.02, 0.06, 0.4), '#e8d7a8', g, [0, h + 0.005, 0]);
  mesh(new THREE.BoxGeometry(0.4, h * 0.6, 0.02), '#e8d7a8', g, [0, h * 0.7, d / 2 + 0.005]);
  return g;
}

// lazily drawn phone screen (fonts are only ready after window.ready())
export function lazyTex(draw, w = 300, h = 600) {
  let t = null;
  return () => (t ||= canvasTex(w, h, draw));
}
export function chatScreen(name, msgs) {
  return (g, w, h) => {
    g.fillStyle = '#f2f2f6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 96);
    g.fillStyle = '#e45a92'; g.beginPath(); g.arc(46, 52, 26, 0, 7); g.fill();
    g.fillStyle = '#111'; g.font = '900 28px Mont, sans-serif'; g.textAlign = 'left'; g.fillText(name, 86, 62);
    let y = 150;
    for (const m of msgs) {
      g.font = '800 26px Mont, sans-serif';
      const tw = Math.min(w - 70, g.measureText(m).width + 36);
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(18, y - 36, tw, 56, 22); g.fill();
      g.fillStyle = '#111'; g.fillText(m, 36, y);
      y += 74;
    }
  };
}

// kitchen staging helper: hero standing at x
export function kitchen(chars = [hero], show = [], extra = {}) {
  stage({ set: 'kitchen', chars, show, ...extra });
  fridge.face.position.y = 3.3;
  hero.torso.scale.set(1, 1, 1);
}

// talking fridge close-up
export function fridgeTalk(lt, d, { brow = -0.6, lid = 0.45, look = [0, 0], open = 0 } = {}) {
  fridge.setFace(true, { lid, brow, look });
  if (open) { fridge.open(open); fridgeGlow.position.set(5, 4, -1); fridgeGlow.intensity = open * 30; }
  // little "talk" bounce
  fridge.face.position.y = 3.3 + Math.abs(Math.sin(lt * 9)) * 0.06;
}

export function mateClose(lt, d, { brow = -0.8, lid = 0.12, x = 1.0, z = 1.0, set = 'kitchen', show = [] } = {}) {
  stage({ set, chars: [mate], show });
  mate.root.position.set(x, 0, z); mate.root.rotation.y = 0;
  mate.face({ lid, brow, look: [0.2, 0] });
  mate.talk(lt, 11, 0.9);
  mate.head.rotation.z = Math.sin(lt * 3) * 0.05;
  cam([x, 5.0, z + 7.0 - lt * 0.25], [x, 4.8, z], 40);
}

// Gary the penguin standing pose with brows
export function garyPose(x, z, ry = 0) {
  peng.root.position.set(x, 0, z); peng.root.rotation.y = ry;
}

export const fadeIn = (lt, dur = 0.25) => ({ type: 'flash', a: 1 - clamp(lt / dur) });
