import * as E from '../engine.js';
import { kitchen, fridgeTalk, mateClose } from './kit.js';
const { THREE, clamp, lerp, easeOut, backOut, hash, stage, cam, sway, card, sfx, bubble, hero, mate, fridge, sets,
  mesh, mat, sph, rbox, cap, group, addExtra } = E;

const FX = 5.0, FZ = -4.4;

// tongue
const tongue = mesh(sph(0.16, 20, 14), mat('#ff6f8a', { roughness: 0.4 }), hero.mouthG, [0, -0.02, 0.04], [1.0, 0.45, 1.0]);
addExtra('tongue', tongue, () => { tongue.position.set(0, -0.02, 0.04); tongue.scale.set(1.0, 0.45, 1.0); });
// gulp in the throat
const gulp = mesh(sph(0.22), '#efb991', hero.body, [0, -1.0, 0.25]);
addExtra('gulp', gulp);

// music notes
function notes(x0, y0) {
  return { type: 'custom', draw: (ctx, age) => {
    for (let i = 0; i < 6; i++) {
      const ph = (age * 0.5 + i / 6) % 1;
      const x = x0 + Math.sin(ph * 6 + i) * 60 + (i % 2 ? 40 : -40), y = y0 - ph * 380;
      const a = Math.sin(ph * Math.PI);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.2);
      ctx.fillStyle = '#111'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 13, -0.4, 0, 7); ctx.stroke(); ctx.fill();
      ctx.fillRect(13, -60, 6, 60); ctx.strokeRect(13, -60, 6, 60); ctx.fillRect(13, -60, 6, 60);
      ctx.beginPath(); ctx.moveTo(19, -60); ctx.quadraticCurveTo(40, -45, 34, -25); ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.stroke();
      ctx.restore();
    }
  } };
}

function standing() {
  kitchen([hero]);
  hero.root.position.set(-1.5, 0, 0.6); hero.root.rotation.y = 0;
}
function breathe(lt, rate = 2.2) {
  const b = Math.sin(lt * rate * Math.PI);
  hero.torso.scale.set(1 + b * 0.08, 1 + b * 0.05, 1 + b * 0.12);
  return b;
}

export const SHOTS = {
  manual(lt, d) {
    standing();
    breathe(lt, 1.2);
    hero.face({ lid: 0.25, brow: 0.9, mouth: 0.3, look: [0, 0] });
    cam([-1.5, 5.4, 9.5 - lt * 0.6], [-1.5, 4.6, 0.6], 40);
    return { overlays: [card('BREATHING', 'MANUAL', 'AUTOPILOT: OFF', 0.4)] };
  },
  in_out(lt, d) {
    standing();
    const ph = Math.floor(lt / 0.5);
    const inhale = ph % 2 === 0;
    const k = easeOut(clamp((lt % 0.5) / 0.4));
    const b = inhale ? k : 1 - k;
    hero.torso.scale.set(1 + b * 0.12, 1 + b * 0.08, 1 + b * 0.18);
    hero.face({ lid: 0.15, brow: 1, mouth: inhale ? 0.1 : 0.7, look: [0, 0] });
    hero.body.position.y = 5.55 + b * 0.12;
    const word = ['IN.', 'OUT.', 'IN.', 'OUT.', 'IN.', 'OUT.'][Math.min(5, ph)];
    cam([-1.5, 5.0, 8.0], [-1.5, 4.4, 0.6], 40);
    return { overlays: [sfx(word, inhale ? 220 : 500, 300, inhale ? '#7cd0ff' : '#ffffff', ph * 0.5, 100, inhale ? -0.1 : 0.1), card('IF YOU STOP', 'GAME OVER', 'NO PRESSURE', 1.0)] };
  },
  blinking(lt, d) {
    standing();
    breathe(lt);
    const bl = clamp((lt - d * 0.45) / 0.1), bl2 = clamp((lt - d * 0.62) / 0.1);
    const shut = (bl > 0 && bl < 1) || (bl2 > 0 && bl2 < 1);
    hero.face({ lid: shut ? 1 : 0.05, brow: 1, mouth: 0.2 });
    cam([-1.5, 5.7, 5.4 - lt * 0.15], [-1.5, 5.55, 0.6], 40);
    return { overlays: [card('BLINKING', 'MANUAL', 'ALSO YOUR JOB NOW', 0.2), lt > d * 0.45 ? sfx('BLINK.', 520, 1000, '#ffffff', d * 0.45, 84, 0.08) : null] };
  },
  tongue(lt, d) {
    standing(); kitchen([hero], ['tongue']); hero.root.position.set(-1.5, 0, 0.6);
    breathe(lt);
    hero.face({ lid: 0.2, brow: 0.9, mouth: 0.75, look: [Math.sin(lt * 3) * 0.6, -0.4] });
    tongue.position.set(Math.sin(lt * 5) * 0.06, -0.02 + Math.cos(lt * 4) * 0.03, 0.06);
    cam([-1.5, 5.4, 5.6 - lt * 0.15], [-1.5, 5.2, 0.6], 40);
    return { overlays: [card('TONGUE LOCATION', 'UNKNOWN', 'SEARCHING...', 0.2), { type: 'qmarks', x: 470, y: 900, at: 0.3 }] };
  },
  too_big(lt, d) {
    kitchen([hero], ['tongue']); hero.root.position.set(-1.5, 0, 0.6);
    const g = backOut(clamp(lt / 0.5));
    hero.face({ lid: 0.05, brow: 1, mouth: 1.0 });
    tongue.scale.set(1 + g * 1.8, 0.45 + g * 0.6, 1 + g * 2.6);
    tongue.position.set(0, -0.08 - g * 0.12, 0.1 + g * 0.35);
    cam([-1.2, 5.3, 6.2 - lt * 0.2], [-1.5, 5.0, 0.6], 40);
    return { overlays: [card('TONGUE SIZE', 'XXL', 'ALWAYS HAS BEEN', 0.3), sfx('BOING', 520, 1000, '#ff6f8a', 0.1, 90, 0.1)], shake: lt < 0.3 ? Math.sin(lt * 80) * 0.03 : 0 };
  },
  ask_fridge(lt, d) {
    kitchen([hero]);
    hero.root.position.set(FX - 3.2, 0, FZ + 4.0); hero.root.rotation.y = Math.PI - 0.75;
    breathe(lt);
    hero.face({ lid: 0.2, brow: 1, mouth: 0.4, look: [0.3, 0.5] });
    hero.talk(lt, 9, 0.7);
    fridge.setFace(true, { lid: 0.45, brow: 0.2, look: [-0.6, -0.4] });
    cam([FX + 0.4, 6.4, FZ + 14.5], [FX - 2.0, 4.4, FZ + 1.0], 48);
    return { overlays: [bubble('HOW DO YOU BREATHE?', 360, 330, 0.2), card('TIMES THIS WEEK', '6', 'NOT EVEN FOOD', 0.4)] };
  },
  hum(lt, d) {
    kitchen([]);
    fridgeTalk(lt, d, { brow: 0.3, lid: 0.55 });
    cam([FX - 0.3, 4.2, 5.0 - lt * 0.25], [FX, 3.7, FZ + 1.6], 44);
    return { overlays: [bubble("I DON'T. I HUM.", 360, 300, 0.15)] };
  },
  both_hum(lt, d) {
    kitchen([hero]);
    hero.root.position.set(FX - 2.8, 0, FZ + 3.0); hero.root.rotation.y = 0.35;
    hero.face({ lid: 0.95, smile: false, mouth: 0.05, brow: 0.3 });
    hero.head.rotation.z = Math.sin(lt * 2) * 0.12;
    hero.body.rotation.z = Math.sin(lt * 2) * 0.04;
    fridge.setFace(true, { lid: 0.92, brow: 0.3 });
    fridge.g.rotation.z = Math.sin(lt * 2 + 0.5) * 0.02;
    cam([FX - 1.4, 6.2, FZ + 15.5], [FX - 1.4, 4.4, FZ + 0.5], 46);
    return { overlays: [notes(360, 620), card('HARMONY', 'PERFECT', 'KEY OF B FLAT', 0.3)] };
  },
  mate(lt, d) {
    mateClose(lt, d, { brow: -0.9, lid: 0.12, x: -3.0, z: 1.0 });
    return { overlays: [sfx('?!', 560, 250, '#ffd23f', 0.05, 110, 0.12)] };
  },
  swallow(lt, d) {
    kitchen([hero], ['gulp']); hero.root.position.set(-1.5, 0, 0.6);
    const g = clamp((lt - d * 0.35) / (d * 0.4));
    gulp.position.y = lerp(-0.85, -1.5, g); gulp.visible = g > 0 && g < 1;
    hero.face({ lid: 0.0, brow: 1, mouth: 0.1, frown: true, look: [0, 0] });
    hero.head.position.y = g > 0 && g < 1 ? Math.sin(g * Math.PI) * 0.08 : 0;
    cam([-1.5, 5.0, 8.0 - lt * 0.25], [-1.5, 4.5, 0.6], 40);
    return { overlays: [card('SWALLOWING', 'MANUAL', 'GOOD LUCK', 0.3), g > 0 ? sfx('*GULP*', 520, 1000, '#ffffff', d * 0.35, 80, 0.1) : null] };
  },
};
