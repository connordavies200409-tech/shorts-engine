// DEAD AIR, episode 1: day twelve, the noise downstairs. Ends on the vote: go downstairs / stay.
import * as E from '../engine.js';
import { ZX, HX, SX, brian, bedroom, stairs, street, horde, lampFlicker, hcam, whip, choice, title, header, capsUp, capsDown, dresser, glowAt, blackFade } from './zkit.js';
const { clamp, lerp, ease, easeOut, hash } = E;
const HEAD = 'EPISODE 1  ·  DAY 12';
const VOTE = (tA, tB) => choice('GO DOWNSTAIRS', 'STAY WHERE HE IS', HEAD, tA, tB);

const S = {
  intro(lt, d) {
    bedroom();
    const k = ease(clamp((lt - 2.2) / 0.5));                    // he turns from the window when he's introduced
    brian.root.position.set(HX + 3.3, 0, -5.4); brian.root.rotation.y = lerp(Math.PI - 0.5, 0.15, k);
    brian.arm(0, 0.3, 0.12); brian.arm(1, lerp(1.9, 0.2, k), 0.2); brian.head.rotation.y = lerp(0.2, -0.15, k);
    brian.face({ lid: 0.25, brow: 0.5, mouth: 0.12, look: [-0.3 * k, 0] });
    hcam([HX + 1.2, 5.9, 3.4 - lt * 0.15], [HX + 3.2, 5.9, -5.6], 44, lt);
    return { overlays: [header(HEAD), title('DEAD AIR', 'EPISODE 1  ·  YOU DECIDE', 0.1, 2.3)] };
  },
  food(lt, d) {
    bedroom();
    brian.root.visible = false;
    const k = ease(clamp((lt - d * 0.42) / (d * 0.22)));        // tilt from the tally marks down to the empty tins
    hcam([HX + 0.9, lerp(5.3, 4.6, k), lerp(0.5, 0.2, k)], [HX + lerp(0.3, 1.0, k), lerp(5.0, 0.2, k), lerp(-8, -5.2, k)], 44, lt, 0.8);
    return { overlays: [header(HEAD)] };
  },
  window(lt, d) {
    street([], ['slats']); horde(lt + 3, { pack: 0.9 }); lampFlicker(lt);
    hcam([ZX - 12.5, 15, 9], [ZX + 0.5, 1, -15], 46, lt, 0.7);
    return { overlays: [header(HEAD)] };
  },
  noise(lt, d) {
    bedroom();
    const hit = 2.3, k = ease(clamp((lt - hit - 0.25) / 0.3));  // thud at 'something': he looks, then the camera whips to the door
    brian.root.position.set(HX + 3.3, 0, -5.2); brian.root.rotation.y = 0.1;
    brian.arm(0, 0.3 + clamp((lt - hit) / 0.2) * 0.9, 0.15); brian.arm(1, 0.2, 0.15);
    brian.head.rotation.y = lt > hit ? -1.0 : 0; brian.face({ lid: lt > hit ? 0.02 : 0.3, brow: lt > hit ? 1 : 0.3, mouth: lt > hit ? 0.5 : 0.12 });
    hcam([HX + 0.6, 5.7, 4.6], [HX + lerp(3.2, -3.4, k), lerp(5.4, 3.9, k), lerp(-5.2, -7.2, k)], 44, lt, lt > hit ? 1.6 : 1);
    return { overlays: [header(HEAD)], shake: whip(lt, hit, 0.3, 0.25) };
  },
  not_them(lt, d) {
    bedroom();                                                  // ear to the floorboards
    brian.root.position.set(HX - 0.6, 1.05, -7.0); brian.root.rotation.set(Math.PI / 2, 0, 0);
    brian.head.rotation.y = 1.45; brian.arm(0, 2.9, 0.5); brian.arm(1, 2.9, 0.5);
    brian.face({ lid: 0.05, brow: 0.9, mouth: 0.2, look: [0, Math.sin(lt * 3) * 0.5] });
    hcam([HX + 4.6 - lt * 0.15, 2.3, 1.4], [HX - 0.6, 1.2, -2.3], 44, lt, 0.7);
    return { overlays: [header(HEAD)] };
  },
  landing(lt, d) {
    bedroom();
    brian.root.position.set(HX - 0.4, 0, -5.6); brian.root.rotation.y = -1.9;
    brian.head.rotation.y = 1.3; brian.arm(0, 2.3, 0.4, 0.2); brian.arm(1, 1.1, 0.1);
    brian.head.rotation.x = Math.sin(lt * 5) * 0.08; brian.face({ lid: 0.1, brow: -0.3, mouth: 0.25, look: [0.5, 0] });
    hcam([HX + 1.6, 5.8, 3.8], [HX - 1.6, 4.9, -6.6], 44, lt);
    return { overlays: [header(HEAD)] };
  },
  me(lt, d) {
    bedroom();
    brian.root.position.set(HX - 0.4, 0, -5.6); brian.root.rotation.y = 0.25;
    brian.arm(0, 0.4, 0.15); brian.arm(1, 0.2, 0.15);
    brian.head.rotation.y = Math.sin(lt * 4.5) * 0.22; brian.face({ lid: 0.3, brow: -0.6, mouth: 0.1, frown: true });
    hcam([HX + 0.5, 5.2, 2.0 - lt * 0.2], [HX - 0.4, 5.5, -5.6], 44, lt, 0.9);
    return { overlays: [header(HEAD)] };
  },
  choice(lt, d) {
    bedroom([brian], { barricade: false, open: 0.75 });         // dresser dragged aside, door ajar, nothing but dark beyond
    const k = ease(clamp((lt - 3.2) / 0.5));
    brian.root.position.set(HX + 0.1, 0, -5.8); brian.root.rotation.y = lerp(-2.0, -0.4, k);
    brian.head.rotation.y = lerp(0.3, 0.25, k); brian.arm(0, 2.3, 0.4, 0.2); brian.arm(1, 0.2, 0.15);
    brian.face({ lid: 0.1, brow: 0.6, mouth: 0.2, look: [0.3 * k, 0] });
    hcam([HX + 0.4, 5.9, 5.8 - lt * 0.12], [HX - 1.5, 4.9, -7], 44, lt);
    return { overlays: [VOTE(2.2, 3.3)] };
  },
  comment(lt, d) {
    stairs([]);                                                 // the top of the stairs: something with a light is moving down there
    const f = 0.75 + 0.25 * Math.sin(lt * 23) * Math.sin(lt * 5);
    const cross = clamp(1 - Math.abs(lt - d * 0.5) / 0.35);     // a shadow crosses the doorway on the thud
    glowAt(SX - 6 + Math.sin(lt * 1.3) * 1.5, 3.4, -15.5 + Math.cos(lt * 0.9) * 1.2, 34 * f * (1 - cross * 0.92));
    hcam([SX + 0.2, 13.0, 3.2 - lt * 0.1], [SX - 0.6, 2.6, -13], 46, lt, 0.9);
    return { overlays: [VOTE(-9, -9), blackFade(clamp((lt - (d - 0.5)) / 0.4))] };
  },
};
const UP = new Set(['choice', 'comment']);
export const SHOTS = Object.fromEntries(Object.entries(S).map(([k, fn]) => [k, (lt, d) => { (UP.has(k) ? capsUp : capsDown)(); return fn(lt, d); }]));
