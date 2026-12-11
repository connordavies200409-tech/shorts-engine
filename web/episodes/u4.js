// High beams (the killer in the back seat)
import * as F from '../flat.js';
const { W, H, P, clamp, lerp, ease, easeOut, hash } = F;
export const RED = new Set(['man']);

const BASE = 600, RY = BASE + 172;
function car(c, x, y, s, { dir = 1, lights = true, inside = 0.1 } = {}) {
  if (lights) { F.beam(c, x + dir * 165 * s, y - 46 * s, 520, 140, dir); F.glow(c, x - dir * 168 * s, y - 44 * s, 60, '200,40,30', 0.55); }
  F.sil(c, cc => F.carShape(cc, x, y, s, dir), { lx: -dir * 2.5, ly: -2.5 });
  c.fillStyle = `rgba(236,180,96,${inside})`;
  c.beginPath(); c.moveTo(x - dir * 66 * s, y - 106 * s); c.lineTo(x + dir * 24 * s, y - 108 * s); c.lineTo(x + dir * 66 * s, y - 72 * s); c.lineTo(x - dir * 104 * s, y - 72 * s); c.closePath(); c.fill();
  if (lights) F.ell(c, x + dir * 166 * s, y - 46 * s, 9 * s, 7 * s, 'rgba(255,240,200,0.95)');
}
function truck(c, x, y, s, { high = 0 } = {}) {
  F.beam(c, x + 226 * s, y - 60 * s, 520 + high * 500, 130 + high * 240, 1, '255,244,214', 0.22 + high * 0.5);
  F.sil(c, cc => F.truckShape(cc, x, y, s, 1), { lx: -2.5, ly: -2.5 });
  F.ell(c, x + 224 * s, y - 60 * s, 10 * s, 8 * s, 'rgba(255,244,214,0.98)');
  if (high) F.glow(c, x + 226 * s, y - 60 * s, 240 * s, '255,244,214', 0.75 * high);
}
// rear-view mirror contents: truck lights behind, and (only when they flash) a head behind the seats
const behind = (high, head) => (c, mx, my, mw, mh, layer) => {
  if (layer === 'back') {
    for (const sx of [-1, 1]) { F.glow(c, mx + mw / 2 + sx * 70, my + 66, 60 + high * 200, '255,244,214', 0.55 + high * 0.45); F.ell(c, mx + mw / 2 + sx * 70, my + 66, 10 + high * 8, 8 + high * 6, '#fff8e0'); }
    if (high) F.rect(c, mx, my, mw, mh, `rgba(255,244,214,${0.28 * high})`);
    if (head > 0) F.sil(c, cc => { cc.beginPath(); cc.ellipse(mx + 420, my + 150 - head * 46, 46, 54, 0, 0, 7); cc.fill(); cc.beginPath(); cc.roundRect(mx + 340, my + 190 - head * 46, 160, 120, 40); cc.fill(); }, { rim: null });
  }
};
// your car from behind, in the drive
function carRear(c, x, y, s, { glare = 0, man = 0, eyes = 0, doorA = 0 } = {}) {
  F.sil(c, cc => { cc.beginPath(); cc.roundRect(x - 200 * s, y - 150 * s, 400 * s, 170 * s, 36 * s); cc.fill(); cc.beginPath(); cc.moveTo(x - 150 * s, y - 140 * s); cc.lineTo(x - 112 * s, y - 262 * s); cc.lineTo(x + 112 * s, y - 262 * s); cc.lineTo(x + 150 * s, y - 140 * s); cc.closePath(); cc.fill(); for (const sx of [-1, 1]) { cc.beginPath(); cc.roundRect(x + sx * 150 * s - 34 * s, y - 10 * s, 68 * s, 46 * s, 12 * s); cc.fill(); } }, { ly: -3, lx: 0, rimA: 0.5 + glare * 0.5 });
  // rear window
  c.save(); c.beginPath(); c.moveTo(x - 128 * s, y - 150 * s); c.lineTo(x - 98 * s, y - 246 * s); c.lineTo(x + 98 * s, y - 246 * s); c.lineTo(x + 128 * s, y - 150 * s); c.closePath(); c.clip();
  F.rect(c, x - 140 * s, y - 260 * s, 280 * s, 130 * s, `rgba(${glare > 0.02 ? '236,226,196' : '44,58,70'},${0.35 + glare * 0.6})`);
  for (const sx of [-1, 1]) F.sil(c, cc => { cc.beginPath(); cc.roundRect(x + sx * 62 * s - 34 * s, y - 214 * s, 68 * s, 90 * s, 16 * s); cc.fill(); }, { rim: null, ink: '#0a0e12' });
  if (man > 0) { const my = y - 150 * s - man * 78 * s; F.sil(c, cc => { cc.beginPath(); cc.ellipse(x, my, 32 * s, 38 * s, 0, 0, 7); cc.fill(); cc.beginPath(); cc.roundRect(x - 62 * s, my + 30 * s, 124 * s, 110 * s, 30 * s); cc.fill(); }, { rim: null }); if (eyes > 0) F.eyes(c, x, my - 2 * s, 12 * s, 4.2 * s, '#ffffff', eyes); }
  c.restore();
  for (const sx of [-1, 1]) { F.rect(c, x + sx * 150 * s - 30 * s, y - 104 * s, 60 * s, 22 * s, 'rgba(181,58,50,0.9)', 6); F.glow(c, x + sx * 150 * s, y - 94 * s, 70 * s, '200,40,30', 0.4); }
  if (doorA > 0) F.sil(c, cc => { cc.beginPath(); cc.moveTo(x - 200 * s, y - 150 * s); cc.lineTo(x - 200 * s - doorA * 90 * s, y - 130 * s); cc.lineTo(x - 200 * s - doorA * 90 * s, y - 10 * s); cc.lineTo(x - 200 * s, y + 10 * s); cc.closePath(); cc.fill(); }, { lx: -3, ly: 0 });
}
function drive(c, t, { glare = 0 } = {}) {
  F.bg(c); F.haze(c, t, { seed: 5, y0: 200, y1: 560 });
  F.sil(c, cc => F.houseShape(cc, 420, 560, 420, 300), { lx: -2.5, ly: -2.5 });
  F.glow(c, 520, 470, 120, P.warm, 0.4); F.rect(c, 494, 420, 60, 140, 'rgba(236,180,96,0.85)');      // porch light / door
  for (const x of [270, 380]) F.rect(c, x, 330, 62, 80, '#0c1218');
  F.ground(c, 560, '#10171d', 6, 2);
  F.poly(c, [[250, 566], [470, 566], [720, 1340], [0, 1340]], '#0b1015');
  if (glare) { F.beam(c, -80, 980, 900, 520, 1, '255,244,214', 0.3 * glare); F.fade(c, 0.12 * glare, '255,244,214'); }
}
function trucker(c, x, y, s, t, wave = 1) {
  const a = Math.sin(t * 9) * 0.35 * wave;
  const r = F.person(c, x, y, s, wave ? { armL: -2.1 + a, armR: 2.1 + a, lean: 0.08 } : { armL: 0.12, armR: -0.12 }, { lx: 3, ly: -1.5 });
  F.sil(c, cc => { cc.beginPath(); cc.ellipse(r.headX, r.headY - r.hr * 0.75, r.hr * 1.1, r.hr * 0.5, 0, Math.PI, 0); cc.fill(); cc.beginPath(); cc.roundRect(r.headX - r.hr * 0.2, r.headY - r.hr * 0.86, r.hr * 1.7, r.hr * 0.24, 4); cc.fill(); }, { lx: 3, ly: -1.5 });
  return r;
}

export const SHOTS = {
  driving(c, lt, d, t) {
    F.forest(c, t, { scroll: lt * 300, base: BASE });
    car(c, 380, RY + Math.sin(lt * 9) * 1.5, 1.05);
    F.forestFront(c, { scroll: lt * 300 });
    F.badge(c, 'URBAN LEGEND', lt, 170);
  },
  truck(c, lt, d, t) {
    F.forest(c, t, { scroll: 900 + lt * 300, base: BASE });
    const p = easeOut(clamp(lt / (d * 0.5)));
    const high = lt > d * 0.6 && lt < d * 0.6 + 0.28 ? 1 : 0;
    truck(c, lerp(-420, 20, p), RY, 0.82, { high });
    car(c, 520, RY + Math.sin(lt * 9) * 1.5, 1.0);
    if (high) F.fade(c, 0.18, '255,244,214');
  },
  again(c, lt, d, t) {
    const high = lt < 0.3 || (lt > 0.55 && lt < 0.8) ? 1 : 0;
    F.rearView(c, t, behind(high, 0), { rainA: 0 });
    if (high) F.fade(c, 0.14, '255,244,214');
  },
  faster(c, lt, d, t) {
    F.forest(c, t, { scroll: 1800 + lt * 620, base: BASE });
    truck(c, 60 + Math.sin(lt * 3) * 12, RY, 0.82, {});
    car(c, 500, RY + Math.sin(lt * 14) * 2, 1.0);
    c.strokeStyle = 'rgba(243,226,189,0.25)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const y = 560 + hash(i) * 330, x = ((hash(i + 4) * 900 - t * 1400) % 900 + 900) % 900 - 90; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 120, y); c.stroke(); }
    F.forestFront(c, { scroll: lt * 900 });
    F.bigText(c, String(Math.round(60 + lt / d * 35)) + ' MPH', 150, 54, P.cream, 0.85);
  },
  flash(c, lt, d, t) {
    const f1 = lt > d * 0.55 && lt < d * 0.55 + 0.3, f2 = lt > d * 0.8 && lt < d * 0.8 + 0.3;
    const high = f1 || f2 ? 1 : 0;
    const tf = f1 ? lt - d * 0.55 : f2 ? lt - d * 0.8 : 0;
    const rise = high ? 0.8 * (1 - clamp(tf / 0.24)) : 0;      // caught sitting up; ducks as the light hits
    F.rearView(c, t, behind(high, rise), { rainA: 0 });
    if (high) F.fade(c, 0.14, '255,244,214');
  },
  drive(c, lt, d, t) {
    drive(c, t, {});
    const p = ease(clamp(lt / (d * 0.45)));
    carRear(c, lerp(300, 330, p), lerp(1500, 1010, p), lerp(1.6, 1.15, p), {});
    const run = clamp((lt - d * 0.5) / (d * 0.5));
    if (run > 0) F.person(c, lerp(210, 500, run), lerp(900, 566, run), lerp(1.0, 0.46, run), { step: Math.sin(lt * 16) * 0.7, armL: Math.sin(lt * 16) * 0.9, armR: -Math.sin(lt * 16) * 0.9, hair: 'long', lean: 0.2 }, { lx: 2, ly: -2 });
  },
  shout(c, lt, d, t) {
    F.bg(c); F.haze(c, t, { seed: 7 });
    F.ground(c, 740, '#10171d', 6, 2);
    truck(c, 100, 740, 1.1, { high: 0.6 });
    trucker(c, 500, 790, 1.5, t, 1);
  },
  lock(c, lt, d, t) {
    F.bg(c, '#11161b', '#2a3138');
    F.glow(c, W / 2, 620, 700, '255,244,214', 0.5);
    for (const sx of [-1, 1]) F.ell(c, W / 2 + sx * 230, 640, 60, 48, 'rgba(255,248,224,0.9)');
    const r = trucker(c, W / 2, 1500, 3.0, t, 0);
    return { vig: 0.8 };
  },
  man(c, lt, d, t) {
    const up = ease(clamp(lt / (d * 0.55)));
    drive(c, t, { glare: 1 });
    carRear(c, 330, 1010, 1.15, { glare: 1, man: up });
  },
  satup(c, lt, d, t) {
    const dark = lt > d * 0.45;
    drive(c, t, { glare: dark ? 0 : 1 });
    carRear(c, 330, 1010, 1.15, { glare: dark ? 0 : 1, man: 1, eyes: dark ? clamp((lt - d * 0.45) / 0.3) : 0, doorA: ease(clamp((lt - d * 0.6) / 0.8)) });
    return { fade: clamp((lt - (d - 0.9)) / 0.7) };
  },
};
