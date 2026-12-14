// Art-style preview: layered paper cut-out version of the zombie street.
import * as F from '../flat.js';
const { W, H, P, clamp, lerp, ease, hash } = F;
export const RED = new Set();
window.NO_CAPTIONS = true;

const shadow = (c, on = true, blur = 22, oy = 10) => { c.shadowColor = on ? 'rgba(0,0,0,0.55)' : 'transparent'; c.shadowBlur = on ? blur : 0; c.shadowOffsetY = on ? oy : 0; c.shadowOffsetX = 0; };
// a sheet of cut paper: filled shape with a drop shadow and a thin lighter torn edge
function sheet(c, color, edge, draw, blur = 22) {
  shadow(c, true, blur); c.fillStyle = edge; draw(c); shadow(c, false);
  c.save(); c.translate(0, 3); c.fillStyle = color; draw(c); c.restore();
}
function block(c, x, w, top, color, edge, seed, lit = []) {
  sheet(c, color, edge, cc => { cc.beginPath(); cc.moveTo(x, H); cc.lineTo(x, top + hash(seed) * 10); cc.lineTo(x + w * 0.35, top); cc.lineTo(x + w * 0.38, top - 26); cc.lineTo(x + w * 0.52, top - 26); cc.lineTo(x + w * 0.55, top + 6); cc.lineTo(x + w, top + hash(seed + 1) * 14); cc.lineTo(x + w, H); cc.closePath(); cc.fill(); });
  for (let r = 0; r < 7; r++) for (let k = 0; k < Math.floor(w / 46); k++) { const wx = x + 16 + k * 46, wy = top + 34 + r * 62; if (wy > 760) continue; const on = lit.includes(r * 10 + k); F.rect(c, wx, wy, 24, 36, on ? '#e9b45a' : 'rgba(6,14,18,0.55)'); if (on) F.glow(c, wx + 12, wy + 18, 46, '233,180,90', 0.35); }
}
function zombie(c, x, y, s, i, color, edge) {
  const tilt = (hash(i) - 0.5) * 0.7, lean = (hash(i + 3) - 0.5) * 0.5;
  let r;
  sheet(c, color, edge, cc => { r = F.personShape(cc, x, y, s, { tilt, lean, armL: 0.5 + hash(i + 5) * 1.0, armR: -0.2 - hash(i + 7) * 1.1, step: 0.12, hair: i % 3 ? 'short' : 'none' }); }, 14);
  // punched-out eyes and a torn mouth
  for (const sx of [-1, 1]) F.ell(c, r.headX + sx * r.hr * 0.38, r.headY - r.hr * 0.05, r.hr * 0.2, r.hr * 0.24, '#f4efcf');
  F.poly(c, [[r.headX - r.hr * 0.42, r.headY + r.hr * 0.42], [r.headX - r.hr * 0.1, r.headY + r.hr * 0.56], [r.headX + r.hr * 0.12, r.headY + r.hr * 0.4], [r.headX + r.hr * 0.42, r.headY + r.hr * 0.54], [r.headX + r.hr * 0.2, r.headY + r.hr * 0.82], [r.headX - r.hr * 0.28, r.headY + r.hr * 0.78]], '#101a1c');
  if (i % 2) F.ell(c, r.shX + (hash(i + 9) - 0.5) * 30 * s, r.shY + 50 * s, 13 * s, 17 * s, '#a3262b');
}
const choice = (c, A, B, head) => {
  c.textBaseline = 'middle'; c.font = '700 34px Osw, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#f3ead8'; c.fillText(head, 64, 180);
  [[A, 'A', 880, -0.012], [B, 'B', 972, 0.01]].forEach(([txt, L, y, rot]) => {
    c.save(); c.translate(316, y); c.rotate(rot);
    shadow(c, true, 14, 6); c.fillStyle = '#efe6cf'; c.beginPath(); c.rect(-260, -38, 520, 76); c.fill(); shadow(c, false);
    c.fillStyle = '#a3262b'; c.fillRect(-252, -30, 60, 60);
    c.fillStyle = '#efe6cf'; c.font = '700 40px Osw, sans-serif'; c.textAlign = 'center'; c.fillText(L, -222, 3);
    c.fillStyle = '#14242a'; c.textAlign = 'left'; c.font = '700 36px Osw, sans-serif'; c.fillText(txt, -174, 3);
    c.restore();
  });
  c.font = '700 28px Osw, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#f3ead8'; c.fillText('COMMENT  A  OR  B  ↓', 64, 1046);
};

export const SHOTS = {
  street(c, lt, d, t) {
    // night sky paper + moon
    F.bg(c, '#0f252d', '#1d4048');
    shadow(c, true, 40, 0); F.ell(c, 470, 300, 150, 150, '#efe3b4'); shadow(c, false);
    F.ell(c, 430, 260, 26, 20, 'rgba(180,170,120,0.35)'); F.ell(c, 520, 340, 34, 26, 'rgba(180,170,120,0.3)');
    F.haze(c, t, { n: 5, rgb: '230,240,235', a: 0.05, y0: 200, y1: 520 });
    // far, mid and near buildings
    block(c, 200, 150, 420, '#2c5058', '#3f6a72', 1); block(c, 330, 120, 470, '#2c5058', '#3f6a72', 2, [12]); block(c, 440, 130, 400, '#2c5058', '#3f6a72', 3);
    block(c, -30, 190, 330, '#1e3a42', '#31565e', 4, [21, 40]); block(c, 560, 200, 300, '#1e3a42', '#31565e', 5, [32]);
    // road
    sheet(c, '#1a2c33', '#2c4850', cc => { cc.beginPath(); cc.moveTo(250, 640); cc.lineTo(470, 640); cc.lineTo(900, H); cc.lineTo(-180, H); cc.closePath(); cc.fill(); }, 10);
    for (let i = 0; i < 5; i++) { const y = 660 + i * i * 22, w = 6 + i * 5; F.poly(c, [[360 - w / 2, y], [360 + w / 2, y], [360 + w * 0.8, y + 24 + i * 12], [360 - w * 0.8, y + 24 + i * 12]], 'rgba(239,230,207,0.5)'); }
    block(c, -90, 170, 200, '#12252b', '#24424a', 6, [50]); block(c, 640, 170, 230, '#12252b', '#24424a', 7);
    // the horde: back row dark, front row sickly green
    for (let i = 0; i < 7; i++) zombie(c, 150 + i * 72 + hash(i) * 20, 700 + hash(i + 2) * 14 + Math.sin(t * 2 + i) * 3, 0.62, i + 20, '#3f6258', '#5a8576');
    for (let i = 0; i < 5; i++) zombie(c, 130 + i * 112 + hash(i + 4) * 26, 800 + hash(i + 6) * 18 + Math.sin(t * 2.4 + i * 2) * 4, 0.92, i, '#86a88f', '#b3cdb6');
    // abandoned car
    sheet(c, '#9a2f2a', '#c2524a', cc => F.carShape(cc, 560, 835, 1.15, -1), 16);
    F.poly(c, [[496, 757], [560, 713], [636, 713], [660, 757]], 'rgba(15,26,30,0.8)');
    // Brian, close to us, back turned, bat on his shoulder
    sheet(c, '#0b1519', '#e2a04a', cc => {
      const r = F.personShape(cc, 150, 1420, 2.5, { armL: 0.2, armR: -2.5, hair: 'short' });
      cc.beginPath(); cc.roundRect(92, 760, 124, 170, 26); cc.fill();                                    // backpack
      cc.save(); cc.translate(254, 610); cc.rotate(0.55); cc.beginPath(); cc.roundRect(-14, -210, 28, 250, 14); cc.fill(); cc.restore();   // bat
    }, 26);
    choice(c, 'RUN FOR THE CAR', 'HIDE IN THE SHOP', 'EPISODE 1  ·  DAY 12');
    // paper grain
    for (let i = 0; i < 900; i++) { c.fillStyle = hash(i) > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)'; c.fillRect(hash(i * 1.7) * W, hash(i * 2.9) * H, 1 + hash(i + 5) * 3, 1 + hash(i + 7) * 2); }
    return { vig: 0.55 };
  },
};
