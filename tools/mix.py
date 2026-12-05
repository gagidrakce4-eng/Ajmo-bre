"""Glas + zvučni efekti + muzika -> finalni zvuk (-14 LUFS) i spajanje sa videom.

Upotreba: python3 tools/mix.py <build_dir> <music.wav> [video.mp4 final.mp4]
"""
import json, os, re, subprocess, sys
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX = os.path.join(ROOT, "assets_sfx")
KEN = "/home/user/calinou/kenney-interface-sounds"
b, music = sys.argv[1], sys.argv[2]
P = json.load(open(os.path.join(b, "props.json")))["tl"]
FPS = P["fps"]


def ff(*a):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *a], check=True)


def load(path, ch=2):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()


# 1) obrada glasa: čišćenje, toplina, prisutnost, kompresija, de-esser
vp = os.path.join(b, "voice_proc.wav")
ff("-i", os.path.join(b, "voice.wav"), "-af",
   "highpass=f=75,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=7500:t=q:w=1:g=-1.5,"
   "acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=3,deesser=i=0.4,aresample=48000", "-ac", "1", vp)
voice = load(vp, 1)[:, 0]
n = len(voice)
mix = np.zeros((n, 2), np.float32)
mix += voice[:, None]

# 2) zvučni efekti po tipu elementa
S = lambda cat, name: os.path.join(SFX, cat, name + ".wav")
MAP = {
    "headline": [(0, S("swishes-and-zips", "zip-in-soft"), -9)],
    "quote": [(0, S("whooshes", "whoosh-fast-soft"), -11)],
    "note": [(0, S("swishes-and-zips", "swish-soft"), -12)],
    "stamp": [(2, S("impacts", "impact-medium-firm"), -6)],
    "timeline": [(0, S("whooshes", "whoosh-fast-soft"), -12)],
    "bars": [(2, S("data", "data-bar-grow"), -12)],
    "stat": [(0, S("data", "data-countup-short"), -13), (28, S("data", "data-number-land"), -9)],
    "checklist": [(0, S("swishes-and-zips", "swish-soft"), -12)],
    "title": [(0, S("whooshes", "whoosh-medium-soft"), -13)],
    "mascot": [(3, S("pops", "pop-medium-in"), -8)],
    "punch": [(0, S("impacts", "impact-heavy-hard"), -7)],
    "icons": [(0, S("pops", "pop-small-in"), -11)],
}
ev = []
for si, sc in enumerate(P["scenes"]):
    if si and sc["els"]:
        ev.append((sc["start"], S("swishes-and-zips", "swish-soft"), -16))
    for e in sc["els"]:
        for off, path, g in MAP.get(e["t"], []):
            ev.append((e["at"] + off, path, g))
        if e.get("hlAt") is not None:
            ev.append((e["hlAt"], S("writing-and-drawing", "writing-highlighter"), -15))
        for it in e.get("items") or []:
            if it.get("at") is None:
                continue
            if e["t"] == "timeline":
                ev.append((it["at"], S("interface", "click-tap-medium"), -10))
            elif e["t"] == "icons":
                ev.append((it["at"], S("pops", "pop-medium-in"), -12))
            elif e["t"] == "checklist":
                ok = it.get("ok")
                ev.append((it["at"], S("interface", "click-toggle-on-soft" if ok else "click-toggle-off-medium"), -8))
ev.sort()
cache, last = {}, -1e9
for fr, path, g in ev:
    t = fr / FPS
    if t - last < 0.07 or not os.path.exists(path):
        continue
    last = t
    if path not in cache:
        cache[path] = load(path)
    s = cache[path] * (10 ** (g / 20))
    i = int(t * SR)
    j = min(n, i + len(s))
    if i < n:
        mix[i:j] += s[: j - i]

# 3) muzika: ponavljanje do kraja, fade, blagi "ducking" ispod glasa
m = load(music)
reps = int(np.ceil(n / len(m)))
m = np.tile(m, (reps, 1))[:n]
def movavg(x, k):  # brzi pokretni prosek (kumulativna suma) umesto spore np.convolve
    c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)])
    h = k // 2
    i = np.clip(np.arange(len(x)) - h, 0, len(x)); j = np.clip(np.arange(len(x)) + k - h, 0, len(x))
    return ((c[j] - c[i]) / k).astype(np.float32)


env = movavg(np.abs(voice), int(0.25 * SR))
active = (env > 0.02).astype(np.float32)
k = int(0.6 * SR)
active = movavg(active, k)
duck = 1 - 0.35 * active
fade = np.minimum(1, np.arange(n) / (2.5 * SR)) * np.minimum(1, (n - np.arange(n)) / (3.5 * SR))
vr = np.sqrt(np.mean(voice[voice != 0] ** 2)) + 1e-9
mr = np.sqrt(np.mean(m ** 2)) + 1e-9
mix += m * (vr / mr * 10 ** (-19 / 20)) * (duck * fade)[:, None]

# 4) glasnoća: dva prolaza loudnorm do -14 LUFS (YouTube standard)
raw = os.path.join(b, "mix_raw.wav")
ff("-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", raw) if False else None
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", raw],
               input=mix.astype(np.float32).tobytes(), check=True)
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
J = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", meas, re.S).group(0))
final_audio = os.path.join(b, "mix.wav")
ff("-i", raw, "-af", f"loudnorm=I=-14:TP=-1.5:LRA=9:measured_I={J['input_i']}:measured_TP={J['input_tp']}:"
   f"measured_LRA={J['input_lra']}:measured_thresh={J['input_thresh']}:offset={J['target_offset']}:linear=true,aresample=48000",
   "-ar", "48000", final_audio)
print("zvuk:", final_audio, f"({len(ev)} efekata)")

if len(sys.argv) > 4:
    ff("-i", sys.argv[3], "-i", final_audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
       "-movflags", "+faststart", "-shortest", sys.argv[4])
    print("video:", sys.argv[4])
