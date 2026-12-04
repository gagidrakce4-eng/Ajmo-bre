import time, sys, torch, torchaudio as ta
torch.set_num_threads(4)
TEXT = ("Last week, one headline went everywhere: memory prices are up forty percent. "
        "So, is the forty percent real? No. Did prices actually go up? Yes, but nowhere near that much.")
which, ref = sys.argv[1], sys.argv[2]
t = time.time()
if which == "turbo":
    from chatterbox.tts_turbo import ChatterboxTurboTTS as M
else:
    from chatterbox.tts import ChatterboxTTS as M
m = M.from_pretrained(device="cpu"); print("load %.1fs" % (time.time() - t), flush=True)
kw = dict(audio_prompt_path=ref)
if which != "turbo":
    kw.update(exaggeration=0.55, cfg_weight=0.5)
t = time.time(); wav = m.generate(TEXT, **kw); g = time.time() - t
dur = wav.shape[-1] / m.sr
ta.save(f"voice/cb_{which}.wav", wav, m.sr)
print(which, "audio %.1fs gen %.1fs RTF %.2f" % (dur, g, g / dur))
