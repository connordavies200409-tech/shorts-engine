// Flat 2D "shadow" engine: dark vector silhouettes with a thin warm rim light, mist, rain,
// and bold condensed phrase captions. Same frame API as engine.js (setTimeline / ready / frame).
export const W = 720, H = 1280;
const out = document.getElementById('out');
const ctx = out.getContext('2d');

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export const P = {
  sky0: '#0c1218', sky1: '#28323b', ink: '#06080b', ink2: '#0f151b', ink3: '#18212a',
  rim: '#f0c88c', cream: '#f3e2bd', tan: '#e6b98a', warm: '201,120,47', cold: '150,170,190',
  leaf: '#2c4634', leaf2: '#1b2c22', red: '#b53a32', pale: '#d9dfe0',
};

// ---------- backdrop ----------
export function bg(c, c0 = P.sky0, c1 = P.sky1) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c0); g.addColorStop(1, c1);
  c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120);
}
// flat drifting mist ellipses
export function haze(c, t, { n = 7, rgb = '150,165,175', a = 0.09, seed = 1, y0 = 150, y1 = 1050, speed = 5 } = {}) {
  for (let i = 0; i < n; i++) {
    const w = 160 + hash(i + seed) * 300, h = 26 + hash(i + seed * 3) * 46;
    const x = ((hash(i * 7 + seed) * (W + 500) + t * speed * (0.5 + hash(i + 9))) % (W + 500)) - 250;
    const y = lerp(y0, y1, hash(i * 3 + seed * 5));
    c.fillStyle = `rgba(${rgb},${a * (0.6 + hash(i + 4) * 0.8)})`;
    c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill();
  }
}
export function rain(c, t, { a = 0.3, n = 110, slant = 0.1, len = 46 } = {}) {
  c.strokeStyle = `rgba(200,212,225,${a})`; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < n; i++) {
    const sp = 1500 + hash(i + 2) * 900;
    const x = (hash(i) * (W + 200) + t * sp * slant) % (W + 200) - 100, y = (hash(i + 5) * (H + 200) + t * sp) % (H + 200) - 100;
    c.moveTo(x, y); c.lineTo(x - len * slant, y - len * (0.6 + hash(i + 8) * 0.6));
  }
  c.stroke();
}
export function glow(c, x, y, r, rgb = P.warm, a = 0.8) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
export function vignette(c, a = 0.75) {
  const g = c.createRadialGradient(W / 2, H / 2, 280, W / 2, H / 2, 860); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120);
}
export function fade(c, a, rgb = '0,0,0') { if (a > 0) { c.fillStyle = `rgba(${rgb},${Math.min(1, a)})`; c.fillRect(-60, -60, W + 120, H + 120); } }
export function rect(c, x, y, w, h, color, r = 0) { c.fillStyle = color; c.beginPath(); if (r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); }
export function ell(c, x, y, rx, ry, color, rot = 0) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); }
export function poly(c, pts, color) { c.fillStyle = color; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
export function line(c, pts, color, lw = 3) { c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
// ground silhouette with a gentle curve
export function ground(c, y, color = P.ink, amp = 14, seed = 1) {
  c.fillStyle = color; c.beginPath(); c.moveTo(-60, H + 60); c.lineTo(-60, y);
  for (let x = -60; x <= W + 60; x += 60) c.lineTo(x, y + Math.sin(x * 0.011 + seed) * amp + Math.sin(x * 0.027 + seed * 2) * amp * 0.4);
  c.lineTo(W + 60, H + 60); c.closePath(); c.fill();
}
export function trunk(c, x, w, color = P.ink2, lean = 0) { poly(c, [[x - w / 2 + lean, -60], [x + w / 2 + lean, -60], [x + w * 0.62, H + 60], [x - w * 0.62, H + 60]], color); }
// misty woods: three layers of trunks with flat mist between them, parallax on `scroll`
export function forest(c, t, { scroll = 0, base = 700, road = true } = {}) {
  bg(c);
  ell(c, 520, 250, 150, 110, 'rgba(160,175,190,0.10)'); ell(c, 520, 250, 90, 66, 'rgba(170,185,200,0.10)');   // hazy moon
  const layer = (n, gap, par, w0, w1, color, seed) => { for (let i = 0; i < n; i++) { const span = n * gap; const x = ((i * gap + hash(i + seed) * gap * 0.5 - scroll * par) % span + span) % span - 120; trunk(c, x, w0 + hash(i + seed * 2) * w1, color, (hash(i + seed * 3) - 0.5) * 14); } };
  layer(9, 120, 0.15, 14, 16, '#1e2831', 1);
  haze(c, t, { seed: 3, n: 5, y0: 300, y1: base - 40, a: 0.08 });
  layer(6, 190, 0.35, 28, 30, '#141c24', 4);
  haze(c, t, { seed: 8, n: 4, y0: base - 220, y1: base, a: 0.09, speed: 9 });
  ground(c, base, '#10171d', 8, 2);
  if (road) {
    rect(c, -60, base + 50, W + 120, 150, '#0a0f14');
    for (let i = 0; i < 6; i++) { const x = ((i * 190 - scroll) % 1140 + 1140) % 1140 - 200; rect(c, x, base + 120, 90, 7, 'rgba(240,226,190,0.15)'); }
    ground(c, base + 200, P.ink, 6, 5);
  }
}
export function forestFront(c, { scroll = 0 } = {}) {      // call last: big near trunks sliding past
  for (let i = 0; i < 3; i++) { const span = 1500; const x = ((i * 520 + hash(i + 11) * 200 - scroll * 1.3) % span + span) % span - 300; trunk(c, x, 70 + hash(i + 13) * 50, P.ink, (hash(i + 17) - 0.5) * 20); }
}
export function pine(c, x, base, h, color = P.ink2) {
  c.fillStyle = color; c.fillRect(x - h * 0.02, base - h * 0.2, h * 0.04, h * 0.2);
  for (let k = 0; k < 4; k++) { const y = base - h * 0.15 - k * h * 0.2, w = h * (0.26 - k * 0.05); c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - h * 0.32); c.lineTo(x + w, y); c.closePath(); c.fill(); }
}
export function leaf(c, x, y, s, rot, color = P.leaf, vein = null) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(60, -70, 220, -80, 300, 0); c.bezierCurveTo(220, 50, 60, 50, 0, 0); c.fill();
  if (vein) { c.strokeStyle = vein; c.lineWidth = 3; c.beginPath(); c.moveTo(10, 0); c.quadraticCurveTo(150, -24, 290, 0); c.stroke(); }
  c.restore();
}

// ---------- rim-lit silhouettes ----------
// draw(c) must only add fills using the current fillStyle. It is drawn once in the rim colour, nudged
// towards the light, then again in ink on top, which leaves a thin lit edge.
export function sil(c, draw, { ink = P.ink, rim = P.rim, lx = -2.5, ly = -2.5, rimA = 0.95 } = {}) {
  if (rim && rimA > 0) { c.save(); c.translate(lx, ly); c.globalAlpha *= rimA; c.fillStyle = rim; draw(c); c.restore(); }
  c.fillStyle = ink; draw(c);
}
function limb(c, x0, y0, len, ang, w0, w1) {
  const x1 = x0 + Math.sin(ang) * len, y1 = y0 + Math.cos(ang) * len, nx = Math.cos(ang), ny = -Math.sin(ang);
  c.beginPath(); c.moveTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); c.lineTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); c.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); c.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2); c.closePath(); c.fill();
  c.beginPath(); c.arc(x0, y0, w0 / 2, 0, 7); c.fill(); c.beginPath(); c.arc(x1, y1, w1 / 2, 0, 7); c.fill();
  return [x1, y1];
}
// standing / walking figure. (x, y) = feet. Height is about 300 * s.
export function personShape(c, x, y, s = 1, { lean = 0, armL = 0.08, armR = -0.08, step = 0, hair = 'short', dress = false, child = false, tilt = 0, hood = false, bend = 0 } = {}) {
  const k = child ? 0.82 : 1, legL = 132 * s * k, torL = 108 * s * k, hr = (child ? 30 : 27) * s;
  const hipX = x, hipY = y - legL * Math.cos(step * 0.6), shX = hipX + lean * 40 * s, shY = hipY - torL;
  const headX = shX + (lean * 14 + tilt * 30) * s, headY = shY - hr * 1.18 + Math.abs(tilt) * 10 * s + bend * 22 * s;
  if (!dress) { limb(c, hipX - 9 * s, hipY, legL, step, 24 * s, 17 * s); limb(c, hipX + 9 * s, hipY, legL, -step, 24 * s, 17 * s); }
  else { limb(c, hipX - 9 * s, hipY + legL * 0.5, legL * 0.5, step * 0.5, 15 * s, 12 * s); limb(c, hipX + 9 * s, hipY + legL * 0.5, legL * 0.5, -step * 0.5, 15 * s, 12 * s); }
  c.beginPath(); c.moveTo(shX - 31 * s, shY + 6 * s); c.quadraticCurveTo(shX, shY - 12 * s, shX + 31 * s, shY + 6 * s);
  if (dress) { c.lineTo(hipX + 52 * s, hipY + legL * 0.58); c.lineTo(hipX - 52 * s, hipY + legL * 0.58); }
  else { c.lineTo(hipX + 25 * s, hipY + 10 * s); c.lineTo(hipX - 25 * s, hipY + 10 * s); }
  c.closePath(); c.fill();
  limb(c, shX - 30 * s, shY + 12 * s, 98 * s * k, armL, 17 * s, 13 * s); limb(c, shX + 30 * s, shY + 12 * s, 98 * s * k, armR, 17 * s, 13 * s);
  c.beginPath(); c.rect(shX - 8 * s + (headX - shX) * 0.5, shY - 14 * s, 16 * s, 20 * s); c.fill();
  c.beginPath(); c.ellipse(headX, headY, hr, hr * 1.14, tilt * 0.5, 0, 7); c.fill();
  if (hair === 'long') { c.beginPath(); c.moveTo(headX - hr * 1.08, headY - hr * 0.4); c.quadraticCurveTo(headX - hr * 1.5, headY + hr * 2.2, headX - hr * 0.9, headY + hr * 3.4); c.lineTo(headX + hr * 0.9, headY + hr * 3.4); c.quadraticCurveTo(headX + hr * 1.5, headY + hr * 2.2, headX + hr * 1.08, headY - hr * 0.4); c.closePath(); c.fill(); }
  if (hair === 'bun') { c.beginPath(); c.arc(headX, headY - hr * 1.3, hr * 0.5, 0, 7); c.fill(); }
  if (hood) { c.beginPath(); c.moveTo(headX - hr * 1.35, headY + hr * 1.5); c.quadraticCurveTo(headX - hr * 1.6, headY - hr * 1.7, headX, headY - hr * 1.75); c.quadraticCurveTo(headX + hr * 1.6, headY - hr * 1.7, headX + hr * 1.35, headY + hr * 1.5); c.closePath(); c.fill(); }
  return { headX, headY, hr, shX, shY, hipX, hipY };
}
export function person(c, x, y, s, o = {}, style = {}) { let r; sil(c, cc => { r = personShape(cc, x, y, s, o); }, style); return r; }
// head-and-shoulders
export function bustShape(c, x, y, s = 1, { hair = 'short', turn = 0 } = {}) {
  c.beginPath(); c.moveTo(x - 150 * s, y + 260 * s); c.quadraticCurveTo(x - 150 * s, y + 110 * s, x - 40 * s, y + 92 * s); c.lineTo(x + 40 * s, y + 92 * s); c.quadraticCurveTo(x + 150 * s, y + 110 * s, x + 150 * s, y + 260 * s); c.closePath(); c.fill();
  c.beginPath(); c.rect(x - 26 * s, y + 40 * s, 52 * s, 70 * s); c.fill();
  c.beginPath(); c.ellipse(x + turn * 10 * s, y, 62 * s, 74 * s, 0, 0, 7); c.fill();
  if (hair === 'long') { c.beginPath(); c.moveTo(x - 68 * s, y - 20 * s); c.quadraticCurveTo(x - 100 * s, y + 120 * s, x - 70 * s, y + 250 * s); c.lineTo(x + 70 * s, y + 250 * s); c.quadraticCurveTo(x + 100 * s, y + 120 * s, x + 68 * s, y - 20 * s); c.closePath(); c.fill(); }
  if (hair === 'hood') { c.beginPath(); c.moveTo(x - 100 * s, y + 130 * s); c.quadraticCurveTo(x - 118 * s, y - 110 * s, x, y - 112 * s); c.quadraticCurveTo(x + 118 * s, y - 110 * s, x + 100 * s, y + 130 * s); c.closePath(); c.fill(); }
}
export function bust(c, x, y, s, o = {}, style = {}) { sil(c, cc => bustShape(cc, x, y, s, o), style); }
export function eyes(c, x, y, gap = 22, r = 5, color = '#ffffff', a = 1) { c.save(); c.globalAlpha *= a; c.fillStyle = color; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(x + sx * gap, y, r * 1.25, r, 0, 0, 7); c.fill(); } c.restore(); }

// ---------- things ----------
export function carShape(c, x, y, s = 1, dir = 1) {       // (x, y) = centre of the wheel line
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  c.beginPath(); c.moveTo(-170, -8); c.lineTo(-170, -50); c.quadraticCurveTo(-160, -66, -118, -70); c.lineTo(-76, -116); c.quadraticCurveTo(-60, -124, 30, -122); c.lineTo(84, -72); c.quadraticCurveTo(150, -66, 168, -52); c.lineTo(172, -8); c.closePath(); c.fill();
  for (const wx of [-104, 104]) { c.beginPath(); c.arc(wx, -6, 30, 0, 7); c.fill(); }
  c.restore();
}
export function truckShape(c, x, y, s = 1, dir = 1) {
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  c.beginPath(); c.rect(-260, -210, 330, 200); c.fill();
  c.beginPath(); c.moveTo(80, -10); c.lineTo(80, -150); c.lineTo(150, -150); c.lineTo(196, -84); c.lineTo(226, -76); c.lineTo(226, -10); c.closePath(); c.fill();
  for (const wx of [-190, -110, 150]) { c.beginPath(); c.arc(wx, -8, 36, 0, 7); c.fill(); }
  c.restore();
}
// cone of light from (x, y) pointing along dir (1 right / -1 left)
export function beam(c, x, y, len, spread, dir = 1, rgb = '255,236,190', a = 0.3) {
  const g = c.createLinearGradient(x, y, x + dir * len, y); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + dir * len, y - spread); c.lineTo(x + dir * len, y + spread * 0.7); c.lineTo(x, y + 6); c.closePath(); c.fill();
}
// driver's-eye view: windscreen, a big rear-view mirror (inMirror(c, mx, my, mw, mh) draws the reflection), dashboard and wheel
export function rearView(c, t, inMirror, { rainA = 0.2 } = {}) {
  bg(c, '#0a0f14', '#1b242c');
  haze(c, t, { seed: 4, y0: 150, y1: 700, a: 0.07 });
  for (let i = 0; i < 7; i++) trunk(c, ((i * 120 - 20 + hash(i) * 40 - t * 90) % 840 + 840) % 840 - 60, 16 + hash(i + 3) * 18, '#1a232b');
  haze(c, t, { seed: 9, n: 4, y0: 500, y1: 760, a: 0.08 });
  if (rainA) rain(c, t, { a: rainA });
  const mx = 60, my = 220, mw = 600, mh = 280;
  c.save(); c.beginPath(); c.roundRect(mx, my, mw, mh, 46); c.clip();
  rect(c, mx, my, mw, mh, '#11181e');
  rect(c, mx + 60, my + 20, mw - 120, 90, '#1f2a33', 16);
  inMirror(c, mx, my, mw, mh, 'back');
  sil(c, cc => { cc.beginPath(); cc.roundRect(mx + 30, my + 130, 250, 200, 36); cc.fill(); cc.beginPath(); cc.roundRect(mx + 320, my + 130, 250, 200, 36); cc.fill(); }, { ink: '#0a0e12', rimA: 0.5 });
  inMirror(c, mx, my, mw, mh, 'front');
  c.restore();
  c.strokeStyle = P.ink; c.lineWidth = 14; c.beginPath(); c.roundRect(mx, my, mw, mh, 46); c.stroke();
  c.strokeStyle = 'rgba(240,200,140,0.5)'; c.lineWidth = 2; c.beginPath(); c.roundRect(mx - 6, my - 6, mw + 12, mh + 12, 50); c.stroke();
  rect(c, W / 2 - 12, -60, 24, my + 62, P.ink);
  sil(c, cc => { cc.beginPath(); cc.moveTo(-60, 800); cc.quadraticCurveTo(W / 2, 730, W + 60, 800); cc.lineTo(W + 60, H + 60); cc.lineTo(-60, H + 60); cc.closePath(); cc.fill(); }, { ly: -3, lx: 0, rimA: 0.6 });
  c.strokeStyle = P.ink3; c.lineWidth = 38; c.beginPath(); c.arc(W / 2, 1150, 250, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.strokeStyle = 'rgba(240,200,140,0.35)'; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, 1150, 270, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  glow(c, W / 2, 960, 260, '90,200,170', 0.10);
}
export function houseShape(c, x, y, w, h) {   // (x, y) = bottom centre
  c.beginPath(); c.rect(x - w / 2, y - h, w, h); c.fill();
  c.beginPath(); c.moveTo(x - w / 2 - 24, y - h + 4); c.lineTo(x, y - h - w * 0.36); c.lineTo(x + w / 2 + 24, y - h + 4); c.closePath(); c.fill();
  c.beginPath(); c.rect(x + w * 0.2, y - h - w * 0.36, w * 0.09, w * 0.3); c.fill();
}
export function litWindow(c, x, y, w, h, a = 1, rgb = '236,180,96') {
  c.fillStyle = `rgba(${rgb},${a})`; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(6,8,11,0.9)'; c.fillRect(x + w / 2 - 2, y, 4, h); c.fillRect(x, y + h / 2 - 2, w, 4);
}
export function badge(c, text, age, y = 150) {
  const k = easeOut(clamp(age / 0.4)) * (1 - clamp((age - 2.4) / 0.4)); if (k <= 0) return;
  c.save(); c.globalAlpha = k; c.font = '700 30px Osw, sans-serif'; const w = c.measureText(text).width + 44;
  c.fillStyle = P.red; c.beginPath(); c.roundRect(W / 2 - w / 2, y - 26, w, 52, 6); c.fill();
  c.fillStyle = P.cream; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, y + 2); c.restore();
}
export function bigText(c, text, y, size, color, a = 1) {
  if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a); c.font = `700 ${size}px Osw, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,0.8)'; c.shadowBlur = 18; c.shadowOffsetY = 4; c.fillStyle = color;
  text.split('\n').forEach((l, i, arr) => c.fillText(l, W / 2, y + (i - (arr.length - 1) / 2) * size * 1.12)); c.restore();
}

// ---------- captions: short phrases, keyword tinted, punch lines in red ----------
const CAP = { y: 880, size: 66, maxW: 600 };
let CHUNKS = [];
function buildChunks(tl) {
  CHUNKS = [];
  for (const L of tl.lines) {
    const toks = L.text.split(/\s+/).filter(x => /[\w']/.test(x));
    const ws = L.words; let cur = [];
    const flush = () => { if (cur.length) { CHUNKS.push({ t: cur[0].t, shot: L.shot, words: cur }); cur = []; } };
    ws.forEach((w, i) => {
      const tok = (toks.length === ws.length ? toks[i] : w.w).toUpperCase();
      const disp = tok.replace(/[,;:]+$/, '');
      cur.push({ text: disp, hl: w.hl, t: w.t });
      const len = cur.reduce((a, b) => a + b.text.length + 1, 0);
      if (/[.?!,;:]$/.test(tok) || cur.length >= 3 || (cur.length >= 2 && len >= 15)) flush();
    });
    flush();
    if (CHUNKS.length) CHUNKS[CHUNKS.length - 1].last = ws.length ? ws[ws.length - 1].t : L.start;
  }
}
function drawCaption(t, red) {
  let ch = null, next = null;
  for (let i = 0; i < CHUNKS.length; i++) if (CHUNKS[i].t <= t) { ch = CHUNKS[i]; next = CHUNKS[i + 1]; }
  if (!ch) return;
  const lastT = ch.words[ch.words.length - 1].t;
  if (t - lastT > 1.1 && (!next || next.t - t > 0.05)) return;
  const age = t - ch.t, k = easeOut(clamp(age / 0.12));
  ctx.save(); ctx.translate(W / 2, CAP.y); ctx.scale(0.92 + 0.08 * k, 0.92 + 0.08 * k); ctx.globalAlpha = k;
  let size = CAP.size; ctx.font = `700 ${size}px Osw, sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  // wrap into up to two lines
  const sp = size * 0.26, wd = w => ctx.measureText(w.text).width;
  let lines = [ch.words];
  const total = ch.words.reduce((a, w) => a + wd(w) + sp, -sp);
  if (total > CAP.maxW && ch.words.length > 1) { const m = Math.ceil(ch.words.length / 2); lines = [ch.words.slice(0, m), ch.words.slice(m)]; }
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
  lines.forEach((ln, li) => {
    const lw = ln.reduce((a, w) => a + wd(w) + sp, -sp); let x = -lw / 2; const y = (li - (lines.length - 1) / 2) * size * 1.14;
    for (const w of ln) { ctx.fillStyle = red ? P.red : (w.hl ? P.tan : P.cream); ctx.fillText(w.text, x, y); x += wd(w) + sp; }
  });
  ctx.restore();
}

// ---------- frame API ----------
let SHOTS = {}, RED = new Set(), TL = null;
export function setShots(s, red) { SHOTS = s; RED = red || new Set(); }
window.setTimeline = (tl) => { TL = tl; buildChunks(tl); return true; };
window.ready = async () => { await document.fonts.load('700 66px Osw'); return true; };
window.frame = (t, quality = 0.92) => {
  const lines = TL.lines;
  let li = lines.findIndex(l => t >= l.start && t < l.end);
  if (li < 0) li = t < lines[0].start ? 0 : lines.length - 1;
  const L = lines[li], lt = t - L.start, d = L.end - L.start;
  const fn = SHOTS[L.shot]; if (!fn) throw new Error('missing shot ' + L.shot);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  // gentle push-in on every shot
  ctx.save(); const z = 1.02 + 0.035 * (lt / Math.max(d, 0.1)); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const res = fn(ctx, lt, d, t) || {};
  ctx.restore(); ctx.globalAlpha = 1;
  vignette(ctx, res.vig ?? 0.72);
  // film grain
  const f = Math.floor(t * 24); for (let i = 0; i < 180; i++) { ctx.fillStyle = hash(i + f) > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.07)'; ctx.fillRect(hash(i * 3.1 + f) * W, hash(i * 7.7 + f * 1.3) * H, 3, 3); }
  if (res.fade) fade(ctx, res.fade);
  if (res.after) res.after(ctx);
  if (!window.NO_CAPTIONS) drawCaption(t, RED.has(L.shot));
  return out.toDataURL('image/jpeg', quality);
};
