"""Deli tekst naracije na "taktove" sa pauzama, da glas zvuči prirodno.
Oznake u skripti:  |  = kratka pauza (0.35 s),  ||  = duga pauza (0.75 s).
Kratke rečenice se spajaju sa sledećom (bez naglašenih "No."/"Yes." taktova).
"""
import re


def split_beats(say):
    beats = []
    parts = re.split(r"(\|\||\|)", say)
    pending = 0.0
    for p in parts:
        if p == "||":
            pending = max(pending, 0.75); continue
        if p == "|":
            pending = max(pending, 0.35); continue
        sents = [x.strip() for x in re.split(r"(?<=[.!?])\s+", p.strip()) if x.strip()]
        # kratke rečenice (do 4 reči) se spajaju sa sledećom: bez izdvojenih "No."/"Yes." taktova
        merged, buf = [], ""
        for x in sents:
            buf = (buf + " " + x).strip()
            if len(buf.split()) > 4:
                merged.append(buf); buf = ""
        if buf:
            if merged: merged[-1] += " " + buf
            else: merged.append(buf)
        for s in merged:
            beats.append({"text": s, "pre": pending, "post": 0.2, "emph": False})
            pending = 0.0
    if beats:
        beats[0]["pre"] = 0.0
    return beats
