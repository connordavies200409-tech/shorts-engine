// The black-eyed children
import * as F from '../flat.js';
const { W, H, P, clamp, lerp, ease, easeOut, hash } = F;
export const RED = new Set(['letusin']);

const FACE = '#aeb8ba';
// a hooded child. up: 0 = head down (face hidden) .. 1 = looking at you. black: eyes
function kid(c, x, y, s, { up = 0, tilt = 0, rimA = 0.9, lx = 2.5 } = {}) {
  const r = F.person(c, x, y, s, { child: true, hood: true, bend: 1 - up, tilt, armL: 0.04, armR: -0.04 }, { lx, ly: -2.5, rimA });
  if (up > 0) {
    const fy = r.headY + r.hr * 0.12;
    F.ell(c, r.headX, fy, r.hr * 0.86, r.hr * 1.0, `rgba(174,184,186,${up})`, tilt * 0.5);
    for (const sx of [-1, 1]) F.ell(c, r.headX + sx * r.hr * 0.36, fy - r.hr * 0.06, r.hr * 0.24, r.hr * 0.2, `rgba(2,3,5,${up})`);
  }
  return r;
}
function porch(c, t, { lamp = 1, flick = 0 } = {}) {
  F.bg(c, '#0a0e13', '#1c252d');
  F.haze(c, t, { seed: 5, y0: 120, y1: 520, a: 0.07 });
  const on = lamp * (flick && Math.sin(t * 43) > 0.3 ? 0.35 : 1);
  // house wall + door behind them
  F.rect(c, -60, -60, W + 120, 900, '#0d1318');
  F.rect(c, 250, 150, 300, 650, '#161e26'); F.rect(c, 270, 170, 260, 630, '#0a0f14');
  F.rect(c, 300, 210, 200, 240, 'rgba(236,180,96,0.10)', 8);
  // porch lamp and its cone
  F.glow(c, 150, 190, 520, P.warm, 0.34 * on);
  c.fillStyle = `rgba(236,180,96,${0.10 * on})`; c.beginPath(); c.moveTo(130, 200); c.lineTo(170, 200); c.lineTo(640, 900); c.lineTo(-120, 900); c.closePath(); c.fill();
  F.rect(c, 128, 150, 44, 56, `rgba(246,206,130,${0.25 + 0.7 * on})`, 8); F.rect(c, 120, 140, 60, 12, P.ink);
  // step
  F.sil(c, cc => { cc.beginPath(); cc.rect(140, 800, 520, 40); cc.fill(); cc.beginPath(); cc.rect(90, 838, 620, 60); cc.fill(); }, { ink: '#0b1016', lx: 0, ly: -3, rimA: 0.5 * on });
  F.ground(c, 896, P.ink, 4, 3);
  return on;
}
function hallway(c, t) {
  F.bg(c, '#120f0c', '#1d1711');
  F.glow(c, 620, 300, 700, P.warm, 0.22);
  for (let i = 0; i < 8; i++) F.rect(c, i * 100 - 10, -60, 3, H + 120, 'rgba(0,0,0,0.14)');
  F.ground(c, 960, '#0a0806', 0, 1);
}
// the front door from inside, with a frosted panel
function doorInside(c, t, { shapes = 1, knock = 0 } = {}) {
  const k = knock ? Math.sin(t * 60) * 3 * knock : 0;
  F.rect(c, 180 + k, 130, 360, 830, '#241a12', 6); F.rect(c, 200 + k, 150, 320, 810, '#1a130d', 4);
  c.save(); c.beginPath(); c.roundRect(240 + k, 200, 240, 330, 14); c.clip();
  F.rect(c, 240, 200, 240, 330, '#3b4a52'); F.glow(c, 300, 240, 260, P.warm, 0.4);
  if (shapes > 0) for (const sx of [-1, 1]) { c.save(); c.globalAlpha = shapes; F.sil(c, cc => { cc.beginPath(); cc.ellipse(360 + sx * 52, 400, 40, 46, 0, 0, 7); cc.fill(); cc.beginPath(); cc.roundRect(360 + sx * 52 - 46, 436, 92, 140, 30); cc.fill(); }, { rim: null, ink: 'rgba(6,8,11,0.86)' }); c.restore(); }
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 12; i++) c.fillRect(240 + i * 20, 200, 8, 330);
  c.restore();
  F.ell(c, 492 + k, 610, 13, 13, P.rim); F.rect(c, 470 + k, 660, 44, 16, '#b08a4a', 4);
}

export const SHOTS = {
  knock(c, lt, d, t) {
    hallway(c, t);
    const kn = lt > d * 0.45 && lt < d * 0.45 + 0.9 ? 1 : 0;
    doorInside(c, t, { shapes: ease(clamp((lt - d * 0.4) / 0.5)), knock: kn });
    F.badge(c, 'URBAN LEGEND', lt, 80);
  },
  two(c, lt, d, t) {
    porch(c, t);
    kid(c, 300, 806, 1.45, {}); kid(c, 450, 806, 1.3, { lx: -2.5 });
    F.rain(c, t, { a: 0.28 });
  },
  please(c, lt, d, t) {
    c.save(); c.translate(W / 2, 520); c.scale(1.5, 1.5); c.translate(-W / 2 - 15, -520);
    porch(c, t);
    kid(c, 300, 806, 1.45, { tilt: Math.sin(t * 1.3) * 0.03 }); kid(c, 450, 806, 1.3, { lx: -2.5 });
    c.restore();
    F.rain(c, t, { a: 0.28 });
  },
  cold(c, lt, d, t) {
    c.save(); c.translate(W / 2, 480); c.scale(1.9, 1.9); c.translate(-W / 2 + 50, -480);
    porch(c, t);
    kid(c, 300, 806, 1.45, { tilt: 0.05 }); kid(c, 450, 806, 1.3, { lx: -2.5 });
    c.restore();
    F.rain(c, t, { a: 0.28 });
  },
  lock(c, lt, d, t) {
    hallway(c, t); doorInside(c, t, { shapes: 1 });
    // your arm reaching for the latch, then stopping short
    const p = lt < d * 0.5 ? ease(clamp(lt / (d * 0.4))) : 1 - 0.18 * ease(clamp((lt - d * 0.5) / 0.3));
    const hx = lerp(820, 560, p), hy = lerp(900, 640, p);
    F.sil(c, cc => { cc.beginPath(); cc.moveTo(hx + 20, hy - 34); cc.lineTo(900, hy + 120); cc.lineTo(900, hy + 260); cc.lineTo(hx + 30, hy + 36); cc.closePath(); cc.fill(); cc.beginPath(); cc.ellipse(hx, hy, 46, 40, 0, 0, 7); cc.fill(); for (let f = 0; f < 4; f++) { cc.beginPath(); cc.roundRect(hx - 84, hy - 30 + f * 17, 60, 14, 7); cc.fill(); } }, { lx: -2.5, ly: -3 });
    if (lt > d * 0.55) F.bigText(c, "DON'T", 150, 80, P.red, clamp((lt - d * 0.55) / 0.2) * 0.9);
  },
  lookup(c, lt, d, t) {
    const up = ease(clamp((lt - d * 0.15) / (d * 0.6)));
    c.save(); c.translate(W / 2, 520); c.scale(1.5, 1.5); c.translate(-W / 2 - 15, -520);
    porch(c, t);
    kid(c, 300, 806, 1.45, { up }); kid(c, 450, 806, 1.3, { up: up * 0.95, lx: -2.5 });
    c.restore();
    F.rain(c, t, { a: 0.28 });
  },
  eyes(c, lt, d, t) {
    // one face, very close
    F.bg(c, '#07090c', '#11171c');
    F.glow(c, 120, 200, 700, P.warm, 0.2);
    F.sil(c, cc => { cc.beginPath(); cc.moveTo(-40, 1400); cc.quadraticCurveTo(-80, 150, 360, 110); cc.quadraticCurveTo(800, 150, 760, 1400); cc.closePath(); cc.fill(); }, { lx: -4, ly: -4, rimA: 0.8 });
    F.ell(c, 360, 640, 250, 300, FACE);
    F.ell(c, 360, 660, 250, 300, 'rgba(60,72,80,0.35)');
    const g = 1 + ease(clamp(lt / d)) * 0.12;
    for (const sx of [-1, 1]) { F.ell(c, 360 + sx * 105, 610, 66 * g, 52 * g, '#020305'); F.ell(c, 360 + sx * 105 - 18, 596, 9, 6, 'rgba(255,255,255,0.14)'); }
    F.line(c, [[330, 800], [390, 800]], 'rgba(30,36,40,0.8)', 5);
    F.rain(c, t, { a: 0.18 });
    return { vig: 0.85 };
  },
  cant(c, lt, d, t) {
    c.save(); c.translate(W / 2, 520); c.scale(1.5, 1.5); c.translate(-W / 2 - 15, -520);
    porch(c, t);
    kid(c, 300, 806, 1.45, { up: 1, tilt: Math.sin(t * 0.9) * 0.05 }); kid(c, 450, 806, 1.3, { up: 1, tilt: -0.06, lx: -2.5 });
    c.restore();
    F.rain(c, t, { a: 0.28 });
  },
  letusin(c, lt, d, t) {
    const z = 1.9 + lt * 0.12;
    c.save(); c.translate(W / 2, 480); c.scale(z, z); c.translate(-W / 2 - 15, -480);
    porch(c, t, { flick: 1 });
    kid(c, 300, 806, 1.45, { up: 1 }); kid(c, 450, 806, 1.3, { up: 1, tilt: -0.06, lx: -2.5 });
    c.restore();
    F.rain(c, t, { a: 0.28 });
    return { vig: 0.85 };
  },
  window(c, lt, d, t) {
    hallway(c, t);
    // living-room window, curtains half drawn
    F.rect(c, 110, 170, 500, 620, '#241a12', 8); F.rect(c, 134, 194, 452, 572, '#1c2931');
    c.save(); c.beginPath(); c.rect(134, 194, 452, 572); c.clip();
    F.glow(c, 180, 220, 420, P.warm, 0.25); F.rain(c, t, { a: 0.3 });
    const a = ease(clamp((lt - d * 0.4) / 0.5));
    if (a > 0) { c.save(); c.globalAlpha = a; kid(c, 290, 960 - a * 40, 1.7, { up: 1, rimA: 0.3 }); kid(c, 450, 980 - a * 40, 1.55, { up: 1, tilt: -0.06, rimA: 0.3, lx: -2.5 });
      for (const [hx, hy] of [[210, 620], [520, 650]]) { c.fillStyle = 'rgba(174,184,186,0.85)'; c.beginPath(); c.ellipse(hx, hy, 20, 24, 0, 0, 7); c.fill(); for (let f = 0; f < 4; f++) { c.beginPath(); c.roundRect(hx - 20 + f * 11, hy - 58, 8, 42, 4); c.fill(); } }
      c.restore(); }
    c.restore();
    F.rect(c, 356, 194, 8, 572, '#241a12'); F.rect(c, 134, 476, 452, 8, '#241a12');
    for (const sx of [0, 1]) F.sil(c, cc => { cc.beginPath(); cc.moveTo(sx ? 610 : 110, 150); cc.lineTo(sx ? 500 : 220, 150); cc.quadraticCurveTo(sx ? 540 : 180, 500, sx ? 520 : 200, 830); cc.lineTo(sx ? 610 : 110, 830); cc.closePath(); cc.fill(); }, { ink: '#150f0a', lx: sx ? -3 : 3, ly: 0, rimA: 0.35 });
    return { vig: 0.85, fade: clamp((lt - (d - 0.9)) / 0.7) };
  },
};
