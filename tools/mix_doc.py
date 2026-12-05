"""Miks za dokumentarac: glas (obrada) + muzika u petlji (tiho, duck ispod glasa) + efekti iz sfx.json -> -14 LUFS, spaja sa videom.
Upotreba: python tools/mix_doc.py <build_dir> <music.wav> <video.mp4> <final.mp4>"""
import json, os, subprocess, sys
import numpy as np
SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
b, music, video, final = sys.argv[1:5]
X = json.load(open(os.path.join(b, "sfx.json")))
def ff(*a): subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *a], check=True)
def load(p, ch=2):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()
vp = os.path.join(b, "voice_proc.wav")
ff("-i", os.path.join(b, "voice.wav"), "-af", "highpass=f=70,equalizer=f=160:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=2,"
   "acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=2.5,deesser=i=0.35,aresample=48000", "-ac", "1", vp)
v = load(vp, 1)[:, 0]
n = int(X["dur"] * SR) + SR
v = np.pad(v, (0, max(0, n - len(v))))[:n]
mix = np.repeat(v[:, None], 2, axis=1)
# muzika: petlja, -24 dB ispod glasa, malo jača u pauzama
m = load(music); reps = n // len(m) + 1; m = np.tile(m, (reps, 1))[:n]
env = np.abs(v); k = int(0.4 * SR); c = np.cumsum(np.concatenate([[0], env])); sm = (c[k:] - c[:-k]) / k; sm = np.pad(sm, (k // 2, n - len(sm) - k // 2), mode="edge")
duck = np.clip(1.0 - sm * 6, 0.55, 1.0)
fade = np.minimum(1, np.arange(n) / (2 * SR)) * np.minimum(1, (n - np.arange(n)) / (3 * SR))
# tišina pre otkrića: muzika nestaje ~0.8 s pre udara poglavlja, pa se vraća posle udara
dip = np.ones(n, np.float32)
for e in X["sfx"]:
    if e["k"] == "chapter":
        t = int(e["t"] * SR)
        for a, z, v0, v1 in ((t - int(1.1 * SR), t - int(0.8 * SR), 1, 0.08), (t - int(0.8 * SR), t, 0.08, 0.08), (t, t + int(1.5 * SR), 0.08, 1)):
            a, z = max(0, a), min(n, z)
            if z > a: dip[a:z] = np.minimum(dip[a:z], np.linspace(v0, v1, z - a))
mix += m * (0.11 * duck * fade * dip)[:, None]
# tihi "room tone" (-55 dB) da glas ne zvuči sterilno
rng = np.random.default_rng(3); rt = rng.standard_normal(n).astype(np.float32)
k2 = 24; c2 = np.cumsum(np.concatenate([[0], rt])); rt = (c2[k2:] - c2[:-k2]) / k2; rt = np.pad(rt, (0, n - len(rt)))
mix += (rt / (np.abs(rt).max() + 1e-9) * 10 ** (-55 / 20))[:, None]
S = lambda c, f: os.path.join(ROOT, "assets_sfx", c, f + ".wav")
LIB = {"whoosh": (S("whooshes", "whoosh-fast-soft"), 0.11), "pen": (S("writing-and-drawing", "writing-pen-draw"), 0.3),
       "riser": (S("risers-and-fallers", "riser-1s-soft"), 0.16), "marker": (S("writing-and-drawing", "writing-marker-draw"), 0.35),
       "stat": (S("impacts", "impact-deep-soft"), 0.33), "hit": (S("booms-and-bass", "boom-hit-soft"), 0.22),
       "chapter": (S("cinematic-hits", "cinematic-drum-big"), 0.30), "stamp": (S("impacts", "impact-heavy-firm"), 0.35),
       "pop": (S("pops", "pop-small-in"), 0.22), "swipe": (S("swipes", "swipe-fast-soft"), 0.16), "tick": (S("data", "data-tick"), 0.18),
       "flip": (S("appear-and-vanish", "appear-flip-quick"), 0.16)}
X["sfx"] += [{"t": max(0, e["t"] - 1.0), "k": "riser"} for e in X["sfx"] if e["k"] == "chapter"]   # vrh risera na udaru
cache = {}
last = {}
for e in sorted(X["sfx"], key=lambda e: e["t"]):
    if e["t"] - last.get(e["k"], -9) < 0.6: continue
    last[e["k"]] = e["t"]
    p, g = LIB[e["k"]]
    if p not in cache: cache[p] = load(p)
    s = cache[p]; i = int(e["t"] * SR)
    if i >= n: continue
    j = min(n, i + len(s)); mix[i:j] += s[:j - i] * g
out = os.path.join(b, "mix_raw.wav")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", out], input=mix.astype(np.float32).tobytes(), check=True)
ff("-i", video, "-i", out, "-filter_complex", "[1:a]loudnorm=I=-14:TP=-1.2:LRA=11[a]", "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", final)
print("OK", final)
