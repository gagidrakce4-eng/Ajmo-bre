"""Originalna ambijentalna muzika (generisana kodom -> bez ikakvih autorskih prava/Content ID rizika).

Upotreba: python3 tools/music.py out.wav [seed] [mood]
mood: calm (podrazumevano) | tense
"""
import sys, subprocess
import numpy as np

SR = 48000
out = sys.argv[1]
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 7
mood = sys.argv[3] if len(sys.argv) > 3 else "calm"
rng = np.random.default_rng(seed)

midi = lambda n: 440.0 * 2 ** ((n - 69) / 12)
if mood == "tense":
    PROG = [[45, 52, 57, 60, 64], [41, 48, 57, 60, 65], [43, 50, 55, 59, 62], [40, 47, 55, 59, 64]]
else:  # Am9 - Fmaj7 - Cmaj7 - G6
    PROG = [[45, 57, 60, 64, 71], [41, 57, 60, 64, 65], [48, 55, 59, 64, 67], [43, 55, 59, 62, 64]]
CH = 8.0                      # sekundi po akordu
LOOP = CH * len(PROG) * 2     # 64 s petlja (2 prolaza, drugi sa arpeđom)
N = int(LOOP * SR)
L = np.zeros(N, np.float32); R = np.zeros(N, np.float32)


def add(buf, start, sig):
    idx = (np.arange(len(sig)) + start) % N   # kružno: rep se vraća na početak -> petlja bez šava
    np.add.at(buf, idx, sig)


def pad_note(f, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    sig = np.zeros_like(t)
    for det in (-0.006, 0.0, 0.0055):
        ph = rng.uniform(0, 2 * np.pi)
        for h in range(1, 7):
            sig += np.sin(2 * np.pi * f * (1 + det) * h * t + ph * h) / h ** 1.8
    att, rel = 2.0, 2.5
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur - t) / rel))
    trem = 1 + 0.08 * np.sin(2 * np.pi * 0.17 * t + rng.uniform(0, 6))
    return (sig * env * trem * amp).astype(np.float32)


def pluck(f, amp):
    t = np.arange(int(1.4 * SR)) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) + 0.08 * np.sin(6 * np.pi * f * t))
    return (s * np.exp(-t * 4.5) * np.minimum(1, t / 0.004) * amp).astype(np.float32)


for cyc in range(2):
    for ci, chord in enumerate(PROG):
        st = int((cyc * len(PROG) + ci) * CH * SR)
        dur = CH + 2.5
        root = chord[0]
        sub = pad_note(midi(root - 12), dur, 0.30)
        add(L, st, sub); add(R, st, sub)
        for k, n in enumerate(chord[1:]):
            s = pad_note(midi(n), dur, 0.085)
            pan = 0.5 + (k - 1.5) * 0.18
            add(L, st, s * (1 - pan) * 1.4); add(R, st, s * pan * 1.4)
        if cyc == 1 or mood == "tense":   # tihi arpeđo (8-ine, 90 BPM)
            step = 60 / 90 / 2
            tones = [chord[1] + 12, chord[2] + 12, chord[3] + 12, chord[4] + 12, chord[3] + 12, chord[2] + 12]
            for i in range(int(CH / step)):
                if rng.random() < 0.22:
                    continue
                n = tones[i % len(tones)]
                p = pluck(midi(n), rng.uniform(0.05, 0.08))
                pos = st + int(i * step * SR)
                pan = 0.35 if i % 2 else 0.65
                add(L, pos, p * (1 - pan)); add(R, pos, p * pan)
                d = int(0.5 * SR)  # ping-pong eho
                add(R, pos + d, p * 0.30 * (1 - pan)); add(L, pos + 2 * d, p * 0.15 * pan)

# reverb: konvolucija sa eksponencijalno opadajućim šumom (kružno, da petlja ostane bez šava)
irn = int(2.8 * SR)
ir_t = np.arange(irn) / SR
for buf in (L, R):
    ir = rng.standard_normal(irn) * np.exp(-ir_t * 2.4)
    ir[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
    ir /= np.sqrt((ir ** 2).sum())
    wet = np.fft.irfft(np.fft.rfft(buf) * np.fft.rfft(ir, N), N).astype(np.float32)
    buf[:] = 0.62 * buf + 0.55 * wet

# blagi low-pass (FFT) da muzika ne smeta glasu
F = np.fft.rfftfreq(N, 1 / SR)
lp = 1 / np.sqrt(1 + (F / 3200) ** 4)
st = np.stack([np.fft.irfft(np.fft.rfft(b) * lp, N) for b in (L, R)], 1)
st /= np.abs(st).max() / 0.89
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                out], input=st.astype(np.float32).tobytes(), check=True)
print("muzika:", out, f"{LOOP:.0f}s petlja")
