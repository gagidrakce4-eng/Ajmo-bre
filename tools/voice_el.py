"""Glas preko ElevenLabs API-ja (umesto Chatterbox/Colab).

  python tools/voice_el.py --check                      # krediti, glas, cena po karakteru (ništa ne troši)
  python tools/voice_el.py episodes/<ep> [episodes/<ep2> ...]   # generiše glas -> episodes/<ep>/voice_el/

Ključ: C:\\pm\\Ajmo-bre\\.env  ->  ELEVENLABS_API_KEY=...   (fajl je u .gitignore, nikad na GitHub)
Isti format kao voice_gpu.py (scene_XXX.flac + scene_XXX.json + manifest.json + done.json), pa build_doc radi isto:
  VOICE_DIR=voice_el py -3.12 tools/build_doc.py episodes/<ep> 1.0
Scena se deli na taktove po '|' (pauza 0.35 s) i '||' (0.75 s); svaki takt dobija previous_text/next_text,
da intonacija teče kao jedna rečenica. Model Flash v2.5 = 0.5 kredita po karakteru.
"""
import json, os, subprocess, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_ID = os.environ.get("EL_VOICE", "XjLkpWUlnhS8i7gGz3lZ")       # David Castlemore - Newsreader (izbor korisnika 2026-12-05)
VOICE_NAME = "David Castlemore"
MODEL = os.environ.get("EL_MODEL", "eleven_flash_v2_5")
SETTINGS = {"stability": 0.32, "similarity_boost": 0.8, "style": 0.3, "use_speaker_boost": True, "speed": 1.08}   # živahnije i brže (korisnik: David "smoren")
SR = 44100
API = "https://api.elevenlabs.io"


def key():
    for ln in open(os.path.join(ROOT, ".env"), encoding="utf-8-sig"):
        k, _, v = ln.strip().partition("=")
        if k.strip() == "ELEVENLABS_API_KEY" and v.strip():
            return v.strip().strip('"').strip("'")
    sys.exit("Nema ELEVENLABS_API_KEY u .env")


def call(path, body=None, raw=False):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": KEY, "Content-Type": "application/json"}, method="POST" if body is not None else "GET")
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read()
                return data if raw else json.loads(data)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="ignore")[:300]
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(3 * (attempt + 1)); continue
            raise RuntimeError(f"{e.code} {path.split('?')[0]}: {msg}")


def ensure_voice():
    """Glas iz biblioteke mora biti u 'My Voices' da bi API mogao da ga koristi."""
    try:
        call(f"/v1/voices/{VOICE_ID}"); return "u nalogu"
    except RuntimeError as e:
        if "404" not in str(e) and "400" not in str(e):
            raise
    sv = call("/v1/shared-voices?page_size=20&search=" + urllib.request.quote(VOICE_NAME))
    hit = next((v for v in sv.get("voices", []) if v.get("voice_id") == VOICE_ID), None)
    if not hit:
        sys.exit("Glas nije nađen u biblioteci")
    call(f"/v1/voices/add/{hit['public_owner_id']}/{VOICE_ID}", {"new_name": VOICE_NAME})
    return "dodat u nalog"


def check():
    sub = call("/v1/user/subscription")
    left = sub["character_limit"] - sub["character_count"]
    sv = call("/v1/shared-voices?page_size=20&search=" + urllib.request.quote(VOICE_NAME))
    hit = next((v for v in sv.get("voices", []) if v.get("voice_id") == VOICE_ID), {})
    print(f"plan: {sub.get('tier')} | krediti: {sub['character_count']}/{sub['character_limit']} (ostalo {left})")
    print(f"glas: {hit.get('name')} | rate: {hit.get('rate')} | free_users_allowed: {hit.get('free_users_allowed')}")
    return left, hit.get("rate") or 1


def beats(say):
    out, pre = [], 0.0
    for chunk in say.replace("||", "\x00").split("\x00"):
        for j, b in enumerate(chunk.split("|")):
            if b.strip():
                out.append({"text": b.strip(), "pre": pre}); pre = 0.0
            pre = 0.35
        pre = 0.75
    return out


def mp3_to_f32(data):
    return subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "-", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                          input=data, capture_output=True, check=True).stdout


def gen_episode(ep):
    import numpy as np
    S = json.load(open(os.path.join(ep, "script.json"), encoding="utf-8"))
    vd = os.path.join(ep, "voice_el"); os.makedirs(vd, exist_ok=True)
    chars = sum(len(b["text"]) for sc in S["scenes"] for b in beats(sc["say"]))
    print(f"\n== {os.path.basename(ep)}: {len(S['scenes'])} scena, {chars} karaktera (~{chars // 2} kredita na Flash)")
    t0, parts = time.time(), []
    for si, sc in enumerate(S["scenes"]):
        fn = os.path.join(vd, f"scene_{si:03d}.flac")
        if os.path.exists(fn) and os.path.exists(fn[:-5] + ".json"):          # nastavak posle prekida: ne troši ponovo
            parts.append(json.load(open(fn[:-5] + ".json"))); continue
        bs = beats(sc["say"]); audio, meta, t = [], [], 0.0
        for k, b in enumerate(bs):
            if b["pre"]:
                audio.append(np.zeros(int(b["pre"] * SR), np.float32)); t += b["pre"]
            body = {"text": b["text"], "model_id": MODEL, "voice_settings": SETTINGS,
                    "previous_text": " ".join(x["text"] for x in bs[:k])[-300:] or None,
                    "next_text": " ".join(x["text"] for x in bs[k + 1:])[:300] or None}
            w = np.frombuffer(mp3_to_f32(call(f"/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128", body, raw=True)), np.float32)
            meta.append({"text": b["text"], "start": round(t, 3), "end": round(t + len(w) / SR, 3)})
            audio.append(w); t += len(w) / SR
        a = np.concatenate(audio)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", fn], input=a.tobytes(), check=True)
        rec = {"file": os.path.basename(fn), "dur": round(len(a) / SR, 3), "beats": meta}
        json.dump({**rec, "sr": SR}, open(fn[:-5] + ".json", "w"))
        parts.append(rec)
        print(f"  scena {si + 1}/{len(S['scenes'])} ({rec['dur']:.0f} s)", flush=True)
    json.dump({"sr": SR, "scenes": [{k: v for k, v in p.items() if k != "sr"} for p in parts]}, open(os.path.join(vd, "manifest.json"), "w"), indent=1)
    total = sum(p["dur"] for p in parts)
    json.dump({"engine": "elevenlabs", "model": MODEL, "voice": VOICE_ID, "audio_min": round(total / 60, 2), "seconds": round(time.time() - t0)},
              open(os.path.join(vd, "done.json"), "w"), indent=1)
    print(f"GOTOVO: {total / 60:.1f} min glasa")


KEY = key()
if __name__ == "__main__":
    if sys.argv[1:] == ["--check"]:
        check(); print("glas:", ensure_voice())
    else:
        left, rate = check()
        print("glas:", ensure_voice())
        for ep in sys.argv[1:]:
            gen_episode(os.path.abspath(ep))
