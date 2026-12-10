// Shared living room set (sofa + telly) and a TV-screen overlay, for ep17, ep19 and later.
import * as E from '../engine.js';
const { THREE, clamp, hash, stage, scene, sets, setInfo, mesh, mat, sph, rbox, cap, group, addExtra } = E;

export const LX = -500;
const lounge = group(scene, [LX, 0, 0]); sets.lounge = lounge;
setInfo.lounge = { center: [LX, 0, 0], bg: '#e6d6bd' };
{
  const fl = mesh(new THREE.PlaneGeometry(50, 50), '#8c6a4a', lounge, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); fl.castShadow = false;
  mesh(new THREE.PlaneGeometry(50, 30), '#e6d6bd', lounge, [0, 15, -5.2]).castShadow = false;
  mesh(new THREE.CircleGeometry(6.5, 40), '#c85a4a', lounge, [0, 0.03, 0.5], [1.3, 0.9, 1], [-Math.PI / 2, 0, 0]).castShadow = false;   // rug
  // sofa
  const teal = '#3f8f8a', teal2 = '#357c78';
  mesh(rbox(8.4, 1.3, 3.2, 0.35), teal, lounge, [0, 1.15, -2.4]);
  mesh(rbox(8.4, 3.4, 1.0, 0.4), teal, lounge, [0, 2.9, -4.1]);
  for (const s of [-1, 1]) mesh(rbox(1.1, 2.6, 3.4, 0.4), teal2, lounge, [s * 4.5, 1.5, -2.5]);
  for (const s of [-1, 1]) mesh(rbox(3.6, 0.5, 2.6, 0.25), '#4aa39d', lounge, [s * 1.9, 1.95, -2.3]);
  mesh(rbox(1.5, 1.5, 0.5, 0.25), '#f2c230', lounge, [3.0, 2.9, -3.3], [1, 1, 1], [0.2, 0, 0.3]);                 // cushion
  // lamp + picture + plant
  mesh(new THREE.CylinderGeometry(0.08, 0.08, 7, 8), '#3a3a3e', lounge, [-6.6, 3.5, -3.8]);
  mesh(new THREE.CylinderGeometry(0.7, 1.2, 1.6, 20, 1, true), mat('#ffe2a0', { emissive: '#ffcf70', emissiveIntensity: 0.6, side: THREE.DoubleSide }), lounge, [-6.6, 7.4, -3.8]);
  mesh(rbox(3.4, 2.4, 0.15, 0.08), '#5a3a22', lounge, [1.5, 8.2, -5.1]);
  mesh(new THREE.PlaneGeometry(3.0, 2.0), '#9fd3f0', lounge, [1.5, 8.2, -5.0]).castShadow = false;
  mesh(new THREE.ConeGeometry(0.9, 1.4, 3), '#ffffff', lounge, [1.0, 7.8, -4.98], [1, 1, 0.05]);
  mesh(new THREE.CylinderGeometry(0.7, 0.5, 1.2, 16), '#c9884a', lounge, [6.8, 0.6, -3.6]);
  for (let i = 0; i < 6; i++) mesh(sph(0.6), '#3f8a3a', lounge, [6.8 + Math.sin(i * 1.1) * 0.7, 1.9 + (i % 3) * 0.6, -3.6 + Math.cos(i * 1.7) * 0.5], [0.6, 1.3, 0.6]);
}
export const tvLight = new THREE.PointLight(0x9fc8ff, 0, 26, 1.3); tvLight.position.set(LX, 4.2, 5.5); scene.add(tvLight);

// stage the lounge; tv: 0 = off, >0 = flicker strength
export function loungeStage(chars = [], show = [], { tv = 1, t = 0, dark = 0 } = {}) {
  stage({ set: 'lounge', chars, show, dark });
  tvLight.intensity = tv ? 16 * tv * (0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5.3)) : 0;
}
export function sitOnSofa(c, x = 0) {
  c.root.position.set(LX + x, 0, -2.7); c.root.rotation.set(0, 0, 0);
  c.legs[0].hip.rotation.x = -1.45; c.legs[1].hip.rotation.x = -1.45;
}

// full-frame "you're looking at the telly" overlay: bezel, scanlines, channel bug, optional lower-third
export function tvFrame({ off = 0, bug = 'PLANET ICE', lower = null, lowerCol = '#1d2233' } = {}) {
  return { type: 'custom', draw: (ctx, age, gt, W, H) => {
    if (off) { ctx.fillStyle = `rgba(4,6,10,${off})`; ctx.fillRect(0, 0, W, H); }
    else {
      ctx.fillStyle = 'rgba(120,170,255,0.06)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(0,0,0,0.07)'; for (let y = (Math.floor(gt * 30) % 6); y < H; y += 6) ctx.fillRect(0, y, W, 2);
    }
    if (lower && !off) {
      const k = clamp(age / 0.25); const y = 965;
      ctx.fillStyle = lowerCol; ctx.fillRect(40 - (1 - k) * 700, y, 640, 86);
      ctx.fillStyle = '#f2c230'; ctx.fillRect(40 - (1 - k) * 700, y, 14, 86);
      ctx.fillStyle = '#fff'; ctx.font = '900 30px Mont, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lower[0], 74 - (1 - k) * 700, y + 28);
      ctx.fillStyle = '#f2c230'; ctx.font = '800 24px Mont, sans-serif'; ctx.fillText(lower[1], 74 - (1 - k) * 700, y + 62);
    }
    // bezel
    ctx.fillStyle = '#0b0b0e';
    ctx.fillRect(0, 0, W, 22); ctx.fillRect(0, 0, 22, H); ctx.fillRect(W - 22, 0, 22, H); ctx.fillRect(0, H - 170, W, 170);
    ctx.fillStyle = '#1b1b20'; ctx.fillRect(22, H - 170, W - 44, 6);
    ctx.fillStyle = '#3a3a42'; ctx.font = '800 22px Mont, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TELLY', W / 2, H - 120);
    ctx.fillStyle = off ? '#ff2020' : '#35e06a'; ctx.beginPath(); ctx.arc(W - 70, H - 120, 7, 0, 7); ctx.fill();
    if (!off && bug) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '900 24px Mont, sans-serif'; ctx.textAlign = 'right'; ctx.fillText(bug, W - 44, 1080); ctx.fillStyle = '#e0342f'; ctx.fillRect(W - 44 - ctx.measureText(bug).width - 26, 1070, 16, 16); }
  } };
}
