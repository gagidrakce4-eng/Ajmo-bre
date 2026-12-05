"""Više Wikipedia glavnih slika odjednom (polako, bez 429). Upotreba: python tools/fetch_batch.py lista.json outdir
lista.json = {"ime": "Wiki_Title", ...}"""
import json, sys, os, time, urllib.request, urllib.parse
UA = {"User-Agent": "ProofModeVideoTool/1.0 (educational documentary)"}
L, out = json.load(open(sys.argv[1], encoding="utf-8")), sys.argv[2]
idxf = os.path.join(out, "index.json")
idx = json.load(open(idxf)) if os.path.exists(idxf) else {}
todo = {k: t for k, t in L.items() if not (idx.get(k) or {}).get("file")}
def req(u):
    for a in range(6):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=UA)).read()
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(5 * (a + 1)); continue
            raise
    raise RuntimeError("429")
titles = list(todo.values()); info = {}
for i in range(0, len(titles), 40):
    api = ("https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=1600&titles="
           + urllib.parse.quote("|".join(titles[i:i + 40])))
    d = json.loads(req(api))["query"]
    norm = {n["from"]: n["to"] for n in d.get("normalized", []) + d.get("redirects", [])}
    for p in d["pages"].values(): info[p["title"]] = p
    for t in titles[i:i + 40]:
        tt = t.replace("_", " "); tt = norm.get(tt, tt); tt = norm.get(tt, tt)
        info[t] = info.get(tt)
for k, t in todo.items():
    p = info.get(t)
    if not p or "thumbnail" not in p:
        idx[k] = {"file": None}; print("NEMA", k); continue
    src = p["thumbnail"]["source"]; ext = ".png" if src.lower().split("?")[0].endswith(".png") else ".jpg"
    try:
        open(os.path.join(out, k + ext), "wb").write(req(src))
        idx[k] = {"file": k + ext, "src": p.get("pageimage"), "w": p["thumbnail"]["width"], "h": p["thumbnail"]["height"]}
        print("OK", k, p.get("pageimage"))
    except Exception as e:
        idx[k] = {"file": None}; print("ERR", k, e)
    time.sleep(1.2)
json.dump(idx, open(idxf, "w"), indent=1)
