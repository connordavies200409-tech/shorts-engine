import * as E from '../engine.js';
import { garyBrows, kitchen, fridgeTalk, lazyTex, chatScreen } from './kit.js';
import { LX, loungeStage, sitOnSofa } from './lounge.js';
const { THREE, clamp, lerp, ease, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, peng, phone, fridge, sets,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

const FX = 5.0, FZ = -4.4;

// ---------- phone screens ----------
const lockTex = lazyTex((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a6a'); gr.addColorStop(1, '#141a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.font = '900 72px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('3:51', w / 2, 140);
  g.strokeStyle = '#ff453a'; g.lineWidth = 10; g.strokeRect(w / 2 - 34, 250, 68, 54); g.beginPath(); g.arc(w / 2, 250, 24, Math.PI, 0); g.stroke();
  g.fillStyle = '#ff453a'; g.font = '900 24px Mont, sans-serif'; g.fillText('FACE NOT', w / 2, 370); g.fillText('RECOGNISED', w / 2, 400);
});
const homeTex = lazyTex((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2fa36a'); gr.addColorStop(1, '#1a5a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const cols = ['#ff453a', '#ffd23f', '#35c759', '#0a84ff', '#bf5af2', '#ff9f0a', '#64d2ff', '#ff375f'];
  for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 8]; g.beginPath(); g.roundRect(28 + (i % 4) * 66, 90 + Math.floor(i / 4) * 80, 48, 48, 12); g.fill(); }
  g.fillStyle = '#fff'; g.font = '900 30px Mont, sans-serif'; g.textAlign = 'center'; g.fillText('UNLOCKED', w / 2, 470);
});
const famTex = lazyTex(chatScreen('FAMILY', ['MUM added GARY', 'MUM: hi gary x', 'GARY: rent due fri', 'MUM: so polite', 'DAD: who is gary']));

// face-scan overlay as seen from the phone's front camera
function scan(ok, label) {
  return { type: 'custom', draw: (ctx, age, gt, W, H) => {
    const v = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 760); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    const col = ok === null ? '#ffffff' : ok ? '#35e06a' : '#ff453a';
    const cx = W / 2, cy = 470, s = 230, L = 70;
    ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath(); ctx.moveTo(cx + sx * s, cy + sy * (s - L)); ctx.lineTo(cx + sx * s, cy + sy * s); ctx.lineTo(cx + sx * (s - L), cy + sy * s); ctx.stroke();
    }
    if (ok === null) { const y = cy - s + ((age * 600) % (2 * s)); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(cx - s, y, 2 * s, 5); }
    if (label) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.roundRect(cx - 250, 1000, 500, 80, 40); ctx.fill();
      ctx.fillStyle = col; ctx.font = '900 34px Mont, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, cx, 1042);
    }
  } };
}

// ---------- staging ----------
const HX = -1.0, HZ = 0.8;     // hero spot in the kitchen
function heroWithPhone(tex) {
  kitchen([hero], ['phone']);
  hero.root.position.set(HX, 0, HZ); hero.root.rotation.y = 0;
  phone.setTex(tex);
  phone.g.position.set(HX + 0.2, 4.35, HZ + 2.1); phone.g.rotation.set(-0.35, Math.PI, 0); phone.g.scale.setScalar(0.8);
  hero.arm(1, 1.35, -0.35); hero.arm(0, 1.35, -0.3);
}
function pov(lt) { cam([HX, 5.55, HZ + 5.4 - lt * 0.1], [HX, 5.0, HZ], 42); }
function ice(show = []) {
  stage({ set: 'ice', chars: [], show: ['peng', 'garyBrows', 'phone', ...show] });
  peng.root.position.set(300, 0, 0); peng.root.rotation.y = 0;
}

export const SHOTS = {
  unlock(lt, d) {
    heroWithPhone(lockTex());
    sway(hero, lt, 1.2);
    hero.face({ lid: 0.7, brow: 0.6, mouth: 0.15, look: [0, -0.2] });
    cam([HX + 3.2, 6.0, HZ + 9.5 - lt * 0.3], [HX + 0.4, 5.0, HZ], 42);
    return { overlays: [card('FACE ID', 'FAILED', 'ATTEMPTS: 6', 0.3)] };
  },
  normal(lt, d) {
    heroWithPhone(lockTex()); phone.g.visible = false;
    hero.face({ lid: 0.65, brow: 0.1, mouth: 0.1 });
    sway(hero, lt, 0.6);
    pov(lt);
    const r = lt > d * 0.6;
    return { overlays: [scan(r ? false : null, r ? 'NOT RECOGNISED' : 'SCANNING...')] };
  },
  passport(lt, d) {
    heroWithPhone(lockTex()); phone.g.visible = false;
    hero.face({ lid: 0.25, brow: -0.4, mouth: 0.02 });
    hero.head.rotation.set(0, 0, 0);
    pov(lt);
    const r = lt > d * 0.55;
    return { overlays: [scan(r ? false : null, r ? 'NOT RECOGNISED' : 'SCANNING...'), card('MODE', 'PASSPORT', 'NO SMILING', 0.1)] };
  },
  sober(lt, d) {
    heroWithPhone(lockTex()); phone.g.visible = false;
    hero.face({ lid: 0.0, brow: 0.9, smile: true });
    hero.head.rotation.z = Math.sin(lt * 3) * 0.06;
    pov(lt);
    const r = lt > d * 0.7;
    return { overlays: [scan(r ? false : null, r ? 'NICE TRY' : 'SCANNING...'), card('MODE', 'SOBER', 'OFFICER', 0.1)] };
  },
  fridge(lt, d) {
    kitchen([], ['phone']);
    const ok = lt > d * 0.6;
    fridgeTalk(lt, d, { brow: ok ? 0.3 : -0.3, lid: ok ? 0.55 : 0.3, look: [0, 0] });
    phone.setTex(ok ? homeTex() : lockTex());
    phone.g.position.set(FX + 1.1, 1.4, FZ + 4.4); phone.g.rotation.set(-0.1, -0.15, 0.1); phone.g.scale.setScalar(0.85);
    cam([FX + 0.5, 3.9, FZ + 10.5 - lt * 0.3], [FX + 0.5, 2.9, FZ], 42);
    return { overlays: [ok ? card('FACE ID', 'UNLOCKED', 'FIRST TRY', d * 0.6) : null] };
  },
  gary(lt, d) {
    ice();
    phone.setTex(lockTex());
    peng.flip[1].f.rotation.set(-1.5, 0, 0.6);
    phone.g.position.set(300.4, 3.5, 2.0); phone.g.rotation.set(0, Math.PI, 0); phone.g.scale.setScalar(0.7);
    cam([302.5, 4.2, 7.5 - lt * 0.3], [300.2, 3.0, 0.5], 42);
    return { overlays: [{ type: 'snow' }, card('LOCATION', 'ANTARCTICA', 'SIGNAL: SOMEHOW FULL', 0.3)] };
  },
  gary_in(lt, d) {
    ice(); phone.g.visible = false;
    cam([300, 3.6, 4.8], [300, 3.25, 0], 42);
    const r = lt > d * 0.35;
    return { overlays: [{ type: 'snow' }, scan(r ? true : null, r ? 'UNLOCKED' : 'SCANNING...')] };
  },
  messages(lt, d) {
    ice();
    phone.setTex(famTex());
    peng.flip[1].f.rotation.set(-1.3, 0, 0.5);
    peng.head.rotation.x = 0.3;
    phone.g.position.set(300.35, 2.9, 1.6); phone.g.rotation.set(-0.5, Math.PI, 0); phone.g.scale.setScalar(0.65);
    cam([301.8, 4.6, 6.5 - lt * 0.3], [300.2, 3.0, 0.5], 42);
    return { overlays: [{ type: 'snow' }, card('MESSAGES READ', '4,212', 'INCL. THE ONES TO YOUR EX', 0.4)] };
  },
  mum(lt, d) {
    loungeStage([], ['phone'], { t: lt, tv: 0 });
    phone.setTex(famTex());
    phone.g.position.set(LX, 5.0, 2.5); phone.g.rotation.set(-0.05, Math.sin(lt * 1.3) * 0.05, 0); phone.g.scale.setScalar(1);
    cam([LX, 5.0, 5.6], [LX, 5.0, 2.5], 40);
    return { overlays: [] };
  },
  likes(lt, d) {
    loungeStage([hero], [], { t: lt, tv: 0 });
    sitOnSofa(hero);
    hero.face({ lid: 0.6, brow: 1, frown: true, look: [0, -0.3] });
    hero.head.rotation.x = 0.15;
    hero.body.rotation.z = 0.04;
    cam([LX + 0.6, 4.8, 9.5 - lt * 0.4], [LX, 4.0, -2.2], 42);
    return { overlays: [card("MUM'S FAVOURITE", 'GARY', 'YOU: RELEGATED', 0.3)] };
  },
};
