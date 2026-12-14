# Toy-3D comedy shorts engine

Makes 9:16 TikTok shorts in a chunky toy-3D style (word-by-word captions, gag cards,
SFX words), then schedules them through Buffer at fixed evening slots.

## Layout
- `web/engine.js`   – three.js renderer: characters (hero, flatmate, Gary the penguin), sets
                       (kitchen + talking fridge, hallway, Antarctica), props, caption/card overlays.
- `web/episodes/epN.js` – one file per episode: its extra props/sets and a `SHOTS` map
                       (shot name -> function(localTime, duration) that poses the scene and returns overlays).
- `eps/epN/script.py`  – the episode's lines (shot, voice, text), highlight words, SFX cues, BPM, post caption.
- `tts.py EP`          – Kokoro TTS voiceover + word timings -> eps/EP/voice.wav + timeline.json
- `render.py EP stills|shots` – headless Chrome renders stills or per-shot mp4s.
- `mix.py EP`          – voice + synthesized SFX + music loop -> mix.wav
- `build.sh EP`        – render shots, mix, concat -> eps/EP/final.mp4
- `schedule.json`      – posting slots (Europe/London) and the current batch.

## Running
```
pip install --break-system-packages kokoro-onnx soundfile playwright pillow
# models: kokoro-v1.0.onnx + voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx releases -> models/
cd web && npm i three@0.170.0
python3 tts.py ep8 && ./build.sh ep8 stills && python3 sheet.py ep8   # check stills
./build.sh ep8                                                       # full render
```

## Recurring cast and running gags
- **You**: drunk/geeked guy, red eyes, black jumper. Lines are second person ("You get home at 3am...").
- **The fridge**: tired, talks back ("mate, not again"). Keeps a "TIMES THIS WEEK" count.
- **Gary the penguin**: lives in Antarctica, unimpressed, your landlord (rent: 12 fish, due Fridays).
- **Flatmate**: pink jumper and hair bun, always asks the obvious question.
- Swears are spoken naturally by the voice and shown censored as F*CKING in captions (about 1 or 2 per video).

## Episode recipe
1. A relatable drunk/geeked moment. 2. Escalate absurdly in 3-4 beats. 3. A gag card on most beats.
4. A deadpan punchline, ideally a callback (Gary, the fridge). Aim for 20-40 s, 9-15 lines.

## Horror channel (h1, h2, ...)
Same engine, scary tone: episodes are `eps/hN/script.py` + `web/episodes/hN.js`, sharing `web/episodes/hkit.js`
(dark theme, rain/lightning/vignette overlays, dog, sea). Script extras: `SPEED`, `GAP`, an optional 4th
per-line value (extra pause in seconds) and `AMBIENCE = {'drone', 'wind', 'rain', 'root'}` for the baked-in bed
(mix.py keeps the narration on top). Narrator: `af_nicole` (whisper) at SPEED 1.2; aim for 60-65 s.
Real events are told factually and labelled TRUE STORY; legend parts get a LOCAL LEGEND / URBAN LEGEND badge.
Finished videos go to `shorts-media/horror/`.

## Art styles
A script can set `STYLE = "toon" | "clay" | "retro"` (default is the original toy look); `STYLE=... python3 render.py EP stills`
overrides it for a quick comparison. `toon` = cel shading + ink outlines (used for ep15-ep19), `clay` = plasticine bump +
animation on twos, `retro` = 180x320 dithered pixels. Styles only change materials/rendering in `web/engine.js`,
so any episode can be re-rendered in any style. `web/episodes/lounge.js` is a shared sofa + telly set.

## Flat 2D "shadow" style (u1, u2, ...)
A second renderer for the horror channel: `web/flat.js` + `web/flat.html` (pure canvas, no three.js). Dark vector
silhouettes with a thin warm rim light, flat mist, rain, and phrase captions in Oswald Bold (keyword tinted, punch
lines red). A script opts in with `ENGINE = "flat"`; its scenes live in `web/episodes/uN.js`, which exports
`SHOTS` (each `shot(ctx, lt, d, t)` draws the whole frame with the `flat.js` kit) and `RED` (shot names whose
captions are red). Everything else (tts.py, mix.py, build.sh, sheet.py) is shared. A 30 s episode renders in ~25 s.
Finished videos go to `shorts-media/horror/legend_*.mp4`. Aim for 20-40 s, narrator `af_nicole` at SPEED 1.2.

## "Dead Air" zombie series (z1, z2a, z2b, ...): the comments decide
Found-footage zombie-apocalypse serial for the horror channel. Every episode ends on an A/B vote ("comment A or B");
the next episode is the branch the comments picked, so **each follow-up is made twice** (`z2a` = they chose A,
`z2b` = they chose B) and only the winning one gets posted. Scripts set `STYLE = "vhs"` (camcorder post-pass in
`engine.js`: colour bleed, scanlines, noise, REC + `window.VHS_STAMP` timestamp). Other new styles: `noir` (ink + halftone).
- `web/episodes/zkit.js`: the street (`street()`, `horde()`), the house (`bedroom()`, `stairs()`, `kitchen()`), the cast
  (`brian`, `maya`, 18 zombies via Character `skin:`), `hcam()` hand-held camera with the camcorder spotlight,
  and the overlays `choice(A, B, head, tA, tB)`, `chose(letter, text)`, `title()`, `header()`. Captions sit at y=880 and
  move to 770 (`capsUp()`) while the vote boxes are on screen.
- Story so far (the narrator is the unseen person filming; Brian is on camera): day 12, six days in the bedroom, food gone,
  a noise downstairs. Ep 1 vote: A go downstairs / B stay. **2A**: they find Maya raiding the kitchen, she hides her arm,
  the horde followed her; vote: let her stay / send her back out. **2B**: footsteps, a knock, a girl's voice at the
  bedroom door, horde outside; vote: open the door / out the window. Original story: no Walking Dead names or branding.
- 30-35 s each, narrator `af_nicole` SPEED 1.2, `AMBIENCE` drone. A vhs episode takes ~8 min to render; `build.sh`
  re-encodes noisy output to ~6 Mbps (about 25 MB). Finished videos go to `shorts-media/horror/zombie_*.mp4`.
