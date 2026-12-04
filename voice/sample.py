import time, sys, numpy as np, soundfile as sf
from kokoro import KPipeline
text = ("Three companies just raised the price of memory by forty percent in a single quarter. "
        "Officially, it's demand from AI data centers. But the paperwork tells a different story, "
        "and one of those documents is now in front of a judge.")
p = KPipeline(lang_code='a')
for v in sys.argv[1:]:
    t = time.time(); chunks = [a for _, _, a in p(text, voice=v, speed=1.0)]
    audio = np.concatenate([np.asarray(c) for c in chunks]); sf.write(f"voice/{v}.wav", audio, 24000)
    print(v, "audio %.1fs" % (len(audio) / 24000), "gen %.1fs" % (time.time() - t))
