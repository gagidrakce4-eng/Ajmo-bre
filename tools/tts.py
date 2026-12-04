"""REZERVA bez grafičke kartice: Kokoro glas na serveru, isti format kao GPU stanica.
Upotreba: python tools/tts.py episodes/<ep>   (pa onda: python3 tools/build_ext.py episodes/<ep>)
"""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro import KPipeline

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from textsplit import split_beats

SR = 24000
ep = sys.argv[1]
S = json.load(open(os.path.join(ep, "script.json")))
voice, speed = S.get("kokoro_voice", "am_fenrir"), S.get("speed", 1.0)
pipe = KPipeline(lang_code="a")
vd = os.path.join(ep, "voice"); os.makedirs(vd, exist_ok=True)
man = {"sr": SR, "scenes": []}
for si, sc in enumerate(S["scenes"]):
    parts, beats, t = [], [], 0.0
    for b in split_beats(sc["say"]):
        if b["pre"]:
            parts.append(np.zeros(int(b["pre"] * SR), np.float32)); t += b["pre"]
        sp = speed * (0.88 if b["emph"] else 1.0)
        w = np.concatenate([r.audio.numpy() for r in pipe(b["text"], voice=voice, speed=sp)]).astype(np.float32)
        beats.append({"text": b["text"], "start": round(t, 3), "end": round(t + len(w) / SR, 3)})
        parts.append(w); t += len(w) / SR
        parts.append(np.zeros(int(b["post"] * SR), np.float32)); t += b["post"]
    fn = f"scene_{si:03d}.flac"
    sf.write(os.path.join(vd, fn), np.concatenate(parts), SR)
    man["scenes"].append({"file": fn, "dur": round(t, 3), "beats": beats})
json.dump(man, open(os.path.join(vd, "manifest.json"), "w"), indent=1)
json.dump({"device": "kokoro-cpu"}, open(os.path.join(vd, "done.json"), "w"))
print("kokoro glas gotov:", sum(s["dur"] for s in man["scenes"]) / 60, "min")
