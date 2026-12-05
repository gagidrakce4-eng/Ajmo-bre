"""Dokumentarac: glas po scenama + plan kadrova -> props.json za Remotion kompoziciju "Doc" + voice.wav + sfx.json.
Upotreba: py -3.12 tools/build_doc.py episodes/e02_nvidia_spy [tempo=1.04]
- spaja scene_XXX.flac (pauza 0.45 s, 0.9 s pre poglavlja), ubrzava (atempo),
- whisper (faster-whisper small.en) daje vreme reči; poravnava se sa TEKSTOM skripte (titlovi = tačan tekst),
- razrešava "at"/marker/stavke po frazama iz teksta scene.
"""
import difflib, importlib.util, json, os, re, subprocess, sys
import numpy as np

ep = os.path.abspath(sys.argv[1]); tempo = float(sys.argv[2]) if len(sys.argv) > 2 else 1.04
VDIR = os.environ.get("VOICE_DIR", "voice")   # "voice" = Chatterbox (Colab), "voice_el" = ElevenLabs (tools/voice_el.py)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS, SR = 30, 24000
S = json.load(open(os.path.join(ep, "script.json"), encoding="utf-8"))
spec = importlib.util.spec_from_file_location("plan", os.path.join(ep, "plan.py")); plan = importlib.util.module_from_spec(spec); spec.loader.exec_module(plan)
PLAN = plan.PLAN
ROBOT, ROBOT_AT = {}, {}   # robot izbačen (pravilo korisnika)
assert len(PLAN) == len(S["scenes"]), (len(PLAN), len(S["scenes"]))
SNAPDIR = os.environ.get("EP_IMG", "e02") + "s"   # isečci epizode: public/img/<EP_IMG>s/
snaps = json.load(open(os.path.join(ROOT, f"public/img/{SNAPDIR}/snaps.json")))
build = os.path.join(ep, "build"); os.makedirs(build, exist_ok=True)


def dec(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-af", f"atempo={tempo}" if tempo != 1 else "anull",
                          "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


# 1) glas
parts, starts, t = [], [], 0.0
CHV = os.path.join(os.path.dirname(os.path.normpath(ep)), os.path.basename(os.path.normpath(ep)).split("_")[0] + "_chapters")   # npr. episodes/e03_chapters          # najave poglavlja ("Chapter one: The Warning."), redom po poglavljima
ch_say, nch = {}, 0
# uvod (hook) pre prve scene: episodes/eNN_intro = 2 rečenice ("This is the end of Bitcoin." / "Or is it?"),
# između 0.2 s, posle 0.12 s; ukupna dužina zaokružena na cele frejmove (tačan pomak ostatka videa)
INV = os.path.join(os.path.dirname(os.path.normpath(ep)), os.path.basename(os.path.normpath(ep)).split("_")[0] + "_intro", VDIR)
intro = None
if os.path.exists(os.path.join(INV, "scene_001.flac")):
    c0, c1 = dec(os.path.join(INV, "scene_000.flac")), dec(os.path.join(INV, "scene_001.flac"))
    parts += [c0, np.zeros(int(0.2 * SR), np.float32)]; t = len(c0) / SR + 0.2
    intro = {"second": t}
    parts.append(c1); t += len(c1) / SR + 0.12
    t = np.ceil(t * FPS) / FPS
    parts.append(np.zeros(int(round(t * SR)) - sum(len(x) for x in parts), np.float32))
    intro["len"] = t
    print(f"uvod: {t:.2f} s ({int(round(t * FPS))} frejmova), 'Or is it?' na {intro['second']:.2f} s")
for i, sc in enumerate(S["scenes"]):
    a = dec(os.path.join(ep, VDIR, f"scene_{i:03d}.flac"))
    is_ch = bool(PLAN[i]) and PLAN[i][0]["type"] == "chapter"
    cf = os.path.join(CHV, VDIR, f"scene_{nch:03d}.flac") if is_ch else None
    if is_ch and os.path.exists(cf):              # pauza, najava, pauza, pa tekst scene
        nch += 1
        parts.append(np.zeros(int(0.7 * SR), np.float32)); t += 0.7
        ch_say[i] = t; c = dec(cf); parts.append(c); t += len(c) / SR
        gap = 0.9
    else:
        nch += is_ch
        gap = 0.0 if i == 0 else ((0.95 if os.environ.get("CH_SHORT") else 1.4) if is_ch else 0.45)
    parts.append(np.zeros(int(gap * SR), np.float32)); t += gap
    starts.append(t); parts.append(a); t += len(a) / SR
total = t
voice = np.concatenate(parts + [np.zeros(int(2.0 * SR), np.float32)])
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", os.path.join(build, "voice.wav")],
               input=voice.tobytes(), check=True)
print(f"glas: {total / 60:.2f} min, {len(S['scenes'])} scena")

# 2) whisper po sceni (keš)
wcache = os.path.join(build, f"whisper_{VDIR}_{tempo}.json")
if os.path.exists(wcache):
    WH = json.load(open(wcache))
else:
    from faster_whisper import WhisperModel
    m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=os.cpu_count())
    WH = []
    for i in range(len(S["scenes"])):
        a = dec(os.path.join(ep, VDIR, f"scene_{i:03d}.flac"))
        a16 = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
        segs, _ = m.transcribe(a16, language="en", word_timestamps=True, beam_size=1, vad_filter=False,
                               initial_prompt="Nvidia, Jensen Huang, Alice Huang, Megaspeed, Kang Wei, Blackwell, Cambricon, Teter, Cortez Masto")
        WH.append([{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words])
        print(f"  whisper {i + 1}/{len(S['scenes'])}", flush=True)
    json.dump(WH, open(wcache, "w"))

norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
NUMW = {"110": "onehundredandten", "1993": "nineteenninetythree"}


def align(text, wh, dur):
    """reči skripte -> vremena (iz whisper-a, poravnanje po tekstu; neuparene se interpoliraju)"""
    toks = [x for x in text.replace("|", " ").split() if norm(x)]
    a = [norm(x) for x in toks]; b = [norm(x["w"]) for x in wh]
    s = [None] * len(a); e = [None] * len(a)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            s[blk.a + k] = wh[blk.b + k]["s"]; e[blk.a + k] = wh[blk.b + k]["e"]
    # neuparene: linearno između poznatih suseda
    known = [i for i in range(len(a)) if s[i] is not None]
    if not known:
        for i in range(len(a)): s[i] = dur * i / len(a); e[i] = dur * (i + 1) / len(a)
    for i in range(len(a)):
        if s[i] is None:
            lo = max([k for k in known if k < i], default=None); hi = min([k for k in known if k > i], default=None)
            t0 = e[lo] if lo is not None else 0.0; t1 = s[hi] if hi is not None else dur
            n0 = lo if lo is not None else -1; n1 = hi if hi is not None else len(a)
            f0 = (i - n0 - 1 + 0.0) / (n1 - n0 - 1); f1 = (i - n0) / (n1 - n0 - 1)
            s[i] = t0 + (t1 - t0) * f0; e[i] = t0 + (t1 - t0) * f1
    return [{"w": toks[i], "s": s[i], "e": max(e[i], s[i] + 0.05)} for i in range(len(a))]


words, scene_words = [], []
for i, sc in enumerate(S["scenes"]):
    dur = (starts[i + 1] if i + 1 < len(starts) else total) - starts[i]
    ws = align(sc["say"], WH[i], dur)
    for w in ws: w["s"] = round(w["s"] + starts[i], 3); w["e"] = round(w["e"] + starts[i], 3)
    scene_words.append((len(words), ws)); words.extend(ws)


def find(i, phrase, end=False, after=0):
    """indeks reči u sceni i gde počinje fraza (ili poslednja reč fraze ako end)"""
    base, ws = scene_words[i]
    q = [norm(x) for x in phrase.split() if norm(x)]
    a = [norm(w["w"]) for w in ws]
    for k in range(after, len(a) - len(q) + 1):
        if a[k:k + len(q)] == q:
            return (k + len(q) - 1) if end else k
    for k in range(after, len(a)):     # labavo: prva reč
        if a[k].startswith(q[0]):
            return k
    print(f"  !! scena {i}: nema fraze '{phrase}'"); return None


fr = lambda sec: int(round(sec * FPS))


def findn(i, phrase, end=False):
    """fraza sa opcionim '#n' = n-to pojavljivanje u sceni (npr. 'Jensen#2')"""
    ph, _, nth = phrase.partition("#"); n = int(nth) if nth else 1; k = -1
    for _ in range(n):
        k2 = find(i, ph, end=end, after=k + 1)
        if k2 is None: return k if k >= 0 else None
        k = k2
    return k


def resolve_at(i, obj, ws, out):
    """svaki ključ koji se završava na 'At' a vrednost mu je tekst -> frejm te reči (rekurzivno); skuplja događaje u out"""
    if isinstance(obj, dict):
        for key, v in list(obj.items()):
            if key.endswith("At") and len(key) > 2 and isinstance(v, str):
                k = findn(i, v); obj[key] = fr(ws[k]["s"]) if k is not None else None
                if obj[key] is not None: out.append((key, obj[key]))
            elif isinstance(v, (dict, list)):
                resolve_at(i, v, ws, out)
    elif isinstance(obj, list):
        for v in obj: resolve_at(i, v, ws, out)


try:
    from PIL import Image
except ImportError:
    Image = None
shots, sfx, robots = [], [], []
for i, shotlist in enumerate(PLAN):
    base, ws = scene_words[i]
    s0 = starts[i]; s1 = starts[i + 1] if i + 1 < len(starts) else total + 1.2
    st = []
    for sh in shotlist:
        sh = dict(sh)
        k = findn(i, sh["at"]) if sh.get("at") else None
        t0 = ws[k]["s"] - 0.12 if k is not None else (s0 - (0.45 if i else 0))
        if sh["type"] == "chapter" and i in ch_say: t0 = ch_say[i] - 0.35   # kartica se pojavi tik pre najave
        if intro and i == 0 and not st:                       # prvi kadar (naslov) kreće sa uvodom; poslednja linija na "Or is it?"
            t0 = 0.0
            if sh.get("lines"):
                k = len(sh["lines"]) - 1
                sh["lines"][k] = {**sh["lines"][k], "d": max(0, int(round(intro["second"] * FPS)) - 4 - k * 6 - 3)}
        sh["from"] = fr(max(0, t0)); st.append(sh)
    if st and st[0]["type"] == "chapter" and not os.environ.get("CH_SHORT"):   # poglavlje mora da se vidi: najmanje 4 s na ekranu
        lo = st[0]["from"] + fr(4.0)
        if len(st) > 1 and st[1]["from"] > st[0]["from"] + fr(4.6):   # ni predugo (3-4 s): sledeći kadar ulazi na 4.2 s
            st[1]["from"] = st[0]["from"] + fr(4.2)
        for sh in st[1:]:
            sh["from"] = max(sh["from"], lo); lo = sh["from"] + fr(1.0)
    for j, sh in enumerate(st):
        nxt = st[j + 1]["from"] if j + 1 < len(st) else None
        sh["to"] = (nxt + 3) if nxt is not None else None   # minimalni preklop: bez mešanja teksta dva kadra
    for sh in st:
        if sh["type"] == "snap":
            sn = snaps[sh["id"]]; sh.update(src=f"img/{SNAPDIR}/{sh['id']}.png", iw=sn["w"], ih=sn["h"], marks=sn["marks"])
            k0 = find(i, sh["mark"][0]); k1 = find(i, sh["mark"][1], end=True, after=k0 or 0)
            sh["markFrom"] = fr(ws[k0]["s"]) if k0 is not None else sh["from"] + 15
            sh["markTo"] = fr(ws[k1]["e"]) if k1 is not None else sh["markFrom"] + 45
            if sh["markTo"] - sh["markFrom"] < 12: sh["markTo"] = sh["markFrom"] + 12
            sfx.append({"t": sh["markFrom"] / FPS, "k": "marker"})
        for key in ("items",):
            for it in sh.get(key, []):
                if it.get("atCue"):
                    k = find(i, it["atCue"]); it["at"] = fr(ws[k]["s"]) if k is not None else None
        if sh.get("stampCue"):
            k = find(i, sh["stampCue"]); sh["stampAt"] = fr(ws[k]["s"]) if k is not None else None
            if sh.get("stampAt"): sfx.append({"t": sh["stampAt"] / FPS + 0.2, "k": "stamp"})
        for ln in sh.get("lines") or []:                       # podvlačenje linije na reč
            if isinstance(ln, dict) and ln.get("ul"):
                k = find(i, ln["ul"]); ln["ulAt"] = fr(ws[k]["s"]) if k is not None else None
        for an in sh.get("ann") or []:                          # krug/podvlačenje/strelica na reč
            k = find(i, an["cue"]); an["at"] = fr(ws[k]["s"]) if k is not None else None
            sfx.append({"t": (an["at"] or 0) / FPS, "k": "pen"})
        if sh.get("pullCue"):                                   # kamera unazad na reč (otkrivanje šire slike)
            k = find(i, sh["pullCue"]); sh["pull"] = fr(ws[k]["s"]) if k is not None else None
        if sh.get("drawCue"):                                   # grafik: linija stigne do kraja na reč
            k = find(i, sh["drawCue"]); sh["drawTo"] = fr(ws[k]["s"]) if k is not None else None
        if sh.get("secondCue"):
            k = find(i, sh["secondCue"]); sh["second"] = fr(ws[k]["s"]) - 6 if k is not None else None
        ev = []; resolve_at(i, sh, ws, ev)
        SK = {"talk": {"inAt": "swipe", "sayAt": "flip", "stampAt": "stamp"}, "collage": {"inAt": "hit"}, "map": {"inAt": "pop"}, "list": {"inAt": "tick"},
              "panels": {"inAt": "swipe"}, "focus": {"inAt": "pen"},
              "board": {"inAt": "hit"}, "article": {"quoteAt": "swipe"}, "year": {"subAt": "pop"}, "depth": {"inAt": "pop"}}.get(sh["type"], {"inAt": "pop", "stampAt": "stamp"})
        for key, t in ev:
            if key in SK: sfx.append({"t": max(0, t - (6 if key == "inAt" and sh["type"] == "talk" else 0)) / FPS, "k": SK[key]})
        if sh["type"] == "focus" and not sh.get("iw") and Image is not None:
            with Image.open(os.path.join(ROOT, "public", sh["src"])) as im: sh["iw"], sh["ih"] = im.size
        sfx.append({"t": sh["from"] / FPS, "k": {"chapter": "chapter", "stat": "stat", "kinetic": "hit"}.get(sh["type"], "whoosh")})
        shots.append(sh)
    if i in ROBOT:
        k = find(i, ROBOT_AT[i])
        robots.append({"from": fr(s0), "to": fr(s1) + 6, "say": ROBOT[i], "sayAt": fr(ws[k]["s"]) if k is not None else fr(s0) + 20})

# kraj poslednjeg kadra svake scene = početak prvog sledeće scene (+ preklop)
for j, sh in enumerate(shots):
    if sh["to"] is None:
        nxt = next((x["from"] for x in shots[j + 1:]), None)
        sh["to"] = (nxt + 3) if nxt is not None else fr(total + 1.8)
    sh.pop("at", None)

# prelazi: smenjuju se (ne isti svaki put); poglavlja kroz svetlosni bljesak (light leak);
# u hooku (prvih ~45 s) svaki 4. rez je bljesak -> energičniji uvod, posle štedljivo
CYCLE = ["slide", "push", "zoom", "wipe", "up", "whip", "slide", "fade"]
for j, sh in enumerate(shots):
    if sh["type"] == "chapter": sh.setdefault("tr", "leak")
    elif j and sh["from"] < fr(45) and j % 4 == 0: sh.setdefault("tr", "leak")
    else: sh.setdefault("tr", CYCLE[j % len(CYCLE)])
# pokrivajući prelaz: prethodni kadar ostaje ispod dok ga novi ne prekrije (i pomera se zajedno sa njim kod push/whip)
for j in range(1, len(shots)):
    tr = shots[j]["tr"]
    if tr in ("wipe", "iris", "push", "whip"):
        shots[j - 1]["to"] = max(shots[j - 1]["to"], shots[j]["from"] + (10 if tr == "whip" else 16))
        shots[j - 1]["trOut"] = tr

# taktovi: nijedan trenutak bez promene duži od ~2.5 s (75 fr). Događaji u kadru: ulaz, marker, stavke, pečat,
# anotacije, podvlačenja; praznine se pune blagim zumom na najbližu "jaču" reč (broj, ime, duga reč)
GAP = 75
wstarts = [(fr(w["s"]), w["w"]) for w in words]
strong = lambda w: any(c.isdigit() for c in w) or (w[:1].isupper()) or len(w.strip(".,?!;:")) >= 7
for sh in shots:
    ev = [sh["from"]]
    for k in ("markFrom", "markTo", "stampAt", "second", "pull", "drawTo"):
        if sh.get(k): ev.append(sh[k])
    ev += [it["at"] for it in sh.get("items", []) if it.get("at")]
    ev += [ln["ulAt"] for ln in (sh.get("lines") or []) if isinstance(ln, dict) and ln.get("ulAt")]
    ev += [a["at"] for a in sh.get("ann") or [] if a.get("at")]
    if sh["type"] in ("timeline", "grid", "flow") and not sh.get("items"):
        n = len(sh.get("nodes", [])); ev += [sh["from"] + 6 + q * 30 for q in range(n)]
    end = sh["to"] - 8
    beats = []
    while True:
        pts = sorted(set([e for e in ev + beats if sh["from"] <= e <= end] + [end]))
        gaps = [(b - a, a, b) for a, b in zip(pts, pts[1:]) if b - a > GAP]
        if not gaps: break
        g, a, b = max(gaps)
        cand = [(abs(t - (a + b) / 2) - (25 if strong(w) else 0), t) for t, w in wstarts if a + 30 <= t <= b - 30]
        beats.append(min(cand)[1] if cand else int((a + b) / 2))
    sh["beats"] = sorted(beats)

# titlovi: grupe do 6 reči / ~34 znaka, prelom na kraju rečenice ili zarezu
groups, g0, chars = [], 0, 0
for k, w in enumerate(words):
    chars += len(w["w"]) + 1
    last = k == len(words) - 1
    brk = last or w["w"][-1] in ".?!" or (w["w"][-1] in ",;:" and k - g0 >= 2) or k - g0 >= 5 or chars > 30 \
        or (words[k + 1]["s"] - w["e"] > 0.5)
    if brk:
        groups.append([g0, k]); g0 = k + 1; chars = 0

dur = fr(total + 2.0)
props = {"fps": FPS, "dur": dur, "words": [{"w": w["w"], "s": w["s"], "e": w["e"]} for w in words], "groups": groups, "shots": shots, "robots": robots}
json.dump(props, open(os.path.join(build, "props.json"), "w"))
json.dump({"sfx": sfx, "dur": dur / FPS}, open(os.path.join(build, "sfx.json"), "w"))
print(f"kadrova: {len(shots)}, titl grupa: {len(groups)}, trajanje {dur / FPS / 60:.2f} min")
# pravilo "promena na najvise 3 s": popuni rupe taktovima na izgovorenim recima
subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "fill_beats.py"), os.path.join(build, "props.json"), "2.5"], check=True)
