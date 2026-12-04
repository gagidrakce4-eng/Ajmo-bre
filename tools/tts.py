"""Skripta (JSON) -> glas (Kokoro) + tajming svake reči -> timeline.json za Remotion.

Upotreba: python tools/tts.py episodes/<ep>/script.json episodes/<ep>/build
Elementi se pojavljuju kad se izgovori fraza iz polja "at" (ili "hl" za marker, "say" kod maskote).
"""
import json, re, sys, os
import numpy as np, soundfile as sf
from kokoro import KPipeline

FPS, SR = 30, 24000
LEAD, GAP, TAIL = 0.5, 0.45, 1.6

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
S = json.load(open(src))
voice, speed = S.get("voice", "am_fenrir"), S.get("speed", 1.0)
pipe = KPipeline(lang_code="a")


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def find(words, phrase, after=0.0):
    """Vreme početka fraze (prva pojava posle 'after', inače prva bilo gde)."""
    q = [norm(x) for x in str(phrase).split() if norm(x)]
    if not q:
        return None
    seq = [w for w in words if w[0]]
    for start_after in (after, -1):
        for i in range(len(seq) - len(q) + 1):
            if seq[i][1] < start_after:
                continue
            if all(seq[i + j][0] == q[j] or (j == len(q) - 1 and seq[i + j][0].startswith(q[j])) for j in range(len(q))):
                return seq[i][1]
    # rezerva: samo prva reč fraze
    for w in seq:
        if w[0] == q[0] and w[1] >= after:
            return w[1]
    return None


audio, scenes, warns = [np.zeros(int(LEAD * SR), np.float32)], [], []
t = LEAD
for si, sc in enumerate(S["scenes"]):
    t0, words = t, []
    for r in pipe(sc["say"], voice=voice, speed=sc.get("speed", speed)):
        a = r.audio.numpy() if hasattr(r.audio, "numpy") else np.asarray(r.audio, np.float32)
        for tk in r.tokens or []:
            if tk.start_ts is not None:
                words.append((norm(tk.text), t + tk.start_ts, t + tk.end_ts))
        audio.append(a.astype(np.float32))
        t += len(a) / SR
    speech_end = t
    hold = sc.get("hold", 0.0)
    gap = GAP + hold
    audio.append(np.zeros(int(gap * SR), np.float32))
    t += gap

    def cue(x, default, after=0.0):
        if x is None:
            return default
        if isinstance(x, (int, float)):
            return t0 + x
        v = find(words, x, after)
        if v is None:
            warns.append(f"scena {si + 1}: nije nađena fraza '{x}'")
            return default
        return v

    els, prev = [], t0
    for ei, e in enumerate(sc.get("els", [])):
        e = dict(e)
        at = cue(e.get("at"), t0 + 0.25 + ei * 0.35)
        e["at"] = round(at * FPS)
        if "hl" in e and e["t"] in ("headline", "quote"):
            first = e["hl"][0] if isinstance(e["hl"], list) else e["hl"]
            e["hlAt"] = round(cue(e.get("hlCue", first), at + 0.5, at) * FPS)
        if e["t"] == "mascot" and e.get("say"):
            e["sayAt"] = round(cue(e.get("sayCue"), at + 0.3, at) * FPS)
        if "items" in e:
            last = at
            for it in e["items"]:
                if "at" in it:
                    v = cue(it["at"], last + 0.4, last)
                    it["at"] = round(v * FPS)
                    last = v
        prev = at
        els.append(e)
    scenes.append({"start": round(t0 * FPS) if si else 0, "end": round(t * FPS), "label": sc.get("label"),
                   "chapter": sc.get("chapter"), "layout": sc.get("layout", "col"), "els": els,
                   "speechEnd": round(speech_end * FPS)})

audio.append(np.zeros(int(TAIL * SR), np.float32))
t += TAIL
scenes[-1]["end"] = round(t * FPS)
wav = np.concatenate(audio)
sf.write(os.path.join(out, "voice.wav"), wav, SR)
tl = {"fps": FPS, "durationInFrames": round(t * FPS), "title": S.get("title"), "scenes": scenes}
json.dump({"tl": tl}, open(os.path.join(out, "props.json"), "w"))
print(f"glas: {t / 60:.1f} min, scena: {len(scenes)}, upozorenja: {len(warns)}")
for w in warns:
    print("  !", w)
