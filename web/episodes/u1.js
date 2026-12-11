// The vanishing hitchhiker
import * as F from '../flat.js';
const { W, H, P, clamp, lerp, ease, easeOut, hash } = F;
export const RED = new Set(['empty', 'died']);

const PALE = '#c4ced1';
const BASE = 610;
function woods(c, t, scroll = 0) { F.forest(c, t, { scroll, base: BASE }); }
function car(c, x, y, s, { dir = 1, lights = true, inside = 0 } = {}) {
  if (lights) { F.beam(c, x + dir * 165 * s, y - 46 * s, 560, 150, dir); F.glow(c, x - dir * 168 * s, y - 44 * s, 60, '200,40,30', 0.55); }
  F.sil(c, cc => F.carShape(cc, x, y, s, dir), { lx: dir * 2.5, ly: -2.5 });
  c.fillStyle = `rgba(236,180,96,${0.10 + inside * 0.55})`;
  c.beginPath(); c.moveTo(x - dir * 66 * s, y - 106 * s); c.lineTo(x + dir * 24 * s, y - 108 * s); c.lineTo(x + dir * 66 * s, y - 72 * s); c.lineTo(x - dir * 104 * s, y - 72 * s); c.closePath(); c.fill();
  if (lights) F.ell(c, x + dir * 166 * s, y - 46 * s, 9 * s, 7 * s, 'rgba(255,240,200,0.95)');
}
// the girl: dark hair and limbs, pale dress
function girl(c, x, y, s, { tilt = 0, eyes = 0, a = 1 } = {}) {
  c.save(); c.globalAlpha *= a;
  const r = F.person(c, x, y, s, { dress: true, hair: 'long', tilt, armL: 0.03, armR: -0.03 }, { rim: null });
  const hipY = y - 132 * s, shY = hipY - 108 * s;
  F.poly(c, [[x - 30 * s, shY + 8 * s], [x + 30 * s, shY + 8 * s], [x + 52 * s, hipY + 132 * s * 0.58], [x - 52 * s, hipY + 132 * s * 0.58]], PALE);
  F.poly(c, [[x - 30 * s, shY + 8 * s], [x - 8 * s, shY + 8 * s], [x - 20 * s, hipY + 132 * s * 0.58], [x - 52 * s, hipY + 132 * s * 0.58]], 'rgba(60,75,85,0.45)');
  if (eyes > 0) F.eyes(c, r.headX, r.headY + 2 * s, 9 * s, 3.2 * s, '#ffffff', eyes);
  c.restore();
  return r;
}
// looking up at the rear-view mirror from the driver's seat
function mirror(c, t, lt, d, inMirror) {
  F.bg(c, '#0a0f14', '#1b242c');
  // windscreen with rain and far tree line
  F.haze(c, t, { seed: 4, y0: 150, y1: 700, a: 0.07 });
  for (let i = 0; i < 7; i++) F.trunk(c, i * 120 - 20 + hash(i) * 40, 16 + hash(i + 3) * 18, '#1a232b');
  F.haze(c, t, { seed: 9, n: 4, y0: 500, y1: 760, a: 0.08 });
  F.rain(c, t, { a: 0.22 });
  // mirror
  const mx = 60, my = 220, mw = 600, mh = 280;
  c.save(); c.beginPath(); c.roundRect(mx, my, mw, mh, 46); c.clip();
  F.rect(c, mx, my, mw, mh, '#11181e');
  F.rect(c, mx + 60, my + 20, mw - 120, 90, '#1f2a33', 16);                      // rear window
  F.sil(c, cc => { cc.beginPath(); cc.roundRect(mx + 30, my + 130, 250, 200, 36); cc.fill(); cc.beginPath(); cc.roundRect(mx + 320, my + 130, 250, 200, 36); cc.fill(); }, { ink: '#0a0e12', rimA: 0.5 });
  inMirror(c, mx, my, mw, mh);
  c.restore();
  c.strokeStyle = P.ink; c.lineWidth = 14; c.beginPath(); c.roundRect(mx, my, mw, mh, 46); c.stroke();
  c.strokeStyle = 'rgba(240,200,140,0.5)'; c.lineWidth = 2; c.beginPath(); c.roundRect(mx - 6, my - 6, mw + 12, mh + 12, 50); c.stroke();
  F.rect(c, W / 2 - 12, -60, 24, my + 62, P.ink);
  // dashboard, wheel, your hands
  F.sil(c, cc => { cc.beginPath(); cc.moveTo(-60, 800); cc.quadraticCurveTo(W / 2, 730, W + 60, 800); cc.lineTo(W + 60, H + 60); cc.lineTo(-60, H + 60); cc.closePath(); cc.fill(); }, { ly: -3, lx: 0, rimA: 0.6 });
  c.strokeStyle = P.ink3; c.lineWidth = 38; c.beginPath(); c.arc(W / 2, 1150, 250, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.strokeStyle = 'rgba(240,200,140,0.35)'; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, 1150, 270, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  F.glow(c, W / 2, 960, 260, '90,200,170', 0.10);
}
const backGirl = (lift = 0, a = 1) => (c, mx, my) => {
  c.save(); c.globalAlpha = a;
  F.bust(c, mx + 445, my + 150 + (1 - lift) * 10, 0.8, { hair: 'long' }, { rimA: 0.5, lx: -2, ly: -1 });
  F.poly(c, [[mx + 418, my + 206], [mx + 472, my + 206], [mx + 496, my + 300], [mx + 394, my + 300]], PALE);
  c.restore();
};

export const SHOTS = {
  road(c, lt, d, t) {
    woods(c, t, lt * 260);
    car(c, lerp(210, 290, lt / d), BASE + 168 + Math.sin(lt * 9) * 1.5, 1.0);
    F.forestFront(c, { scroll: lt * 260 });
    F.rain(c, t);
    F.badge(c, 'URBAN LEGEND', lt, 170);
  },
  girl(c, lt, d, t) {
    woods(c, t, 300 + lt * 60 * (1 - ease(lt / d)));
    F.beam(c, -40, BASE + 30, 760, 300, 1, '255,236,190', 0.26);
    girl(c, 440, BASE + 70, 1.55, { tilt: 0.12 });
    F.rain(c, t);
  },
  gets_in(c, lt, d, t) {
    woods(c, t, 360);
    const p = ease(clamp((lt - d * 0.25) / (d * 0.4)));
    girl(c, lerp(590, 330, p), lerp(BASE + 60, BASE + 120, p), lerp(1.3, 1.45, p), { tilt: 0.1, a: 1 - clamp((p - 0.8) / 0.2) });
    car(c, 300, BASE + 176, 1.45, { inside: 0.3 + p * 0.5 });
    F.rain(c, t);
  },
  address(c, lt, d, t) {
    mirror(c, t, lt, d, backGirl(ease(lt / d)));
  },
  arrive(c, lt, d, t) {
    F.bg(c); F.haze(c, t, { seed: 6 });
    for (let i = 0; i < 6; i++) F.trunk(c, i * 150 - 30 + hash(i) * 50, 16 + hash(i + 2) * 20, '#1c252e');
    F.haze(c, t, { seed: 2, n: 5, y0: 300, y1: 640, a: 0.08 });
    F.ground(c, 660, '#10171d', 18, 3);
    F.sil(c, cc => F.houseShape(cc, 380, 680, 400, 300), { lx: -2.5, ly: -2.5 });
    F.glow(c, 300, 540, 190, P.warm, 0.4);
    F.litWindow(c, 262, 490, 76, 98, 0.92);
    F.rect(c, 430, 540, 70, 140, '#0c1218');
    F.ground(c, 780, P.ink, 8, 6);
    car(c, 240, 858, 1.2, { lights: false, inside: 0.25 });
    F.rain(c, t);
  },
  empty(c, lt, d, t) {
    mirror(c, t, lt, d, (cc, mx, my) => {
      for (let i = 0; i < 9; i++) F.ell(cc, mx + 370 + hash(i) * 150, my + 190 + hash(i + 3) * 70, 5 + hash(i + 5) * 9, 2.5 + hash(i + 6) * 3, 'rgba(200,225,240,0.55)');
    });
  },
  door(c, lt, d, t) {
    F.bg(c, '#0a0e13', '#19222a'); F.rain(c, t, { a: 0.2 });
    F.rect(c, -60, -60, W + 120, H + 120, 'rgba(8,11,15,0.82)');
    const a = ease(clamp((lt - d * 0.45) / 0.5));
    F.glow(c, W / 2, 520, 560, P.warm, 0.42 * a);
    F.rect(c, 200, 180, 320, 660, P.ink3);                                      // frame
    F.rect(c, 222, 202, 276, 638, a > 0.02 ? `rgba(226,160,82,${0.92 * a})` : '#0d1319');
    if (a > 0.02) { c.save(); c.globalAlpha = a; F.person(c, 360, 842, 1.28, { hair: 'bun', lean: 0.16, armL: 0.5, armR: -0.1, dress: true }, { rim: null, ink: '#120b06' }); c.restore(); }
    else { F.rect(c, 222, 202, 276, 638, '#141c24'); F.ell(c, 470, 540, 10, 10, P.rim); }
    F.rect(c, 150, 840, 420, 26, P.ink2);
    F.bust(c, 250, 1030, 1.3, {}, { lx: 2.5, ly: -3, rimA: 0.75 * a + 0.1 });
  },
  daughter(c, lt, d, t) {
    F.bg(c, '#1a1410', '#2a1f16');
    F.glow(c, W / 2, 520, 620, P.warm, 0.3);
    for (let i = 0; i < 9; i++) F.rect(c, i * 90 - 20, -60, 3, H + 120, 'rgba(0,0,0,0.12)');
    // the photograph
    F.rect(c, 196, 216, 328, 428, '#3a2a1a', 10); F.rect(c, 214, 234, 292, 392, '#c9b48e', 4);
    c.save(); c.beginPath(); c.rect(224, 244, 272, 372); c.clip();
    F.rect(c, 224, 244, 272, 372, '#57534a');
    F.glow(c, 360, 400, 220, '230,220,190', 0.35);
    girl(c, 360, 690, 1.15, { eyes: lt > d * 0.75 ? 0.9 : 0 });
    c.restore();
    F.rect(c, 150, 760, 420, 16, P.ink); F.rect(c, 340, 700, 14, 60, '#e9dcc0'); F.ell(c, 347, 690, 7, 14, 'rgba(255,200,110,0.95)'); F.glow(c, 347, 690, 90, P.warm, 0.6);
  },
  died(c, lt, d, t) {
    woods(c, t, 700 + lt * 14);
    F.beam(c, -60, BASE + 40, 700, 280, 1, '255,236,190', 0.16);
    // roadside cross and flowers
    F.sil(c, cc => { cc.beginPath(); cc.rect(350, 430, 26, 310); cc.fill(); cc.beginPath(); cc.rect(280, 510, 166, 26); cc.fill(); }, { ink: '#1a2129' });
    for (let i = 0; i < 7; i++) F.ell(c, 310 + hash(i) * 110, 716 + hash(i + 3) * 30, 12, 12, ['#b53a32', '#d9dfe0', '#e6b98a'][i % 3]);
    c.strokeStyle = PALE; c.lineWidth = 4; c.beginPath(); c.moveTo(363, 536); c.quadraticCurveTo(410, 590 + Math.sin(t * 4) * 10, 392, 660); c.stroke();
    F.rain(c, t);
  },
  every(c, lt, d, t) {
    woods(c, t, 300);
    const p = clamp(lt / d);
    F.beam(c, -260 + p * 240, BASE + 30, 780, 300, 1, '255,236,190', 0.1 + p * 0.22);
    const turn = ease(clamp((lt - d * 0.5) / 0.6));
    girl(c, 440, BASE + 70, 1.55, { tilt: 0.12 * (1 - turn), eyes: turn });
    F.rain(c, t);
    return { fade: clamp((lt - (d - 1.0)) / 0.8) };
  },
};
