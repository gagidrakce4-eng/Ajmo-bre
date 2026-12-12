"""Analiza referentnih videa (kako edituju): rezovi, duzina kadra, tempo govora, udica.
  python3 tools/analyze_ref.py DIR [--minutes 10]
DIR sadrzi v_<id>.mp4 (yt-dlp -f 133 -o "v_%(id)s.%(ext)s") i <id>.en-orig.vtt / <id>.en.vtt.
Izlaz: DIR/report.json + tabela na ekranu."""
import glob, json, os, re, statistics as st, sys
from concurrent.futures import ProcessPoolExecutor
from scenedetect import detect, ContentDetector

def vtt_words(path):
    if not path: return []
    out, seen = [], set()
    for blk in open(path, encoding="utf-8", errors="ignore").read().split("\n\n"):
        m = re.search(r"(\d+):(\d+):([\d.]+) -->", blk)
        if not m: continue
        t = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])
        for line in blk.splitlines()[1:]:
            line = re.sub(r"<[^>]+>", "", line).strip()
            if line and "-->" not in line and line not in seen:
                seen.add(line); out.append((t, line))
    return out

def one(args):
    vid, minutes = args
    i = os.path.basename(vid)[2:].rsplit(".", 1)[0]; d = os.path.dirname(vid)
    sc = detect(vid, ContentDetector(threshold=27, min_scene_len=6), end_time=f"{minutes * 60}s")
    cuts = [s[0].get_seconds() for s in sc][1:]
    lens = [s[1].get_seconds() - s[0].get_seconds() for s in sc]
    sub = next((p for p in [f"{d}/{i}.en-orig.vtt", f"{d}/{i}.en.vtt"] if os.path.exists(p)), None)
    w = vtt_words(sub)
    words = sum(len(l.split()) for t, l in w if t < minutes * 60)
    span = min(minutes * 60, max([t for t, _ in w], default=1))
    hook = " ".join(l for t, l in w if t < 35)
    return {"id": i, "shots": len(sc), "median_shot": round(st.median(lens), 2) if lens else None,
            "mean_shot": round(st.mean(lens), 2) if lens else None,
            "cuts_first_60s": sum(1 for c in cuts if c < 60), "longest_shot": round(max(lens), 1) if lens else None,
            "wpm": round(words / (span / 60)) if w else None, "hook": hook[:600]}

if __name__ == "__main__":
    D = sys.argv[1]; m = int(sys.argv[sys.argv.index("--minutes") + 1]) if "--minutes" in sys.argv else 10
    vids = sorted(glob.glob(f"{D}/v_*.mp4"))
    with ProcessPoolExecutor(4) as ex: res = list(ex.map(one, [(v, m) for v in vids]))
    json.dump(res, open(f"{D}/report.json", "w"), indent=1, ensure_ascii=False)
    for r in res: print(f'{r["id"]:12} shots={r["shots"]:4} median={r["median_shot"]}s mean={r["mean_shot"]}s first60={r["cuts_first_60s"]:3} longest={r["longest_shot"]}s wpm={r["wpm"]}')
