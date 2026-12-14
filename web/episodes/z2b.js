// DEAD AIR, episode 2B (the comments chose "stay where he is"): the knock. Vote: open the door / out the window.
import * as E from '../engine.js';
import { ZX, HX, brian, bedroom, street, horde, lampFlicker, hcam, whip, choice, chose, header, capsUp, capsDown, bdoor, cracks, blackFade } from './zkit.js';
const { clamp, lerp, ease, easeOut, hash } = E;
const HEAD = 'EPISODE 2  ·  DAY 12';
const VOTE = (tA, tB) => choice('OPEN THE DOOR', 'OUT THE WINDOW', HEAD, tA, tB);
const flick = lt => 0.7 + 0.3 * Math.sin(lt * 19) * Math.sin(lt * 4.3);
const guard = (lt, look = 0) => {                               // Brian by the barricade, bat up
  brian.root.position.set(HX - 0.2, 0, -5.4); brian.root.rotation.y = -1.9;
  brian.arm(0, 2.3, 0.4, 0.2); brian.arm(1, 0.6, 0.15); brian.head.rotation.y = look;
};

const S = {
  recap(lt, d) {
    bedroom();
    guard(lt, 1.3); brian.arm(0, lerp(2.3, 0.5, ease(clamp(lt / 1.2))), 0.3, 0.2);    // he lowers the bat
    brian.face({ lid: 0.3, brow: -0.2, mouth: 0.1, frown: true, look: [0.4, 0] });
    hcam([HX + 1.6, 5.8, 5.4], [HX - 1.6, 5.9, -6.6], 44, lt);
    return { overlays: [header(HEAD), chose('B', 'STAY WHERE HE IS', 0.15, d - 0.1)] };
  },
  quiet(lt, d) {
    bedroom([brian], { torchI: 0.25, lanternI: 50 * (0.85 + 0.15 * Math.sin(lt * 17)) });
    brian.root.visible = false;
    hcam([HX + 3.4, 1.7, -1.2 - lt * 0.15], [HX + 1.0, 0.9, -5.2], 40, lt, 0.5);
    return { overlays: [header(HEAD)] };
  },
  steps(lt, d) {
    bedroom([brian], { torchI: 0.45 });
    const p = clamp(lt / d);                                    // torchlight creeping round the edges of the door
    cracks(p * 0.9 * flick(lt));
    guard(lt, 0); brian.root.rotation.y = -2.3; brian.face({ lid: 0.02, brow: 1, mouth: 0.3 });
    hcam([HX + 1.2, 5.6, 4.6 - lt * 0.45], [HX - 2.6, 4.6, -7.4], 44, lt, 0.9);
    return { overlays: [header(HEAD)] };
  },
  knock(lt, d) {
    bedroom([brian], { torchI: 0.45 });
    cracks(0.95 * flick(lt)); brian.root.visible = false;
    const kn = [0, 0.28, 0.56].reduce((a, o) => Math.max(a, clamp(1 - Math.abs(lt - 0.2 - o - 0.04) / 0.1)), 0);
    hcam([HX - 2.2, 5.6, 1.6], [HX - 3.3, 4.6, -7.6], 44, lt, 0.8 + kn);
    return { overlays: [header(HEAD)], shake: kn * (hash(Math.floor(lt * 30)) - 0.5) * 0.25 };
  },
  voice(lt, d) {
    bedroom([brian], { torchI: 0.7 });
    cracks(0.9 * flick(lt));
    guard(lt, 1.35); brian.head.rotation.y = 1.35 + Math.sin(lt * 5) * 0.12;       // tiny shake of the head: don't
    brian.face({ lid: 0.02, brow: 1, mouth: 0.15, look: [0.5, 0] });
    hcam([HX + 1.4, 5.7, 1.6 - lt * 0.1], [HX - 1.0, 5.2, -6.4], 44, lt);
    return { overlays: [header(HEAD)] };
  },
  outside(lt, d) {
    street([], ['slats'], 0.9); horde(lt, { pack: 0.42, adv: 4, speed: 0.8, xs: 1.2, face: -0.5 }); lampFlicker(lt);
    hcam([ZX - 12.5, 15, 10], [ZX - 1.5, 1, -9], 46, lt, 0.8);
    return { overlays: [header(HEAD)] };
  },
  handle(lt, d) {
    bedroom([brian], { torchI: 0.5 });
    cracks(0.95 * flick(lt)); brian.root.visible = false;
    bdoor.handle.rotation.z = -ease(clamp((lt - 0.5) / 1.4)) * 0.75 + (lt > 1.9 ? Math.sin(lt * 40) * 0.04 : 0);
    hcam([HX - 0.9, 5.0, -3.6 - lt * 0.2], [HX - 2.4, 4.4, -7.6], 40, lt, 0.7);
    return { overlays: [header(HEAD)] };
  },
  choice(lt, d) {
    bedroom([brian], { torchI: 0.8 });
    cracks(0.95 * flick(lt)); bdoor.handle.rotation.z = -0.75 + Math.sin(lt * 30) * 0.05;
    const k = ease(clamp((lt - 3.0) / 0.35));                   // door ... then the camera whips to the boarded window
    brian.root.position.set(HX + 1.0, 0, -5.2); brian.root.rotation.y = lerp(-2.0, 2.2, k);
    brian.arm(0, 2.3, 0.4, 0.2); brian.arm(1, lerp(0.4, 1.8, k), 0.2); brian.head.rotation.y = lerp(1.2, -1.0, k) * (1 - ease(clamp((lt - 4.6) / 0.3)) * 0);
    brian.face({ lid: 0.02, brow: 1, mouth: 0.3 });
    hcam([HX + 0.6, 5.9, 5.6], [HX + lerp(-2.4, 3.6, k), lerp(4.8, 5.6, k), -7.5], 44, lt, 1.2);
    return { overlays: [VOTE(2.0, 3.1)], shake: whip(lt, 3.0, 0.35, 0.2) };
  },
  comment(lt, d) {
    bedroom([brian], { torchI: 0.5 });
    cracks(flick(lt)); brian.root.visible = false;
    const kn = [0, 0.28, 0.56].reduce((a, o) => Math.max(a, clamp(1 - Math.abs(lt - d * 0.4 - o - 0.04) / 0.1)), 0);
    bdoor.handle.rotation.z = -0.4 + Math.sin(lt * 26) * 0.35;                    // handle rattling
    hcam([HX - 1.6, 5.6, 0.4 - lt * 0.25], [HX - 3.0, 4.9, -7.6], 44, lt, 0.9 + kn);
    return { overlays: [VOTE(-9, -9), blackFade(clamp((lt - (d - 0.5)) / 0.4))], shake: kn * (hash(Math.floor(lt * 30)) - 0.5) * 0.25 };
  },
};
const UP = new Set(['choice', 'comment']);
export const SHOTS = Object.fromEntries(Object.entries(S).map(([k, fn]) => [k, (lt, d) => { (UP.has(k) ? capsUp : capsDown)(); return fn(lt, d); }]));
