// Art-style preview for the zombie series (not an episode): the street from zkit.js, rendered with STYLE=noir|vhs|retro|toy.
import * as E from '../engine.js';
import { ZX, brian, street, horde, lampFlicker, choice, capsUp } from './zkit.js';
const { STYLE, cam } = E;
window.THEME.capY = 5000;                 // no word captions on the preview
export const SHOTS = {
  street(lt, d) {
    street([brian]); horde(lt); lampFlicker(lt);
    brian.root.position.set(ZX - 2.7, 0, 0.5); brian.root.rotation.y = Math.PI - 0.12;
    brian.arm(0, 2.3, 0.5, 0.2); brian.arm(1, 0.2, 0.15); brian.head.rotation.y = 0.25;
    brian.face({ lid: 0.1, brow: 0.8, mouth: 0.2 });
    const sh = STYLE === 'vhs' ? Math.sin(lt * 9) * 0.12 : 0;
    cam([ZX + 1.2 + sh, 11.5 + Math.sin(lt * 7) * (STYLE === 'vhs' ? 0.08 : 0), 21.5], [ZX + 0.2, 4.4, -14], 46);
    return { overlays: [choice('RUN FOR THE CAR', 'HIDE IN THE SHOP', 'EPISODE 1  ·  DAY 12', -9, -9)] };
  },
};
