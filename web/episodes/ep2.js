import * as E from '../engine.js';
import { SHOTS as EP1 } from './ep1.js';
const { THREE, clamp, lerp, easeOut, backOut, stage, cam, sway, card, sfx, bubble, hero, mate, phone, fridge, fridgeGlow, canvasTex } = E;

// ----- phone screens (drawn lazily so the caption font is loaded) -----
const texCache = {};
function screen(key, draw) {
  if (!texCache[key]) texCache[key] = canvasTex(300, 600, draw);
  return texCache[key];
}
const F = (s, w = 900) => `${w} ${s}px Mont, sans-serif`;
function heartPath(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 12);
  g.bezierCurveTo(-26, -6, -14, -26, 0, -12); g.bezierCurveTo(14, -26, 26, -6, 0, 12); g.fillStyle = col; g.fill(); g.restore();
}
function chatBase(g, w, h, name, heart) {
  g.fillStyle = '#f4f1ec'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 100);
  g.fillStyle = '#d0d0d0'; g.fillRect(0, 100, w, 2);
  g.fillStyle = '#9aa3b5'; g.beginPath(); g.arc(50, 55, 26, 0, 7); g.fill();
  g.fillStyle = '#222'; g.font = F(30); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(name, 90, 56);
  if (heart) heartPath(g, 90 + g.measureText(name).width + 24, 56, 0.9, '#ff3b5c');
}
function bubbleR(g, w, y, text, col = '#2f7bf6', tcol = '#fff') {
  g.font = F(24, 800); const tw = g.measureText(text).width;
  g.fillStyle = col; g.beginPath(); g.roundRect(w - tw - 50, y, tw + 34, 52, 22); g.fill();
  g.fillStyle = tcol; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, w - tw - 33, y + 27);
}
function bubbleL(g, y, text) {
  g.font = F(24, 800); const tw = g.measureText(text).width;
  g.fillStyle = '#e2e2e6'; g.beginPath(); g.roundRect(16, y, tw + 34, 52, 22); g.fill();
  g.fillStyle = '#111'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, 33, y + 27);
}
function inputBar(g, w, h, text, cursor) {
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(14, h - 80, w - 28, 60, 30); g.fill();
  g.strokeStyle = '#ccc'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#111'; g.font = F(24, 700); g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(text + (cursor ? '|' : ''), 34, h - 50);
}
const typed = 'heyyy u up?';
function typeTex(n, cursor) {
  return screen('type' + n + cursor, (g, w, h) => { chatBase(g, w, h, 'EX', true); bubbleL(g, 140, 'new phone who dis'); inputBar(g, w, h, typed.slice(0, n), cursor); });
}
const lockTex = () => screen('lock', (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb36b'); gr.addColorStop(1, '#ff6f91');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = F(72); g.fillText('9:41', w / 2, 120);
  g.font = F(20, 700); g.fillText('SUNDAY', w / 2, 160);
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.roundRect(16, 230, w - 32, 110, 22); g.fill();
  g.fillStyle = '#111'; g.textAlign = 'left'; g.font = F(20, 900); g.fillText('MESSAGES', 36, 268);
  g.font = F(22, 700); g.fillText('1 message sent', 36, 306);
});
const mumTex = (reply) => screen('mum' + reply, (g, w, h) => {
  chatBase(g, w, h, 'MUM', false);
  g.fillStyle = '#888'; g.font = F(16, 700); g.textAlign = 'center'; g.fillText('SENT 3:12 AM', w / 2, 140);
  bubbleR(g, w, 160, 'i love you mum');
  heartPath(g, w - 30, 240, 1.1, '#ff3b5c');
  if (reply) bubbleL(g, 280, 'are you drunk again');
  inputBar(g, w, h, '', false);
});

// phone running pose helper
function phoneRun(t, speed = 9) {
  phone.alive(true);
  phone.legs[0].rotation.x = Math.sin(t * speed) * 0.8; phone.legs[1].rotation.x = -Math.sin(t * speed) * 0.8;
  phone.arms[0].rotation.set(-Math.sin(t * speed) * 0.9, 0, -0.5); phone.arms[1].rotation.set(Math.sin(t * speed) * 0.9, 0, 0.5);
  phone.face.set({ lid: 0.05, brow: -0.6, look: [0, 0], open: 0.6 });
}
function holdPhone(lt, tex) {
  stage({ chars: [hero], showPhone: true }); phone.setTex(tex);
  hero.root.position.set(-2, 0, 0);
  sway(hero, lt, 1.2);
  phone.g.position.set(-2 + Math.sin(lt * 2) * 0.08, 4.1 + Math.sin(lt * 1.5) * 0.06, 2.4);
  phone.g.rotation.set(-0.1, Math.sin(lt * 1.2) * 0.08, Math.sin(lt * 2) * 0.06);
}

export const SHOTS = {
  face_phone(lt, d) {
    holdPhone(lt, typeTex(0, true));
    hero.face({ lid: 0.6, mouth: 0.1, smile: true, look: [0, -0.8] });
    hero.head.rotation.x += 0.2;
    hero.arm(1, 1.5, -0.35, 0);
    cam([-1.1, 4.6, 6.2], [-1.9, 4.4, 0], 40);
    return { overlays: [card('TIME', '2:14 AM', 'BAD IDEAS: LOADING...', 0.1)] };
  },
  chat_ex(lt, d) {
    holdPhone(lt, typeTex(0, Math.floor(lt * 3) % 2 === 0));
    hero.face({ lid: 0.6, mouth: 0.3 });
    cam([-2, 4.15, 6.0 - lt * 0.3], [-2, 4.15, 2.4], 34);
    return { overlays: [] };
  },
  type(lt, d) {
    const n = Math.min(typed.length, Math.floor((lt / (d * 0.8)) * typed.length));
    holdPhone(lt, typeTex(n, Math.floor(lt * 3) % 2 === 0));
    cam([-2, 4.15, 5.6 - lt * 0.2], [-2, 4.15, 2.4], 34);
    return { overlays: [sfx('TAP TAP TAP', 360, 1080, '#ffffff', 0.1, 54, -0.05)] };
  },
  phone_eyes(lt, d) {
    holdPhone(lt, typeTex(typed.length, false));
    phone.face.g.visible = true;
    phone.face.set({ scale: backOut(clamp(lt / 0.3)), lid: lerp(0.95, 0.1, clamp(lt / 0.25)), brow: 0.2, look: [0, 0] });
    hero.face({ lid: 0.6, mouth: 0.6, brow: 0.6, look: [0, -0.8] });
    cam([-1.4, 4.3, 6.4], [-1.9, 4.3, 1.5], 38);
    return { overlays: [sfx('?!', 560, 260, '#ffd23f', 0.15, 100, 0.1)] };
  },
  phone_no(lt, d) {
    holdPhone(lt, typeTex(typed.length, false));
    phone.face.g.visible = true;
    phone.face.set({ lid: 0.35, brow: -1, open: 0.2 + Math.abs(Math.sin(lt * 9)) * 0.6 });
    phone.g.rotation.y = Math.sin(lt * 14) * 0.1 * (lt > d * 0.5 ? 1 : 0);
    cam([-1.6, 4.3, 7.4], [-1.95, 4.25, 2.4], 36);
    return { overlays: [bubble('ABSOLUTELY NOT.', 360, 300, 0.15)] };
  },
  phone_run(lt, d) {
    stage({ chars: [hero], showPhone: true }); phone.setTex(typeTex(typed.length, false));
    const p = clamp(lt / d);
    const px = lerp(-1.5, 3, p);
    phone.g.position.set(px, 1.85 + Math.abs(Math.sin(lt * 9)) * 0.15, 2.5);
    phone.g.rotation.y = Math.PI / 2 - 0.5;
    phoneRun(lt);
    hero.root.position.set(-3.5, 0, 0); hero.root.rotation.y = 0.6;
    hero.face({ lid: 0.3, brow: 1, mouth: 0.8, look: [0.8, -0.4] });
    hero.arm(1, 1.4, 0.2);
    cam([px - 0.5, 3.2, 9.5], [px - 0.8, 2.6, 1], 42);
    return { overlays: [sfx('*SCURRY*', 470, 300, '#ffffff', 0.3, 64, 0.08)] };
  },
  chase(lt, d) {
    stage({ chars: [hero], showPhone: true }); phone.setTex(typeTex(typed.length, false));
    const cx = -2, cz = 2, R = 3.6, sp = 2.6;
    const th = lt * sp, th2 = th - 1.1;
    const hd = a => Math.atan2(Math.cos(a), -Math.sin(a));
    phone.g.position.set(cx + R * Math.sin(th), 1.85 + Math.abs(Math.sin(lt * 10)) * 0.15, cz + R * Math.cos(th));
    phone.g.rotation.y = hd(th);
    phoneRun(lt, 11);
    hero.root.position.set(cx + R * Math.sin(th2), 0, cz + R * Math.cos(th2));
    hero.root.rotation.y = hd(th2);
    hero.walk(lt, 2.4, 0.8);
    hero.arm(1, 1.6, 0.1); hero.torso.rotation.x = 0.2;
    hero.face({ lid: 0.4, brow: -0.8, mouth: 0.7 });
    cam([cx, 8.5, cz + 12], [cx, 1.8, cz], 44);
    return { overlays: [card('CHASE TIME', '20:00', 'PHONE IS WINNING', 0.2)] };
  },
  fridge_hide(lt, d) {
    stage({ chars: [], showPhone: true }); phone.setTex(typeTex(typed.length, false));
    const op = lt < d * 0.55 ? easeOut(lt / (d * 0.3)) * 0.6 : 0.6 * (1 - easeOut((lt - d * 0.55) / 0.2));
    fridge.open(Math.max(0, op)); fridgeGlow.position.set(5, 4, -1); fridgeGlow.intensity = op * 30;
    const p = clamp(lt / (d * 0.5));
    phone.g.position.set(lerp(2.0, 4.6, p), 1.85 + Math.sin(p * Math.PI) * 1.8, lerp(1.5, -2.5, p));
    phone.g.rotation.y = 1.0; phone.g.visible = p < 1;
    phoneRun(lt, 12);
    cam([1.0, 5.0, 10], [4.0, 3.5, -2.0], 42);
    return { overlays: [sfx('SLAM', 500, 300, '#ff8a1f', d * 0.55, 96, 0.1)], shake: lt > d * 0.55 && lt < d * 0.55 + 0.3 ? Math.sin(lt * 60) * 0.08 : 0 };
  },
  fridge_talk(lt, d) {
    stage({ chars: [] });
    fridge.setFace(true, { lid: 0.5, brow: -0.8, look: [0, -0.3] });
    cam([5.0, 3.7, 4.6 - lt * 0.25], [5.0, 3.45, -2.8], 40);
    return { overlays: [bubble("MATE. WE'VE TALKED ABOUT THIS.", 360, 330, 0.15), card('TIMES THIS WEEK', '5', 'FRIDGE IS STILL TIRED', 0.1)] };
  },
  floor_sleep(lt, d) {
    stage({ chars: [hero], dark: 0.35 });
    const fall = easeOut(clamp(lt / 0.45));
    hero.root.position.set(-2, lerp(0, 0.7, fall), lerp(0, 2.5, fall));
    hero.root.rotation.x = -Math.PI / 2 * fall;
    hero.arm(0, 0, 1.0 * fall); hero.arm(1, 0, 1.2 * fall);
    hero.legs[0].hip.rotation.z = -0.2 * fall; hero.legs[1].hip.rotation.z = 0.25 * fall;
    hero.face({ lid: lerp(0.6, 1, fall), mouth: 0.5, smile: false });
    hero.head.rotation.z = 0.3 * fall;
    cam([-2, 13, 4.5], [-2, 0.5, -0.8], 46);
    return { overlays: [lt > 0.5 ? { type: 'zzz', at: 0.5 } : null, sfx('THUD', 360, 260, '#ffffff', 0.4, 90, -0.06)] };
  },
  morning(lt, d) {
    stage({ chars: [hero], showPhone: true }); phone.setTex(lockTex());
    hero.root.position.set(-2, 0.7, 2.5); hero.root.rotation.x = -Math.PI / 2;
    hero.arm(0, 0, 1.0); hero.arm(1, 0, 1.2);
    hero.face({ lid: 0.55, brow: 0.7, mouth: 0.4 });
    phone.g.position.set(-1.0, 0.12, 5.8); phone.g.rotation.set(-Math.PI / 2, 0, 0.3);
    cam([-1.2, 4.6, 7.0 - lt * 0.15], [-1.1, 0, 5.4], 40);
    return { overlays: [card('MESSAGES SENT', '1', 'UH OH', 0.2)] };
  },
  to_mum(lt, d) {
    stage({ chars: [], showPhone: true }); phone.setTex(mumTex(false));
    phone.g.position.set(-1.0, 0.12, 5.8); phone.g.rotation.set(-Math.PI / 2, 0, 0.3);
    cam([-1.05, 3.4, 5.95], [-1.0, 0, 5.8], 40);
    return { overlays: [] };
  },
  mum_reply(lt, d) {
    stage({ chars: [], showPhone: true }); phone.setTex(mumTex(true));
    phone.g.position.set(-1.0, 0.12, 5.8); phone.g.rotation.set(-Math.PI / 2, 0, 0.3);
    phone.g.position.y += lt < 0.3 ? Math.abs(Math.sin(lt * 50)) * 0.08 : 0;
    cam([-1.05, 3.2 - lt * 0.1, 5.95], [-1.0, 0, 5.8], 40);
    return { overlays: [sfx('BZZT', 540, 280, '#ffd23f', 0.0, 80, 0.12)] };
  },
  favourite(lt, d) {
    stage({ chars: [hero], showPhone: true }); phone.setTex(mumTex(true));
    hero.root.position.set(-2.8, 0, -1);
    hero.face({ lid: 0.5, brow: 1, frown: true, look: [0.6, -0.4] });
    hero.cry(lt);
    phone.g.position.set(-0.9, 3.4, 2.2); phone.g.rotation.set(0, -0.35, 0);
    phone.face.g.visible = true;
    phone.face.set({ lid: 0.45, brow: 0.4, smile: true, look: [-0.6, 0] });
    phone.arms.forEach(a => a.visible = true);
    phone.arms[1].rotation.set(0, 0, 2.6 + Math.sin(lt * 8) * 0.3);
    cam([-1.6, 4.8, 10 - lt * 0.3], [-1.8, 4.2, 0.5], 40);
    return { overlays: [card('FAVOURITE CHILD', 'THE PHONE', 'YOU: 2ND PLACE', 0.2)] };
  },
  follow: EP1.follow,
};
