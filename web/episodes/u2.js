// Bloody Mary
import * as F from '../flat.js';
const { W, H, P, clamp, lerp, ease, easeOut, hash } = F;
export const RED = new Set(['mary1', 'mary2', 'third']);

const MX = 150, MY = 170, MW = 420, MH = 520;            // the mirror
function room(c, lit = 0) {
  F.bg(c, '#090c11', '#151c23');
  // tiles
  c.strokeStyle = 'rgba(150,170,185,0.05)'; c.lineWidth = 2;
  for (let x = 0; x <= W; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 900); c.stroke(); }
  for (let y = 0; y <= 900; y += 90) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  if (lit) F.glow(c, W / 2, 760, 620, P.warm, 0.30 * lit);
}
function sink(c, lit) {
  F.sil(c, cc => { cc.beginPath(); cc.roundRect(110, 800, 500, 70, 20); cc.fill(); cc.beginPath(); cc.rect(300, 860, 120, 460); cc.fill(); }, { ink: '#0b1016', ly: -3, lx: 0, rimA: 0.25 + lit * 0.6 });
  F.sil(c, cc => { cc.beginPath(); cc.rect(352, 740, 16, 62); cc.fill(); cc.beginPath(); cc.roundRect(352, 730, 70, 16, 8); cc.fill(); }, { ink: '#0b1016', rimA: 0.3 + lit * 0.6 });
}
function candle(c, t, on = 1) {
  F.rect(c, 196, 720, 26, 82, '#d9cfb8', 4);
  if (on > 0) { const f = 1 + Math.sin(t * 17) * 0.08 + Math.sin(t * 7.3) * 0.06; F.glow(c, 209, 696, 150 * f, P.warm, 0.55 * on); F.ell(c, 209, 700, 8, 19 * f, `rgba(255,208,120,${on})`); F.ell(c, 209, 706, 4, 9, `rgba(255,246,220,${on})`); }
}
// the mirror: `inside(c)` draws the reflection, clipped
function mirror(c, lit, inside) {
  c.save(); c.beginPath(); c.roundRect(MX, MY, MW, MH, [210, 210, 18, 18]); c.clip();
  F.rect(c, MX, MY, MW, MH, '#0d141a');
  F.glow(c, MX + 80, MY + MH - 40, 380, P.warm, 0.22 * lit);
  inside(c);
  c.fillStyle = 'rgba(190,210,225,0.04)'; c.beginPath(); c.moveTo(MX + 60, MY); c.lineTo(MX + 150, MY); c.lineTo(MX + 30, MY + MH); c.lineTo(MX - 60, MY + MH); c.fill();
  c.restore();
  c.strokeStyle = '#05070a'; c.lineWidth = 16; c.beginPath(); c.roundRect(MX, MY, MW, MH, [210, 210, 18, 18]); c.stroke();
  c.strokeStyle = `rgba(240,200,140,${0.15 + lit * 0.4})`; c.lineWidth = 2; c.beginPath(); c.roundRect(MX - 8, MY - 8, MW + 16, MH + 16, [216, 216, 22, 22]); c.stroke();
}
// reflection: a bust facing us
const refl = ({ s = 1.05, y = 0, x = 0, eyes = 0, dark = 0, grin = 0 } = {}) => (c) => {
  F.bust(c, MX + MW / 2 + x, MY + 250 + y, s, { hair: 'long' }, { rimA: 0.75, lx: 2.5, ly: -1 });
  if (eyes > 0) F.eyes(c, MX + MW / 2 + x, MY + 245 + y, 24 * s, (5.5 + grin * 3) * s, '#ffffff', eyes);
  if (grin > 0) for (const sx of [-1, 1]) {       // hands flat against the inside of the glass
    const hx = MX + MW / 2 + sx * 135, hy = MY + MH - 120 + (1 - grin) * 160;
    c.save(); c.translate(hx, hy); c.rotate(sx * 0.18); c.fillStyle = `rgba(206,216,220,${0.9 * grin})`;
    c.beginPath(); c.ellipse(0, 0, 34, 40, 0, 0, 7); c.fill();
    for (let f = 0; f < 4; f++) { c.beginPath(); c.roundRect(-34 + f * 18, -96 + Math.abs(f - 1.5) * 10, 14, 70, 7); c.fill(); }
    c.beginPath(); c.roundRect(sx * -52 - 7, -30, 14, 46, 7); c.fill();
    c.restore();
  }
  if (dark > 0) F.fade(c, dark, '4,6,10');
};
// you, from behind, in the foreground
function you(c, lit, x = W / 2, y = 1000, s = 1.5) { F.bust(c, x, y, s, { hair: 'long' }, { lx: -3, ly: -2, rimA: 0.2 + lit * 0.6 }); }

export const SHOTS = {
  dare(c, lt, d, t) {
    // a dark landing, a door ajar with light and friends' shadows
    F.bg(c, '#0a0d12', '#161d24');
    F.rect(c, 230, 160, 300, 700, '#1a232b'); F.rect(c, 252, 182, 256, 678, '#0c1117');
    c.fillStyle = 'rgba(236,180,96,0.9)'; c.beginPath(); c.moveTo(252, 182); c.lineTo(330, 196); c.lineTo(330, 860); c.lineTo(252, 860); c.closePath(); c.fill();
    F.glow(c, 290, 560, 460, P.warm, 0.3);
    c.fillStyle = 'rgba(236,180,96,0.22)'; c.beginPath(); c.moveTo(252, 860); c.lineTo(330, 860); c.lineTo(520, 1280); c.lineTo(60, 1280); c.closePath(); c.fill();
    for (let i = 0; i < 3; i++) { const x = 262 + i * 22, hh = 70 + Math.sin(t * 2 + i * 2) * 8; F.ell(c, x, 600 - i * 30 + Math.sin(t * 3 + i) * 5, 14, 17, '#120b06'); F.rect(c, x - 16, 612 - i * 30, 32, hh, '#120b06', 8); }
    F.person(c, 500, 930, 1.35, { hair: 'long', armL: 0.1, armR: -0.1, tilt: -0.08 }, { lx: -3, ly: -2 });
    F.badge(c, 'URBAN LEGEND', lt, 110);
  },
  bathroom(c, lt, d, t) {
    const off = lt > d * 0.55;
    room(c, 0);
    if (!off) { F.fade(c, 0.0); F.glow(c, W / 2, 200, 760, '220,225,215', 0.35); }
    mirror(c, off ? 0 : 0.6, refl({ dark: off ? 0.75 : 0.1 }));
    sink(c, off ? 0 : 0.6);
    F.rect(c, 196, 720, 26, 82, off ? '#4a473f' : '#d9cfb8', 4);
    you(c, off ? 0 : 0.7);
    if (off) F.fade(c, 0.35);
  },
  candle(c, lt, d, t) {
    const on = ease(clamp((lt - 0.25) / 0.5));
    room(c, on); mirror(c, on, refl({ dark: 0.5 * (1 - on) })); sink(c, on); candle(c, t, on); you(c, on);
    F.fade(c, 0.3 * (1 - on));
  },
  three(c, lt, d, t) {
    room(c, 1); mirror(c, 1, refl({ s: 1.05 + lt * 0.02 })); sink(c, 1); candle(c, t, 1); you(c, 1);
  },
  mary1(c, lt, d, t) {
    room(c, 1); mirror(c, 1, refl({ s: 1.1 })); sink(c, 1); candle(c, t, 1); you(c, 1);
    F.bigText(c, 'I', 110, 90, P.red, clamp(lt / 0.3) * 0.9);
  },
  mary2(c, lt, d, t) {
    const fl = lt > d * 0.6 ? (Math.sin(lt * 50) > 0 ? 0.55 : 1) : 1;
    room(c, fl); mirror(c, fl, refl({ s: 1.13 })); sink(c, fl); candle(c, t, fl); you(c, fl);
    F.bigText(c, 'II', 110, 90, P.red, 0.9);
  },
  stop(c, lt, d, t) {
    room(c, 0.8); mirror(c, 0.8, refl({ s: 1.15, eyes: 0 })); sink(c, 0.8); candle(c, t, 0.8); you(c, 0.8);
    F.bigText(c, 'II', 110, 90, P.red, 0.9);
  },
  leave(c, lt, d, t) {
    const p = ease(clamp(lt / d));
    room(c, 0.8); mirror(c, 0.8, refl({ s: 1.15 })); sink(c, 0.8); candle(c, t, 0.8);
    you(c, 0.8, lerp(W / 2, 760, p), 1000, 1.5);            // you walk out of frame
  },
  doesnt(c, lt, d, t) {
    room(c, 0.7); mirror(c, 0.7, refl({ s: 1.15, eyes: clamp((lt - d * 0.35) / 0.3) })); sink(c, 0.7); candle(c, t, 0.7);
  },
  closer(c, lt, d, t) {
    const p = ease(clamp(lt / d));
    room(c, 0.6); mirror(c, 0.6, refl({ s: lerp(1.15, 1.9, p), y: lerp(0, 60, p), eyes: 1 })); sink(c, 0.6); candle(c, t, 0.6);
  },
  third(c, lt, d, t) {
    const p = ease(clamp(lt / (d * 0.6)));
    const out = lt > d * 0.72;
    room(c, out ? 0 : 0.5); mirror(c, out ? 0 : 0.5, refl({ s: lerp(1.9, 2.3, p), y: lerp(60, 90, p), eyes: 1, grin: p })); sink(c, out ? 0 : 0.5); candle(c, t, out ? 0 : 0.5);
    F.bigText(c, 'III', 110, 90, P.red, clamp((lt - d * 0.45) / 0.2));
    return { fade: out ? 0.85 : 0, after: out ? (cc) => F.eyes(cc, MX + MW / 2, MY + 335, 55, 12, '#ffffff', 1) : null };
  },
};
