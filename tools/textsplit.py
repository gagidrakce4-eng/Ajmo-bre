"""Deli tekst naracije na "taktove" sa pauzama, da glas zvuči prirodno.
Oznake u skripti:  |  = kratka pauza (0.35 s),  ||  = duga pauza (0.75 s).
Kratke rečenice (do 3 reči, npr. "No." "Yes.") dobijaju naglasak: pauzu pre i posle i sporiji izgovor.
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
        for s in re.split(r"(?<=[.!?])\s+", p.strip()):
            s = s.strip()
            if not s:
                continue
            words = len(s.split())
            emph = words <= 3
            beats.append({"text": s, "pre": max(pending, 0.35 if emph else 0.0), "post": 0.5 if emph else 0.12,
                          "emph": emph})
            pending = 0.0
    if beats:
        beats[0]["pre"] = 0.0
    return beats
