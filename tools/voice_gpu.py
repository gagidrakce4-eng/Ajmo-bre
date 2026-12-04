"""GLASOVNA STANICA (radi na korisnikovom PC-u sa NVIDIA karticom).

Za svaku epizodu koja ima episodes/<ep>/script.json a nema episodes/<ep>/voice/done.json:
generiše glas (Chatterbox, glas br. 4) po scenama i taktovima, i upisuje:
  episodes/<ep>/voice/scene_000.flac ...  +  episodes/<ep>/voice/manifest.json  +  done.json
Pokreće se iz glas.bat (koji radi git pull / push u petlji).
"""
import glob, json, os, sys, time
import numpy as np
import torch, torchaudio as ta

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from textsplit import split_beats

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(ROOT, "voice", "ref_voice.flac")
EXAG, CFG = 0.55, 0.5          # podešavanja glasa br. 4


def trim(wav, sr, thr=0.012, pad=0.06):
    a = np.abs(wav)
    idx = np.where(a > thr)[0]
    if not len(idx):
        return wav
    s = max(0, idx[0] - int(pad * sr)); e = min(len(wav), idx[-1] + int(pad * sr))
    return wav[s:e]


def pending():
    out = []
    for sp in sorted(glob.glob(os.path.join(ROOT, "episodes", "*", "script.json"))):
        ep = os.path.dirname(sp)
        if not os.path.exists(os.path.join(ep, "voice", "done.json")):
            out.append(ep)
    return out


def main():
    eps = pending()
    if not eps:
        return 0
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    if dev == "cpu":
        print("UPOZORENJE: grafička kartica nije pronađena, radim na procesoru (sporo).")
    from chatterbox.tts import ChatterboxTTS
    m = ChatterboxTTS.from_pretrained(device=dev)
    m.prepare_conditionals(REF, exaggeration=EXAG)
    sr = m.sr
    for ep in eps:
        S = json.load(open(os.path.join(ep, "script.json"), encoding="utf-8"))
        vd = os.path.join(ep, "voice"); os.makedirs(vd, exist_ok=True)
        man, t_start, total = {"sr": sr, "scenes": []}, time.time(), 0.0
        print(f"\n== {os.path.basename(ep)}: {len(S['scenes'])} scena")
        for si, sc in enumerate(S["scenes"]):
            parts, beats, t = [], [], 0.0
            for b in split_beats(sc["say"]):
                if b["pre"]:
                    parts.append(np.zeros(int(b["pre"] * sr), np.float32)); t += b["pre"]
                w = m.generate(b["text"], exaggeration=min(0.9, EXAG + (0.15 if b["emph"] else 0)), cfg_weight=CFG)
                w = trim(w.squeeze(0).cpu().numpy().astype(np.float32), sr)
                beats.append({"text": b["text"], "start": round(t, 3), "end": round(t + len(w) / sr, 3)})
                parts.append(w); t += len(w) / sr
                parts.append(np.zeros(int(b["post"] * sr), np.float32)); t += b["post"]
            audio = np.concatenate(parts)
            fn = f"scene_{si:03d}.flac"
            ta.save(os.path.join(vd, fn), torch.from_numpy(audio).unsqueeze(0), sr)
            man["scenes"].append({"file": fn, "dur": round(len(audio) / sr, 3), "beats": beats})
            total += len(audio) / sr
            print(f"  scena {si + 1}/{len(S['scenes'])}  ({total / 60:.1f} min glasa, {time.time() - t_start:.0f} s)")
        json.dump(man, open(os.path.join(vd, "manifest.json"), "w"), indent=1)
        el = time.time() - t_start
        json.dump({"device": dev, "gpu": torch.cuda.get_device_name(0) if dev == "cuda" else "cpu",
                   "audio_min": round(total / 60, 2), "seconds": round(el), "rtf": round(el / max(total, 1), 2)},
                  open(os.path.join(vd, "done.json"), "w"), indent=1)
        print(f"GOTOVO: {total / 60:.1f} min glasa za {el / 60:.1f} min")
    return len(eps)


if __name__ == "__main__":
    sys.exit(0 if main() >= 0 else 1)
