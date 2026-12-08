// Shared kit for the horror channel (h1..h5): dark theme, weather overlays, dog, sea.
import * as E from '../engine.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, card, sfx, scene, hemi, sun, renderer,
  mesh, mat, sph, rbox, cap, group, Character, allChars, addExtra } = E;

window.THEME = { cardBg: '#0d0d10', accent: '#c81e1e', hl: '#ff3b3b', capY: 880, capSize: 60 };   // captions lower + smaller than comedy

// sober "you" for a given costume
export function makeYou(o = {}) {
  const c = new Character({ sweater: '#3b4654', pants: '#2b2b30', hair: '#3a2a1e', hairCover: 1.25, irisColor: '#3b5a7a', ...o });
  allChars.push(c);
  return c;
}

// moody lighting after stage(): cold, dim, fog
export function mood({ fog = '#0b1018', near = 12, far = 70, hemiI = 0.35, sunI = 0.6, sunCol = '#9fb4ff', exposure = 0.85, bg = null } = {}) {
  hemi.color.set('#8fa3c8'); hemi.groundColor.set('#1a1a22'); hemi.intensity = hemiI;
  sun.intensity = sunI; sun.color.set(sunCol);
  renderer.toneMappingExposure = exposure;
  scene.environmentIntensity = 0.18;
  scene.fog = fog ? new THREE.Fog(fog, near, far) : null;
  if (bg) scene.background = new THREE.Color(bg);
}
export function warmMood(o = {}) { mood({ fog: null, hemiI: 0.45, sunI: 0.9, sunCol: '#ffcf8a', exposure: 0.9, ...o }); hemi.color.set('#ffd9a8'); }

// ---------- overlays ----------
export const vignette = (a = 0.75) => ({ type: 'custom', draw: (ctx) => {
  const g = ctx.createRadialGradient(360, 640, 260, 360, 640, 820);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 720, 1280);
} });
export const grain = (a = 0.06) => ({ type: 'custom', draw: (ctx, age, gt) => {
  const f = Math.floor(gt * 24);
  for (let i = 0; i < 260; i++) {
    const x = hash(i * 3.1 + f) * 720, y = hash(i * 7.7 + f * 1.3) * 1280;
    ctx.fillStyle = hash(i + f) > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.5})`;
    ctx.fillRect(x, y, 3, 3);
  }
} });
export const rain = (a = 0.45, slant = 0.25) => ({ type: 'custom', draw: (ctx, age, gt) => {
  ctx.strokeStyle = `rgba(190,205,230,${a})`; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 140; i++) {
    const sp = 1600 + hash(i + 2) * 900;
    const x = (hash(i) * 900 + gt * sp * slant) % 900 - 90, y = (hash(i + 5) * 1400 + gt * sp) % 1400 - 60;
    ctx.moveTo(x, y); ctx.lineTo(x - 18 * slant * 2, y - 44);
  }
  ctx.stroke();
} });
// lightning: flash at given local times
export const lightning = (times = [0.3]) => ({ type: 'custom', draw: (ctx, age) => {
  let a = 0;
  for (const t of times) { const k = age - t; if (k > 0 && k < 0.5) a = Math.max(a, (k < 0.06 ? 0.85 : k < 0.12 ? 0.2 : k < 0.18 ? 0.6 : 0.6 * (1 - (k - 0.18) / 0.32))); }
  if (a > 0) { ctx.fillStyle = `rgba(225,235,255,${a})`; ctx.fillRect(0, 0, 720, 1280); }
} });
export const blackFade = (a) => ({ type: 'custom', draw: (ctx) => { if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, 720, 1280); } } });
export const tint = (rgba) => ({ type: 'custom', draw: (ctx) => { ctx.fillStyle = rgba; ctx.fillRect(0, 0, 720, 1280); } });
// big centred text (title / closing line)
export const bigText = (text, y = 560, size = 74, color = '#ffffff', at = 0) => ({ type: 'custom', draw: (ctx, age) => {
  const k = clamp((age - at) / 0.6); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k;
  ctx.font = `900 ${size}px Mont, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size * 0.18; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round';
  const lines = text.split('\n');
  lines.forEach((l, i) => { const yy = y + (i - (lines.length - 1) / 2) * size * 1.15; ctx.strokeText(l, 360, yy); ctx.fillStyle = color; ctx.fillText(l, 360, yy); });
  ctx.restore();
} });
export const badge = (text, at = 0) => ({ type: 'custom', draw: (ctx, age) => {
  const k = backOut(clamp((age - at) / 0.3)); if (k <= 0) return;
  ctx.save(); ctx.translate(360, 1120); ctx.scale(k, k);
  ctx.font = '900 34px Mont, sans-serif'; const w = ctx.measureText(text).width + 50;
  ctx.fillStyle = '#c81e1e'; ctx.beginPath(); ctx.roundRect(-w / 2, -32, w, 64, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2);
  ctx.restore();
} });
export const std = () => [vignette(), grain()];

// ---------- dog ----------
export function makeDog({ color = '#2a2420', glow = false, scale = 1 } = {}) {
  const d = group(scene); d.scale.setScalar(scale);
  const body = group(d, [0, 1.6, 0]); d.userData.body = body;
  mesh(cap(0.75, 2.0), color, body, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  const head = group(body, [0, 0.75, 1.65]); d.userData.head = head;
  mesh(sph(0.72), color, head, [0, 0, 0]);
  mesh(rbox(0.55, 0.45, 0.8, 0.2), color, head, [0, -0.2, 0.65]);
  mesh(sph(0.13), '#111', head, [0, -0.05, 1.05]);
  for (const s of [-1, 1]) {
    mesh(new THREE.ConeGeometry(0.22, 0.6, 12), color, head, [s * 0.42, 0.6, -0.1], [1, 1, 0.6], [0, 0, -s * 0.35]);
    const eyeM = glow ? mat('#ff4a1a', { emissive: '#ff3a00', emissiveIntensity: 3 }) : mat('#1a120c', { roughness: 0.2 });
    mesh(sph(glow ? 0.14 : 0.1), eyeM, head, [s * 0.28, 0.18, 0.6]);
    if (!glow) mesh(sph(0.03), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), head, [s * 0.28 + 0.03, 0.22, 0.69]);
  }
  d.userData.legs = [];
  for (const [x, z] of [[-0.45, 0.8], [0.45, 0.8], [-0.45, -0.8], [0.45, -0.8]]) {
    const hip = group(body, [x, -0.3, z]);
    mesh(cap(0.2, 1.0), color, hip, [0, -0.75, 0]);
    d.userData.legs.push(hip);
  }
  const tail = group(body, [0, 0.3, -1.55]); d.userData.tail = tail;
  mesh(cap(0.12, 0.9), color, tail, [0, 0.4, -0.2], [1, 1, 1], [-0.7, 0, 0]);
  d.userData.run = (t, sp = 1, amp = 0.6) => {
    d.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 12 * sp + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.8 : 0)) * amp; });
    body.position.y = 1.6 + Math.abs(Math.sin(t * 12 * sp)) * 0.15 * amp;
  };
  d.userData.reset = () => { d.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); body.position.y = 1.6; head.rotation.set(0, 0, 0); tail.rotation.set(0, 0, 0); d.rotation.set(0, 0, 0); };
  return d;
}

// ---------- sea ----------
export function makeSea(parent, color = '#16263a', size = 600) {
  const geo = new THREE.PlaneGeometry(size, size, 80, 80);
  const m = mesh(geo, mat(color, { roughness: 0.35, metalness: 0.1, flatShading: true }), parent, [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]);
  m.castShadow = false;
  const base = geo.attributes.position.array.slice();
  m.userData.animate = (t, h = 0.6) => {
    const a = geo.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) { const x = base[i], y = base[i + 1]; a[i + 2] = Math.sin(x * 0.12 + t * 1.3) * h + Math.cos(y * 0.17 + t * 0.9) * h * 0.8; }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  return m;
}
