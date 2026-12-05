"""Iseca snimke iz snap_batch.mjs (vidno polje) i odseca prepolovljene redove teksta na vrhu/dnu.
Upotreba: python tools/crop_snaps.py public/img/e02s"""
import json, os, sys
import numpy as np
from PIL import Image
d = sys.argv[1]; F = os.path.join(d, "snaps.json"); S = json.load(open(F))
for k, v in S.items():
    if "full" not in v or not os.path.exists(os.path.join(d, v["full"])):
        continue
    im = Image.open(os.path.join(d, v["full"])).convert("RGB"); c = v["clip"]
    a = np.asarray(im)[int(c["y"]):int(c["y"] + c["h"]), int(c["x"]):int(c["x"] + c["w"])]
    dark = (a.min(axis=2) < 200).any(axis=1)          # red ima tamnih piksela (tekst)
    top_m = min(m["y"] for m in v["marks"]); bot_m = max(m["y"] + m["h"] for m in v["marks"])
    y0, y1 = 0, len(dark)
    if dark[0]:                                        # vrh seče red: preskoči do prvog praznog reda
        i = 0
        while i < top_m and dark[i]: i += 1
        y0 = max(0, i - 6) if i < top_m else 0
    if dark[-1]:
        j = len(dark) - 1
        while j > bot_m and dark[j]: j -= 1
        y1 = min(len(dark), j + 6) if j > bot_m else len(dark)
    out = Image.fromarray(np.ascontiguousarray(a[y0:y1]))
    out.save(os.path.join(d, k + ".png"))
    v["h"] = y1 - y0; v["w"] = out.width
    for m in v["marks"]: m["y"] -= y0
    os.remove(os.path.join(d, v["full"])); v.pop("full")
    print("OK", k, out.size)
json.dump(S, open(F, "w"), indent=1)
