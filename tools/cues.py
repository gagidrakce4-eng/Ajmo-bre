"""Zajednička logika: od reči sa vremenima -> trenuci pojavljivanja elemenata."""
import re

FPS = 30


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def proportional_words(text, start, end):
    """Kad nema tačnih vremena reči: raspodeli ih po dužini (dovoljno precizno unutar jedne rečenice)."""
    ws = text.split()
    total = sum(len(w) + 1 for w in ws) or 1
    out, t = [], start
    for w in ws:
        d = (end - start) * (len(w) + 1) / total
        out.append((norm(w), t, t + d)); t += d
    return out


def find(words, phrase, after=0.0):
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
    for w in seq:
        if w[0] == q[0] and w[1] >= after:
            return w[1]
    return None


def scene_els(sc, words, t0, si, warns):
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

    els = []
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
            e["items"] = [dict(it) for it in e["items"]]
            for it in e["items"]:
                if "at" in it:
                    v = cue(it["at"], last + 0.4, last)
                    it["at"] = round(v * FPS); last = v
        els.append(e)
    # bez praznog ekrana: prvi glavni element se pojavljuje najkasnije ~1 s posle početka scene
    mains = [e for e in els if e["t"] not in ("punch", "mascot") and not (e["t"] == "stamp" and "on" in e)]
    if mains:
        first = min(mains, key=lambda e: e["at"])
        new = round((t0 + 0.25) * FPS)
        if first["at"] > round((t0 + 1.0) * FPS):
            first["at"] = new
            if first["t"] in ("icons", "timeline") and first.get("items") and first["items"][0].get("at", 0) > new:
                first["items"][0]["at"] = new
    return els
