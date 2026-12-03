import json, numpy as np, soundfile as sf
SR = 48000
import sys, importlib.util
EP = sys.argv[1]; EPD = f'/home/claude/proj/eps/{EP}'
spec = importlib.util.spec_from_file_location('epscript', f'{EPD}/script.py'); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
tl = json.load(open(f'{EPD}/timeline.json'))
dur = tl['duration']
N = int(dur * SR) + SR
rng = np.random.default_rng(3)

voice, vsr = sf.read(f'{EPD}/voice.wav')
# resample 24k -> 48k (linear is fine for speech upsample x2)
x = np.arange(len(voice) * 2) / 2
voice = np.interp(x, np.arange(len(voice)), voice)

def env(n, a=0.005, r=0.1):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / r)

def pop():
    n = int(0.09 * SR); t = np.arange(n) / SR
    f = 900 * np.exp(-t * 25) + 300
    return 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.03)

def hic():
    n = int(0.22 * SR); t = np.arange(n) / SR
    f = 300 + 900 * (t / t[-1]) ** 0.5
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * rng.standard_normal(n)
    return 0.45 * tone * env(n, 0.004, 0.07)

def lowpass(sig, a):
    out = np.zeros_like(sig); y = 0
    for i, s in enumerate(sig):
        y += a * (s - y); out[i] = y
    return out

def whoosh(d=0.7):
    n = int(d * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    # sweep via varying one-pole coefficient
    a = 0.02 + 0.25 * np.sin(np.pi * t / d) ** 2
    out = np.zeros(n); y = 0
    for i in range(n):
        y += a[i] * (noise[i] - y); out[i] = y
    return 0.9 * out * np.sin(np.pi * t / d) ** 1.5

def wind(d):
    n = int(d * SR)
    noise = rng.standard_normal(n)
    out = lowpass(noise, 0.015)
    t = np.arange(n) / SR
    out *= (0.6 + 0.4 * np.sin(t * 1.3)) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4)
    return 1.2 * out

def bell(f, d=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 10)
    return 0.32 * s * env(n, 0.002, 0.45)

def boing():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 220 + 120 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 6)
    return 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.15)

def sob():
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 420 + 80 * np.sin(2 * np.pi * 7 * t)
    return 0.18 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.02, 0.2) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t))

fx = np.zeros(N)
def put(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N: fx[i:j] += g * sig[:j - i]

lines = {l['shot']: l for l in tl['lines']}
def at(shot, frac=None, sec=None):
    l = lines[shot]; d = l['end'] - l['start']
    return l['start'] + (frac * d if frac is not None else sec)

def bonk():
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = 180 * np.exp(-t * 8) + 60
    return 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.08) + 0.15 * rng.standard_normal(n) * env(n, 0.001, 0.01)
def ring(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    gate = (np.sin(2 * np.pi * 16 * t) > 0).astype(float)
    return 0.22 * (np.sin(2 * np.pi * 2200 * t) + 0.5 * np.sin(2 * np.pi * 3300 * t)) * gate * np.minimum(1, (d - t) / 0.05)
def thud():
    n = int(0.3 * SR); t = np.arange(n) / SR
    return 0.8 * (np.sin(2 * np.pi * 70 * t) * env(n, 0.002, 0.09) + 0.3 * lowpass(rng.standard_normal(n), 0.05) * env(n, 0.001, 0.05))
def notif():
    return np.concatenate([bell(1320, 0.18) * 0.7, bell(1760, 0.4) * 0.7])
def glass():
    n = int(0.6 * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(2900, 9), (4100, 12), (5300, 15)])
    return 0.15 * s + 0.2 * rng.standard_normal(n) * env(n, 0.001, 0.03)
def scurry(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    taps = (np.sin(2 * np.pi * 9 * t) > 0.92).astype(float)
    return 0.4 * lowpass(rng.standard_normal(n) * taps, 0.3)
def fan(d=1.5):
    n = int(d * SR); t = np.arange(n) / SR
    return 0.3 * lowpass(rng.standard_normal(n), 0.03) * (0.7 + 0.3 * np.sin(2 * np.pi * 22 * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.2)

KINDS = {'pop': pop, 'hic': hic, 'boing': boing, 'whoosh': lambda: whoosh(0.8), 'whoosh_s': lambda: whoosh(0.45), 'sob': sob,
         'ding': lambda: np.concatenate([bell(660), np.zeros(int(0.42 * SR))])[:int(0.42 * SR)], 'dong': lambda: bell(523, 1.3),
         'bonk': bonk, 'ring': ring, 'thud': thud, 'notif': notif, 'glass': glass, 'scurry': scurry, 'fan': fan}
for cue in S.SFX:
    shot, when, kind = cue[0], cue[1], cue[2]
    g = cue[3] if len(cue) > 3 else 1.0
    if kind == 'wind':
        s0, s1 = when
        put(wind(lines[s1]['end'] - lines[s0]['start']), lines[s0]['start'], g); continue
    # when: float = fraction of the shot, 's0.3' = seconds into the shot
    t = at(shot, sec=float(when[1:])) if isinstance(when, str) else at(shot, frac=when)
    put(KINDS[kind](), t, g)

# simple bouncy background loop: 112 bpm, C - Am - F - G plucks + bass
bpm = getattr(S, 'BPM', 112); beat = 60 / bpm
music = np.zeros(N)
chords = getattr(S, 'CHORDS', [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]])
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(f, d=0.25, g=0.12):
    n = int(d * SR); t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * f * t)) * 0.3 + np.sin(2 * np.pi * f * t)
    return g * s * env(n, 0.003, 0.08)
def bass(f, d=0.4, g=0.22):
    n = int(d * SR); t = np.arange(n) / SR
    return g * np.sin(2 * np.pi * f * t) * env(n, 0.005, 0.2)
nbeats = int(dur / beat) + 1
for b in range(nbeats):
    ch = chords[(b // 4) % 4]
    tb = b * beat
    i = int(tb * SR)
    s = bass(mtof(ch[0] - 24))
    j = min(N, i + len(s)); music[i:j] += s[:j - i]
    for k in range(2):
        note = ch[(b * 2 + k) % 3] + 12
        s = pluck(mtof(note))
        ii = int((tb + k * beat / 2) * SR); jj = min(N, ii + len(s))
        if ii < N: music[ii:jj] += s[:jj - ii]
    # hat
    n = int(0.03 * SR); h = rng.standard_normal(n) * env(n, 0.001, 0.01) * 0.05
    ii = int((tb + beat / 2) * SR); jj = min(N, ii + n)
    if ii < N: music[ii:jj] += h[:jj - ii]

v = np.zeros(N); v[:len(voice)] += voice[:N]
# duck music under voice
venv = lowpass(np.abs(v), 0.0008)
duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
import os
MUSIC_GAIN = float(os.environ.get('MUSIC_GAIN', '0'))
mix = v * 1.0 + fx * 0.9 + music * MUSIC_GAIN * duck
mix = mix[:int(dur * SR)]
# fade end
fade = int(0.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
peak = np.abs(mix).max(); mix = mix / peak * 0.92
sf.write(f'{EPD}/mix.wav', mix.astype(np.float32), SR)
print('ok', dur, peak)
