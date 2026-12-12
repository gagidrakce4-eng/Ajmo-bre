"""Pretraga i preuzimanje slobodnih snimaka/slika sa Wikimedia Commons.
Uzima SAMO licence koje dozvoljavaju komercijalnu upotrebu (PD, CC0, CC BY, CC BY-SA);
odbacuje NC (nekomercijalno) i ND (bez izmena). Autor + licenca idu u credits.json (za opis videa).
  python3 tools/commons.py search "ant colony" --video --n 30
  python3 tools/commons.py get "File:Red ant colony entrance.webm" --dir episodes/a01/media
  python3 tools/commons.py grab "leafcutter ant" --video --n 10 --dir episodes/a01/media"""
import argparse, json, os, re, sys, subprocess, urllib.error, urllib.parse, urllib.request
UA = {"User-Agent": "AntDocBot/1.0 (educational video research)"}
API = "https://commons.wikimedia.org/w/api.php"

def api(**p):
    p["format"] = "json"
    req = urllib.request.Request(API + "?" + urllib.parse.urlencode(p), headers=UA)
    import time
    for i in range(5):
        try: return json.load(urllib.request.urlopen(req, timeout=40))
        except urllib.error.HTTPError as e:
            if e.code != 429 or i == 4: raise
            time.sleep(5 * (i + 1))

def ok_license(lic):
    l = (lic or "").lower()
    if "nc" in re.split(r"[^a-z]+", l) or "nd" in re.split(r"[^a-z]+", l) or "fair use" in l: return False
    return any(k in l for k in ("public domain", "pd", "cc0", "cc by", "cc-by"))

def info(titles):
    d = api(action="query", titles="|".join(titles), prop="imageinfo", iiprop="url|size|mime|extmetadata|mediatype")
    out = []
    for pg in d["query"]["pages"].values():
        ii = (pg.get("imageinfo") or [{}])[0]; m = ii.get("extmetadata", {})
        g = lambda k: re.sub("<[^>]+>", "", m.get(k, {}).get("value", "")).strip()
        out.append({"title": pg["title"], "url": ii.get("url"), "w": ii.get("width"), "h": ii.get("height"),
                    "dur": ii.get("duration"), "mime": ii.get("mime"), "license": g("LicenseShortName"),
                    "artist": g("Artist")[:120], "desc": g("ImageDescription")[:160], "page": ii.get("descriptionurl")})
    return out

def search(q, video, n):
    sr = q + (" filetype:video" if video else " filetype:bitmap")
    d = api(action="query", list="search", srsearch=sr, srnamespace=6, srlimit=min(n * 2, 100))
    titles = [x["title"] for x in d["query"]["search"]]
    res = []
    for i in range(0, len(titles), 40): res += info(titles[i:i + 40])
    res = [r for r in res if ok_license(r["license"]) and r["url"]]
    return sorted(res, key=lambda r: -(r["w"] or 0))[:n]

def get(r, dirr):
    os.makedirs(dirr, exist_ok=True)
    name = re.sub(r"[^\w.-]+", "_", r["title"].split(":", 1)[1])[:90]
    dst = os.path.join(dirr, name)
    if not os.path.exists(dst):
        urllib.request.urlretrieve(urllib.request.Request(r["url"], headers=UA).full_url, dst) if False else \
            open(dst, "wb").write(urllib.request.urlopen(urllib.request.Request(r["url"], headers=UA), timeout=300).read())
    cj = os.path.join(dirr, "credits.json")
    cr = json.load(open(cj)) if os.path.exists(cj) else {}
    cr[name] = {k: r[k] for k in ("title", "artist", "license", "page")}
    json.dump(cr, open(cj, "w"), indent=1, ensure_ascii=False)
    # webm/ogv -> mp4 (Remotion OffthreadVideo radi sa mp4 najbrze)
    if dst.endswith((".webm", ".ogv")):
        mp4 = os.path.splitext(dst)[0] + ".mp4"
        if not os.path.exists(mp4):
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", dst, "-an", "-c:v", "libx264", "-crf", "18",
                            "-pix_fmt", "yuv420p", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", mp4], check=True)
        dst = mp4
    return dst

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("cmd"); ap.add_argument("q")
    ap.add_argument("--video", action="store_true"); ap.add_argument("--n", type=int, default=20); ap.add_argument("--dir", default="media")
    a = ap.parse_args()
    if a.cmd == "search":
        for r in search(a.q, a.video, a.n):
            print(f'{r["w"]}x{r["h"]} {str(round(r["dur"] or 0))+"s" if r["dur"] else ""} [{r["license"]}] {r["title"]} | {r["desc"][:70]}')
    elif a.cmd == "get":
        print(get(info([a.q])[0], a.dir))
    elif a.cmd == "grab":
        for r in search(a.q, a.video, a.n): print(get(r, a.dir))
