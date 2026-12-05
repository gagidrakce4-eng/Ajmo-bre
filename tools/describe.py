"""Opis za YouTube: poglavlja iz build/props.json (početak scene sa novim label-om) + izvori iz script.json.
Upotreba: python tools/describe.py episodes/<ep> out.txt
script.json može imati: "yt_title", "yt_intro" (tekst), "sources" (lista), "tags" (lista).
"""
import json, os, sys

ep, out = sys.argv[1], sys.argv[2]
S = json.load(open(os.path.join(ep, "script.json"), encoding="utf-8"))
P = json.load(open(os.path.join(ep, "build", "props.json"), encoding="utf-8"))["tl"]
fps = P["fps"]


def ts(fr):
    s = int(fr / fps)
    return f"{s // 60}:{s % 60:02d}"


ch, last = [("0:00", "Intro")], None
for sc in P["scenes"]:
    lab = sc.get("label")
    if lab and lab != last:
        name = lab.title() if not lab.endswith("?") else lab.capitalize()
        pre = f"Claim {sc['chapter']}: " if sc.get("chapter") and sc["chapter"] <= 6 else ""
        ch.append((ts(sc["start"]), pre + name))
    last = lab
if P["scenes"][-1].get("label") is None:
    ch.append((ts(P["scenes"][-1]["start"]), "Outro"))
lines = [S.get("yt_title", S.get("title", "")), "", S.get("yt_intro", ""), "", "CHAPTERS"]
lines += [f"{t} {n}" for t, n in ch]
if S.get("sources"):
    lines += ["", "SOURCES"] + [f"- {x}" for x in S["sources"]]
lines += ["", "Music: original, generated in code for this channel. Sound effects: CC0 (public domain).",
          "Animation and character: original, made for this channel."]
if S.get("tags"):
    lines += ["", "Tags: " + ", ".join(S["tags"])]
open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
