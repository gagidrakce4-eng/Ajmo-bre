"""Brzi lokalni glas (Chatterbox, fp16, mala kartica) za kratke probe.
Upotreba: C:\\pmv\\cb\\Scripts\\python.exe tools/say_local.py out_dir "Recenica jedan." "Recenica dva."
Izlaz: out_dir/voice.wav + out_dir/beats.json (vreme svake rečenice).
Bez posebnog naglaska na kratke reči (zvuče loše) - sve rečenice istim tonom.
"""
import json, os, sys
import numpy as np, torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out, lines = sys.argv[1], sys.argv[2:]
os.makedirs(out, exist_ok=True)
m = ChatterboxTTS.from_pretrained(device="cuda")
m.prepare_conditionals(os.path.join(ROOT, "voice", "ref_voice.flac"), exaggeration=0.5)
m.t3.half()
for k, v in list(vars(m.conds.t3).items()):
    if torch.is_tensor(v) and v.is_floating_point():
        setattr(m.conds.t3, k, v.half())
torch.manual_seed(1234)
sr = m.sr
parts, beats, t = [np.zeros(int(0.15 * sr), np.float32)], [], 0.15
for s in lines:
    w = m.generate(s, exaggeration=0.5, cfg_weight=0.5).squeeze(0).float().cpu().numpy()
    idx = np.where(np.abs(w) > 0.012)[0]
    if len(idx):
        w = w[max(0, idx[0] - int(0.05 * sr)): idx[-1] + int(0.08 * sr)]
    beats.append({"text": s, "start": round(t, 3), "end": round(t + len(w) / sr, 3)})
    parts += [w, np.zeros(int(0.35 * sr), np.float32)]; t += len(w) / sr + 0.35
audio = np.concatenate(parts)
ta.save(os.path.join(out, "voice.wav"), torch.from_numpy(audio).unsqueeze(0), sr)
json.dump({"sr": sr, "dur": round(len(audio) / sr, 3), "beats": beats}, open(os.path.join(out, "beats.json"), "w"), indent=1)
print("OK", round(len(audio) / sr, 2), "s")
