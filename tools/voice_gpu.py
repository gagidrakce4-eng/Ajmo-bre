"""GLASOVNA STANICA (Google Colab T4 ili PC sa NVIDIA karticom).

Za svaku epizodu sa episodes/<ep>/script.json a bez episodes/<ep>/voice/done.json:
generiše glas (Chatterbox standard = glas br. 4) po scenama i taktovima, u VIŠE PARALELNIH PROCESA
na istoj kartici (T4 16 GB -> 3 procesa), i upisuje scene_XXX.flac + manifest.json + done.json.
"""
import glob, json, os, sys, time
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from textsplit import split_beats

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(ROOT, "voice", "ref_voice.flac")
EXAG, CFG = 0.55, 0.5          # podešavanja glasa br. 4


def trim(wav, sr, thr=0.012, pad=0.06):
    idx = np.where(np.abs(wav) > thr)[0]
    if not len(idx):
        return wav
    return wav[max(0, idx[0] - int(pad * sr)): min(len(wav), idx[-1] + int(pad * sr))]


def worker(rank, ep, jobs, dev):
    import torch, torchaudio as ta
    from chatterbox.tts import ChatterboxTTS
    torch.manual_seed(1234 + rank)
    m = ChatterboxTTS.from_pretrained(device=dev)
    m.prepare_conditionals(REF, exaggeration=EXAG)
    sr, vd = m.sr, os.path.join(ep, "voice")
    for si, say in jobs:
        parts, beats, t = [], [], 0.0
        for b in split_beats(say):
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
        json.dump({"file": fn, "dur": round(len(audio) / sr, 3), "beats": beats, "sr": sr},
                  open(os.path.join(vd, f"scene_{si:03d}.json"), "w"))
        print(f"  [proces {rank + 1}] scena {si + 1} gotova ({len(audio) / sr:.0f} s)", flush=True)


def main():
    import torch, torch.multiprocessing as mp
    # bez argumenata: sve epizode bez done.json; sa argumentima: samo navedene (npr. episodes/robot_demo)
    eps = [os.path.abspath(a) for a in sys.argv[1:]] or [
        os.path.dirname(p) for p in sorted(glob.glob(os.path.join(ROOT, "episodes", "*", "script.json")))
        if not os.path.exists(os.path.join(os.path.dirname(p), "voice", "done.json"))
        and not os.path.exists(os.path.join(os.path.dirname(p), "skip_voice"))]
    if not eps:
        print("Nema novih skripti.")
        return
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    vram = torch.cuda.get_device_properties(0).total_memory / 2**30 if dev == "cuda" else 0
    n = max(1, min(3, int(vram // 4.5))) if dev == "cuda" else 1
    print(f"Kartica: {torch.cuda.get_device_name(0) if dev == 'cuda' else 'NEMA (procesor, sporo!)'} | paralelno: {n}")
    ctx = mp.get_context("spawn")
    for ep in eps:
        S = json.load(open(os.path.join(ep, "script.json"), encoding="utf-8"))
        os.makedirs(os.path.join(ep, "voice"), exist_ok=True)
        t0 = time.time()
        # podela scena na procese po dužini teksta (najduže prve)
        order = sorted(range(len(S["scenes"])), key=lambda i: -len(S["scenes"][i]["say"]))
        loads, jobs = [0] * n, [[] for _ in range(n)]
        for i in order:
            k = loads.index(min(loads)); jobs[k].append((i, S["scenes"][i]["say"])); loads[k] += len(S["scenes"][i]["say"])
        print(f"\n== {os.path.basename(ep)}: {len(S['scenes'])} scena")
        ps = [ctx.Process(target=worker, args=(r, ep, jobs[r], dev)) for r in range(n) if jobs[r]]
        for p in ps:
            p.start()
        for p in ps:
            p.join()
        if any(p.exitcode != 0 for p in ps):
            print("GREŠKA: generisanje glasa nije uspelo (pogledaj poruke iznad). Ništa nije poslato.")
            sys.exit(1)
        vd = os.path.join(ep, "voice")
        parts = [json.load(open(os.path.join(vd, f"scene_{i:03d}.json"))) for i in range(len(S["scenes"]))]
        man = {"sr": parts[0]["sr"], "scenes": [{k: v for k, v in p.items() if k != "sr"} for p in parts]}
        json.dump(man, open(os.path.join(vd, "manifest.json"), "w"), indent=1)
        total, el = sum(p["dur"] for p in parts), time.time() - t0
        json.dump({"device": dev, "gpu": torch.cuda.get_device_name(0) if dev == "cuda" else "cpu", "workers": n,
                   "audio_min": round(total / 60, 2), "seconds": round(el), "rtf": round(el / max(total, 1), 2)},
                  open(os.path.join(vd, "done.json"), "w"), indent=1)
        print(f"GOTOVO: {total / 60:.1f} min glasa za {el / 60:.1f} min")


if __name__ == "__main__":
    main()
