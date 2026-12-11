// The babysitter and the man upstairs
import * as F from '../flat.js';
const { W, H, P, clamp, lerp, ease, easeOut, hash } = F;
export const RED = new Set(['checked', 'checked2', 'getout', 'upstairs']);

function phoneShape(c, x, y, s) {
  c.beginPath(); c.moveTo(x - 110 * s, y); c.lineTo(x - 80 * s, y - 90 * s); c.lineTo(x + 80 * s, y - 90 * s); c.lineTo(x + 110 * s, y); c.closePath(); c.fill();
  c.beginPath(); c.roundRect(x - 130 * s, y - 132 * s, 260 * s, 34 * s, 17 * s); c.fill();
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(x + sx * 112 * s, y - 112 * s, 34 * s, 28 * s, 0, 0, 7); c.fill(); }
}
function phone(c, x, y, s, { ring = 0, t = 0, red = 0 } = {}) {
  const sh = ring ? Math.sin(t * 70) * 4 * ring : 0;
  if (red) F.glow(c, x, y - 60 * s, 300 * s, '181,58,50', 0.45 * red);
  F.sil(c, cc => phoneShape(cc, x + sh, y, s), { lx: -2.5, ly: -3 });
  c.strokeStyle = 'rgba(240,200,140,0.6)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x + sh, y - 44 * s, 30 * s, 0, 7); c.stroke();
  for (let i = 0; i < 8; i++) F.ell(c, x + sh + Math.sin(i * 0.785) * 22 * s, y - 44 * s - Math.cos(i * 0.785) * 22 * s, 3 * s, 3 * s, 'rgba(240,200,140,0.5)');
  if (ring) { c.strokeStyle = `rgba(243,226,189,${0.75 * ring})`; c.lineWidth = 4; c.lineCap = 'round'; for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const r = (150 + k * 34 + (t * 120) % 34) * s; c.beginPath(); c.arc(x, y - 110 * s, r, sx > 0 ? -0.5 : Math.PI - 0.3, sx > 0 ? -0.2 + 0.5 : Math.PI + 0.5); c.stroke(); } }
}
function lounge(c, t, { lamp = 1 } = {}) {
  F.bg(c, '#0c0f14', '#1a2027');
  // window with rain
  F.rect(c, 400, 150, 250, 330, '#1d2730'); F.rect(c, 414, 164, 222, 302, '#27333d');
  c.save(); c.beginPath(); c.rect(414, 164, 222, 302); c.clip(); F.rain(c, t, { a: 0.25 }); c.restore();
  F.rect(c, 522, 164, 6, 302, '#1d2730'); F.rect(c, 414, 312, 222, 6, '#1d2730');
  // lamp
  F.glow(c, 150, 420, 520, P.warm, 0.34 * lamp);
  F.poly(c, [[100, 420], [200, 420], [180, 320], [120, 320]], `rgba(236,180,96,${0.85 * lamp + 0.05})`);
  F.rect(c, 146, 420, 8, 300, P.ink);
  F.ground(c, 860, P.ink, 0, 1);
}
function sofa(c, lit = 1) {
  F.sil(c, cc => { cc.beginPath(); cc.roundRect(170, 560, 420, 210, 40); cc.fill(); cc.beginPath(); cc.roundRect(130, 660, 500, 200, 36); cc.fill(); }, { ink: '#0a0e13', lx: -3, ly: -3, rimA: 0.75 * lit });
}
function sitter(c, x, y, s, { lit = 1, look = 0, hand = 0 } = {}) {
  F.bust(c, x, y, s, { hair: 'bun', turn: look }, { lx: -3, ly: -2, rimA: 0.8 * lit });
  F.sil(c, cc => { cc.beginPath(); cc.arc(x + look * 8, y - 92 * s, 30 * s, 0, 7); cc.fill(); }, { lx: -3, ly: -2, rimA: 0.8 * lit });
  if (hand) F.sil(c, cc => { cc.beginPath(); cc.roundRect(x + 52 * s, y - 40 * s, 34 * s, 120 * s, 17 * s); cc.fill(); }, { lx: 2.5, ly: -2, rimA: 0.7 });
}
function stairs(c, t, { fig = 0, eyes = 0, glowA = 0.22 } = {}) {
  F.bg(c, '#07090d', '#12181e');
  F.glow(c, 200, 1200, 700, P.warm, glowA);
  // landing + door at the top
  F.rect(c, 380, 120, 170, 300, '#0c1116'); F.rect(c, 392, 132, 146, 288, '#10171d');
  F.rect(c, 392, 132, 20 + fig * 26, 288, 'rgba(120,140,160,0.10)');
  // steps
  for (let i = 0; i < 11; i++) { const y = 1160 - i * 70, x0 = 60 + i * 22, w = 560 - i * 26; F.sil(c, cc => { cc.beginPath(); cc.rect(x0, y, w, 76); cc.fill(); }, { ink: i % 2 ? '#0b0f14' : '#0d1218', lx: 0, ly: -2.5, rimA: 0.5 * (1 - i / 13) }); }
  // banister
  F.line(c, [[640, 1150], [600, 420], [560, 380]], '#151c23', 16);
  for (let i = 0; i < 9; i++) F.line(c, [[636 - i * 4.4, 1150 - i * 80], [636 - i * 4.4, 1230 - i * 80]], '#11181e', 8);
  if (fig > 0) {
    c.save(); c.globalAlpha = fig;
    const r = F.person(c, 290, 452, 1.32, { armL: 0.05, armR: -0.5, lean: 0.05 }, { lx: 2, ly: -1, rimA: 0.35 });
    // the upstairs phone, receiver in his hand, cord hanging
    c.strokeStyle = 'rgba(240,200,140,0.55)'; c.lineWidth = 2.5; c.beginPath(); let px = 392, py = 262; c.moveTo(px, py); for (let k = 0; k < 16; k++) { px += Math.sin(k * 1.6) * 7 + Math.sin(t * 2) * 0.6; py += 9; c.lineTo(px, py); } c.stroke();
    F.sil(c, cc => { cc.beginPath(); cc.roundRect(378, 224, 26, 66, 13); cc.fill(); }, { rimA: 0.6 });
    if (eyes > 0) F.eyes(c, r.headX, r.headY, 13, 4.6, '#ffffff', eyes);
    c.restore();
  }
}

export const SHOTS = {
  house(c, lt, d, t) {
    F.forest(c, t, { base: 720, road: false, scroll: 40 });
    F.sil(c, cc => F.houseShape(cc, 360, 740, 440, 360), { lx: -2.5, ly: -2.5 });
    for (const x of [200, 440]) F.rect(c, x, 430, 80, 96, '#0c1218');                    // upstairs: dark
    F.glow(c, 240, 640, 200, P.warm, 0.4); F.litWindow(c, 200, 590, 84, 104, 0.92);
    F.rect(c, 420, 600, 78, 140, '#0c1218');
    F.ground(c, 800, P.ink, 10, 4);
    F.rain(c, t, { a: 0.25 });
    F.badge(c, 'URBAN LEGEND', lt, 150);
  },
  rings(c, lt, d, t) {
    lounge(c, t); sofa(c); sitter(c, 300, 560, 0.62, { look: 1 });
    F.rect(c, 470, 800, 200, 14, P.ink); F.rect(c, 560, 800, 16, 200, P.ink);
    phone(c, 570, 800, 0.62, { ring: lt < d * 0.55 ? 1 : 0, t });
  },
  checked(c, lt, d, t) {
    F.bg(c, '#0b0d11', '#181315');
    phone(c, W / 2, 660, 1.75, { red: 0.5 + Math.sin(t * 5) * 0.15 });
    c.strokeStyle = 'rgba(181,58,50,0.85)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 26; i++) { const x = 100 + i * 20.8, a = Math.abs(Math.sin(i * 1.7 + t * 9)) * (26 + hash(i) * 40) * clamp(lt / 0.3); c.moveTo(x, 250 - a); c.lineTo(x, 250 + a); }
    c.stroke();
  },
  again(c, lt, d, t) {
    const ring = lt > d * 0.45 ? 1 : 0;
    lounge(c, t); sofa(c); sitter(c, 300, 560, 0.62, { look: 1 });
    F.rect(c, 470, 800, 200, 14, P.ink); F.rect(c, 560, 800, 16, 200, P.ink);
    phone(c, 570, 800, 0.62, { ring, t, red: ring * 0.5 });
  },
  checked2(c, lt, d, t) {
    stairs(c, t);
    return { vig: 0.85 };
  },
  police(c, lt, d, t) {
    lounge(c, t);
    sitter(c, 330, 620, 1.25, { look: 1, hand: 1 });
    const dots = '.'.repeat(1 + Math.floor(lt * 3) % 3);
    F.bigText(c, 'TRACING' + dots, 120, 46, P.cream, clamp((lt - d * 0.5) / 0.3) * 0.9);
  },
  laugh(c, lt, d, t) {
    F.bg(c, '#0b0d11', '#181315');
    phone(c, W / 2, 660, 1.75, { red: 0.6 + Math.sin(t * 14) * 0.25, ring: lt < 0.5 ? 1 : 0, t });
    c.strokeStyle = 'rgba(181,58,50,0.9)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
    const on = clamp((lt - d * 0.45) / 0.2);
    for (let i = 0; i < 26; i++) { const x = 100 + i * 20.8, a = (6 + Math.abs(Math.sin(i * 0.9 + t * 22)) * 90 * on); c.moveTo(x, 250 - a); c.lineTo(x, 250 + a); }
    c.stroke();
  },
  ring3(c, lt, d, t) {
    lounge(c, t, { lamp: 0.8 }); sofa(c, 0.8);
    F.person(c, 300, 870, 1.5, { hair: 'bun', armL: 0.1, armR: -0.6, lean: 0.1 }, { lx: -3, ly: -2 });
    F.rect(c, 470, 800, 200, 14, P.ink); F.rect(c, 560, 800, 16, 200, P.ink);
    phone(c, 570, 800, 0.62, { ring: 1, t });
  },
  getout(c, lt, d, t) {
    F.bg(c, '#120a0b', '#221012');
    phone(c, W / 2, 660, 1.75, { red: 0.9 });
    F.bigText(c, 'GET OUT', 250, 130, P.red, clamp(lt / 0.15));
    return { vig: 0.8 };
  },
  upstairs(c, lt, d, t) {
    const a = ease(clamp((lt - d * 0.25) / 0.6));
    stairs(c, t, { fig: a, eyes: clamp((lt - d * 0.6) / 0.3), glowA: 0.16 });
    return { vig: 0.85, fade: clamp((lt - (d - 0.9)) / 0.7) };
  },
};
