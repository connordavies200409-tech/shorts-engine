// DEAD AIR, episode 2A (the comments chose "go downstairs"): the girl in the kitchen. Vote: let her stay / send her back out.
import * as E from '../engine.js';
import { ZX, HX, SX, KX, brian, maya, bedroom, stairs, kitchen, street, horde, lampFlicker, hcam, whip, choice, chose, header, capsUp, capsDown, glowAt, blackFade } from './zkit.js';
const { clamp, lerp, ease, easeOut, hash } = E;
const HEAD = 'EPISODE 2  ·  DAY 12';
const VOTE = (tA, tB) => choice('LET HER STAY', 'SEND HER BACK OUT', HEAD, tA, tB);
const flick = lt => 0.75 + 0.25 * Math.sin(lt * 23) * Math.sin(lt * 5);

const S = {
  recap(lt, d) {
    bedroom([brian], { barricade: false, open: 1.25 });
    const p = clamp(lt / d);                                    // Brian goes first, out onto the landing
    brian.root.position.set(HX - 3.2, 0, lerp(-4.6, -7.4, p)); brian.root.rotation.y = Math.PI - 0.1;
    brian.walk(lt, 0.9, 0.3); brian.arm(0, 2.3, 0.4, 0.2); brian.head.rotation.y = lt < 0.9 ? 0.9 : 0;
    brian.face({ lid: 0.1, brow: 0.6, mouth: 0.15 });
    hcam([HX - 1.6, 5.9, 6.6 - lt * 0.5], [HX - 3.3, 4.9, -8], 44, lt, 1.2);
    return { overlays: [header(HEAD), chose('A', 'GO DOWNSTAIRS', 0.15, d - 0.1)] };
  },
  stairs(lt, d) {
    stairs([brian]);
    const z = lerp(-3.4, -6.4, clamp(lt / d)), bob = Math.abs(Math.sin(lt * 4.2)) * 0.22;
    brian.root.position.set(SX - 0.4, 7.5 + (z - 0.5) * 0.75, z); brian.root.rotation.y = Math.PI;
    brian.walk(lt, 0.7, 0.3); brian.arm(0, 2.3, 0.4, 0.2); brian.face({ lid: 0.1, brow: 0.6 });
    glowAt(SX - 6, 3.4, -15.5, 36 * flick(lt));
    hcam([SX + 0.5, 13.4 + bob * 0.6, 5.4 - lt * 0.5], [SX - 0.3, 3.4, -10], 46, lt, 1.3);
    return { overlays: [header(HEAD)] };
  },
  kitchen(lt, d) {
    stairs([maya], { torchI: 0.5 });                      // bottom of the stairs: light and a shape moving in the kitchen doorway
    brian.root.position.set(SX - 0.7, 0, -12.0); brian.root.rotation.y = Math.PI + 0.6;
    brian.arm(0, 2.4, 0.4, 0.2); brian.arm(1, 0.5, 0.2); brian.face({ lid: 0.05, brow: 0.8 });
    maya.root.position.set(SX - 4.9 + Math.sin(lt * 1.6) * 0.7, 0, -18.6 + Math.sin(lt * 1.6) * 0.8); maya.root.rotation.y = -Math.PI / 2 + Math.sin(lt * 1.6) * 0.5;
    maya.walk(lt, 0.8, 0.25); maya.arm(0, 2.4, 0.2); maya.arm(1, 2.2, 0.2);
    glowAt(SX - 6.0 + Math.sin(lt * 1.6) * 0.8, 4.6, -15.6, 70 * flick(lt));
    hcam([SX + 1.2, 8.5 - lt * 0.2, -5.0 - lt * 0.25], [SX - 3.5, 3.9, -15.5], 46, lt, 1.1);
    return { overlays: [header(HEAD)] };
  },
  girl(lt, d) {
    kitchen([maya]);
    const k = ease(clamp((lt - 0.45) / 0.3));                   // she spins round on "girl", hands up
    maya.root.position.set(KX - 2.5, 0, -2.4); maya.root.rotation.y = lerp(Math.PI, 0.1, k);
    maya.arm(0, lerp(2.5, 2.9, k), lerp(0.15, 0.7, k)); maya.arm(1, lerp(2.6, 2.9, k), lerp(0.15, 0.7, k));
    maya.face({ lid: 0.02, brow: 1, mouth: 0.6 * k + 0.1 });
    hcam([KX - 1.2, 5.9, 8.2 - lt * 0.3], [KX - 2.5, 5.6, -4], 44, lt, 1.3);
    return { overlays: [header(HEAD)], shake: whip(lt, 0.45, 0.3, 0.18) };
  },
  name(lt, d) {
    kitchen([maya]);
    maya.root.position.set(KX - 2.5, 0, -2.4); maya.root.rotation.y = 0.1;
    maya.arm(0, 2.9, 0.7); maya.arm(1, 2.9, 0.7); maya.head.rotation.y = Math.sin(lt * 2.2) * 0.12;
    maya.face({ lid: 0.1, brow: 0.9, look: [Math.sin(lt * 3) * 0.4, 0] }); maya.talk(lt, 10, 0.8);
    hcam([KX - 1.9, 5.7, 5.0 - lt * 0.15], [KX - 2.5, 5.3, -2.4], 44, lt, 0.9);
    return { overlays: [header(HEAD)] };
  },
  sleeve(lt, d) {
    kitchen([maya]);
    maya.root.position.set(KX - 2.5, 0, -2.4); maya.root.rotation.y = -0.35;
    const tug = Math.max(0, Math.sin(lt * 5)) * 0.12;
    maya.arm(1, 0.9, 0.1); maya.arm(0, 1.25 + tug, -0.8, 0.3);   // right hand keeps tugging the left sleeve down
    maya.face({ lid: 0.15, brow: 0.7, look: [0.7, -0.3] }); maya.head.rotation.y = 0.5;
    hcam([KX - 0.2, 5.4, 6.8 - lt * 0.3], [KX - 2.1, 4.75, -2.4], 40, lt, 0.9);
    return { overlays: [header(HEAD)] };
  },
  outside(lt, d) {
    street([], ['slats'], 0.9); horde(lt, { pack: 0.5, adv: 9, speed: 0.9, xs: 1.15, face: -0.45 }); lampFlicker(lt);
    hcam([ZX - 10.5, 6.0, 12.5], [ZX - 2.0, 4.6, -6], 46, lt, 0.9);
    return { overlays: [header(HEAD)] };
  },
  choice(lt, d) {
    kitchen([brian, maya]);
    brian.root.position.set(KX + 1.0, 0, 0.6); brian.root.rotation.y = Math.PI + 0.75;
    brian.arm(0, 2.3, 0.4, 0.2); brian.arm(1, 0.3, 0.15);
    const k = ease(clamp((lt - 3.1) / 0.4));
    brian.head.rotation.y = lerp(0, -2.0, k); brian.face({ lid: 0.1, brow: 0.5, mouth: 0.2 });   // he looks back at the camera: well?
    maya.root.position.set(KX - 2.7, 0, -2.4); maya.root.rotation.y = 0.5;
    maya.arm(0, 2.9, 0.7); maya.arm(1, 2.9, 0.7); maya.face({ lid: 0.05, brow: 1, mouth: 0.3, look: [0.5, 0] });
    hcam([KX + 0.6, 6.0, 10.2 - lt * 0.12], [KX - 0.8, 5.3, -2], 44, lt);
    return { overlays: [VOTE(2.0, 3.1)] };
  },
  comment(lt, d) {
    stairs([], { torchI: 0.6, glow: 0 });                        // the boarded-up front door: something is knocking on it
    const kn = [0, 0.28, 0.56].reduce((a, o) => Math.max(a, clamp(1 - Math.abs(lt - d * 0.4 - o - 0.04) / 0.1)), 0);
    hcam([SX - 0.1, 5.4, -14.8 - lt * 0.5], [SX, 4.2, -28], 44, lt, 1.0 + kn);
    return { overlays: [VOTE(-9, -9), blackFade(clamp((lt - (d - 0.5)) / 0.4))], shake: kn * (hash(Math.floor(lt * 30)) - 0.5) * 0.3 };
  },
};
const UP = new Set(['choice', 'comment']);
export const SHOTS = Object.fromEntries(Object.entries(S).map(([k, fn]) => [k, (lt, d) => { (UP.has(k) ? capsUp : capsDown)(); return fn(lt, d); }]));
