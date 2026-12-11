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
