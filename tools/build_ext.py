"""Server: glas sa GPU stanice (episodes/<ep>/voice/*) -> build/voice.wav + build/props.json za Remotion.
Upotreba: python3 tools/build_ext.py episodes/<ep>
"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cues import FPS, proportional_words, scene_els

LEAD, GAP, TAIL = 0.5, 0.45, 1.6
ep = sys.argv[1]
S = json.load(open(os.path.join(ep, "script.json")))
M = json.load(open(os.path.join(ep, "voice", "manifest.json")))
sr = M["sr"]; out = os.path.join(ep, "build"); os.makedirs(out, exist_ok=True)


def load(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


audio, scenes, warns, t = [np.zeros(int(LEAD * sr), np.float32)], [], [], LEAD
for si, (sc, ms) in enumerate(zip(S["scenes"], M["scenes"])):
    a = load(os.path.join(ep, "voice", ms["file"]))
    t0 = t
    words = []
    for b in ms["beats"]:
        words += proportional_words(b["text"], t0 + b["start"], t0 + b["end"])
    audio.append(a); t += len(a) / sr
    speech_end = t
    gap = GAP + sc.get("hold", 0.0)
    audio.append(np.zeros(int(gap * sr), np.float32)); t += gap
    scenes.append({"start": round(t0 * FPS) if si else 0, "end": round(t * FPS), "label": sc.get("label"),
                   "chapter": sc.get("chapter"), "layout": sc.get("layout", "col"),
                   "els": scene_els(sc, words, t0, si, warns), "speechEnd": round(speech_end * FPS)})
audio.append(np.zeros(int(TAIL * sr), np.float32)); t += TAIL
scenes[-1]["end"] = round(t * FPS)
wav = np.concatenate(audio).astype(np.float32)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
                os.path.join(out, "voice.wav")], input=wav.tobytes(), check=True)
hop = sr // FPS
nfr = len(wav) // hop
rms = np.sqrt(np.mean(wav[: nfr * hop].reshape(nfr, hop) ** 2, axis=1))
ref = np.percentile(rms[rms > 1e-4], 95) if (rms > 1e-4).any() else 1.0
amp = np.convolve(np.clip(rms / ref, 0, 1), [0.25, 0.5, 0.25], mode="same")
json.dump({"tl": {"fps": FPS, "durationInFrames": round(t * FPS), "title": S.get("title"), "scenes": scenes,
                  "amp": [round(float(x), 2) for x in amp]}},
          open(os.path.join(out, "props.json"), "w"))
print(f"glas: {t / 60:.1f} min, scena: {len(scenes)}, upozorenja: {len(warns)}")
for w in warns:
    print("  !", w)
