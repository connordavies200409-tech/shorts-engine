import json, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
EP = sys.argv[1]
EPD = f"/home/claude/proj/eps/{EP}"
import importlib.util
spec = importlib.util.spec_from_file_location("epscript", f"{EPD}/script.py"); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
LINES, HIGHLIGHT = S.LINES, S.HIGHLIGHT

SR = 24000
k = Kokoro("/home/claude/proj/models/kokoro-v1.0.onnx", "/home/claude/proj/models/voices-v1.0.bin")
SPEAK = {"3am": "three A M", "2am": "two A M", "4am": "four A M"}
GAP = getattr(S, "GAP", 0.10)
BLEEP = 0.36

def trim(a, thr=0.012):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a
    s = max(0, idx[0] - int(0.02 * SR)); e = min(len(a), idx[-1] + int(0.05 * SR))
    return a[s:e]

def synth(text, voice, speed):
    t = text
    for a, b in SPEAK.items():
        t = t.replace(a, b)
    a, sr = k.create(t, voice=voice, speed=speed, lang="en-us" if voice[1] == "m" or voice[0] == "a" else "en-gb")
    assert sr == SR
    return trim(a.astype(np.float32))

def words_of(text):
    out = []
    for w in text.split():
        d = re.sub(r"[^\w'?*]", "", w).upper()
        if d:
            out.append(d)
    return out

def bleep(dur):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, np.minimum(t / 0.01, (dur - t) / 0.01))
    return (0.32 * np.sin(2 * np.pi * 1000 * t) * env).astype(np.float32)

audio = []
cur = 0.0
timeline = []
for ln in LINES:
    shot, voice, text = ln[:3]
    pause = ln[3] if len(ln) > 3 else 0.0
    speed = getattr(S, "SPEED", None) or (1.12 if voice.startswith("am") else 1.05)
    spoken = text.replace("F*CK", "fucking")
    a = synth(spoken, voice, speed)
    ws = words_of(spoken)
    wt = np.array([len(re.sub(r"[^A-Z0-9]", "", w)) + 1.6 for w in ws], float)
    dur = len(a) / SR
    span = dur - 0.06
    starts = cur + 0.02 + np.concatenate([[0], np.cumsum(wt)[:-1]]) / wt.sum() * span
    line_words = []
    line_start = cur
    for w, st in zip(ws, starts):
        if w == "FUCKING":
            line_words.append({"w": "F*CKING", "t": round(float(st), 3), "bleep": True})
        else:
            line_words.append({"w": w, "t": round(float(st), 3)})
    audio.append(a); cur += dur
    audio.append(np.zeros(int((GAP + pause) * SR), np.float32)); cur += GAP + pause
    for w in line_words:
        w["hl"] = w["w"].strip("?") in HIGHLIGHT or w["w"] in HIGHLIGHT
        if w.get("bleep"): w["hl"] = False
    timeline.append({"shot": shot, "start": round(line_start, 3), "end": round(cur, 3), "words": line_words, "text": text})

# hold the last shot a bit longer
tail = getattr(S, "TAIL", 1.2)
audio.append(np.zeros(int(tail * SR), np.float32)); cur += tail
timeline[-1]["end"] = round(cur, 3)
for i in range(len(timeline) - 1):
    timeline[i]["end"] = timeline[i + 1]["start"]

full = np.concatenate(audio)
sf.write(f"{EPD}/voice.wav", full, SR)
json.dump({"duration": round(cur, 3), "lines": timeline}, open(f"{EPD}/timeline.json", "w"), indent=1)
print("duration", cur)
for l in timeline:
    print(f'{l["start"]:6.2f}-{l["end"]:6.2f} {l["shot"]:15s} ' + " ".join(w["w"] for w in l["words"]))
