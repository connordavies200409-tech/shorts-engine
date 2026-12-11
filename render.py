import base64, json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

PROJ = "/home/claude/proj"
EP = sys.argv[1]
EPD = f"{PROJ}/eps/{EP}"
TL = json.load(open(f"{EPD}/timeline.json"))
# art style: env STYLE overrides the script's STYLE (default 'toy')
import importlib.util
_spec = importlib.util.spec_from_file_location("epscript", f"{EPD}/script.py"); _S = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_S)
STYLE = os.environ.get("STYLE") or getattr(_S, "STYLE", "toy")
FPS = 30

def open_page(p):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True,
                          args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 720, "height": 1280})
    pg.on("console", lambda m: print("console:", m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: print("pageerror:", e))
    page = "flat.html" if getattr(_S, "ENGINE", "") == "flat" else "index.html"   # ENGINE = "flat": the 2D shadow style
    pg.goto(f"http://127.0.0.1:8765/{page}?ep={EP}&style={STYLE}")
    pg.wait_for_function("window.loaded === true", timeout=60000)
    pg.evaluate("tl => window.setTimeline(tl)", TL)
    pg.evaluate("window.ready()")
    return b, pg

def grab(pg, t):
    d = pg.evaluate(f"window.frame({t})")
    return base64.b64decode(d.split(",", 1)[1])

if __name__ == "__main__":
    mode = sys.argv[2]
    with sync_playwright() as p:
        b, pg = open_page(p)
        if mode == "stills":
            os.makedirs(f"{EPD}/stills", exist_ok=True)
            only = sys.argv[3].split(",") if len(sys.argv) > 3 else None
            for l in TL["lines"]:
                if only and l["shot"] not in only: continue
                t = l["start"] + (l["end"] - l["start"]) * 0.7
                open(f"{EPD}/stills/{l['shot']}.jpg", "wb").write(grab(pg, t))
            print("ok")
        elif mode == "shots":
            os.makedirs(f"{EPD}/shots", exist_ok=True)
            total = TL["duration"]
            nframes = int(round(total * FPS))
            only = sys.argv[3].split(",") if len(sys.argv) > 3 else None
            # frame ranges per line
            for i, l in enumerate(TL["lines"]):
                f0 = int(round(l["start"] * FPS)); f1 = int(round(l["end"] * FPS)) if i < len(TL["lines"]) - 1 else nframes
                name = f"{EPD}/shots/{i:02d}_{l['shot']}"
                if only and l["shot"] not in only: continue
                tmp = name + ".tmp.mp4"
                ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                                       "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS), tmp], stdin=subprocess.PIPE)
                t0 = time.time()
                for f in range(f0, f1):
                    ff.stdin.write(grab(pg, (f + 0.5) / FPS))
                ff.stdin.close(); rc = ff.wait()
                if rc == 0: os.replace(tmp, name + ".mp4")
                print(f"{name} frames={f1-f0} {time.time()-t0:.1f}s", flush=True)
        b.close()

