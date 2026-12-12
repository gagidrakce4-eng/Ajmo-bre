import json, numpy as np, soundfile as sf
from kokoro import KPipeline
T = "This tiny hole is the front door to a whole city. Thousands of red ants live below, and none of them gives orders. So who's in charge?"
pipe = KPipeline(lang_code="a"); SR = 24000; aud = []; words = []; off = 0.25
aud.append(np.zeros(int(off * SR), np.float32))
for r in pipe(T, voice="am_fenrir", speed=1.0):
    for t in r.tokens:
        if t.start_ts is not None and t.text.strip() and any(c.isalnum() for c in t.text):
            words.append({"w": t.text + (t.whitespace and "" or ""), "s": round(off + t.start_ts, 3), "e": round(off + t.end_ts, 3)})
    a = r.audio.numpy().astype(np.float32); aud.append(a); off += len(a) / SR
aud.append(np.zeros(int(0.6 * SR), np.float32))
sf.write("public/ant/a00_voice.wav", np.concatenate(aud), SR)
json.dump({"dur": round(off + 0.6, 2), "words": words}, open("episodes/a00_red_ant_test/words.json", "w"), indent=0)
print(round(off, 2), len(words), words[:3])
