"""Pretraga Wikimedia Commons slika i preuzimanje. Upotreba: python tools/commons.py outdir prefiks N "upit" [prefiks N "upit" ...]"""
import json, sys, os, time, urllib.request, urllib.parse
UA = {"User-Agent": "ProofModeVideoTool/1.0 (educational documentary)"}
out = sys.argv[1]; a = sys.argv[2:]
idxf = os.path.join(out, "index.json"); idx = json.load(open(idxf)) if os.path.exists(idxf) else {}
def req(u):
    for k in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA)).read()
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(5 * (k + 1)); continue
            raise
for i in range(0, len(a), 3):
    pre, n, q = a[i], int(a[i + 1]), a[i + 2]
    api = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=%d&gsrsearch=%s"
           "&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1600" % (n * 2, urllib.parse.quote(q)))
    pages = sorted(json.loads(req(api)).get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    c = 0
    for p in pages:
        ii = p["imageinfo"][0]
        if ii["mime"] not in ("image/jpeg", "image/png") or ii["width"] < 700: continue
        c += 1; k = f"{pre}{c}"; ext = ".png" if ii["mime"] == "image/png" else ".jpg"
        open(os.path.join(out, k + ext), "wb").write(req(ii["thumburl"]))
        idx[k] = {"file": k + ext, "src": p["title"], "w": ii.get("thumbwidth"), "h": ii.get("thumbheight")}
        print("OK", k, p["title"][:80]); time.sleep(1.0)
        if c >= n: break
json.dump(idx, open(idxf, "w"), indent=1)
