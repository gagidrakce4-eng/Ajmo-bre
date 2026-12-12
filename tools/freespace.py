#!/usr/bin/env python3
"""Gde sme tekst: mapa zauzetosti (mravi) preko celog vremena dok tekst stoji -> najbolja pozicija okvira.
python3 -I tools/freespace.py <clip.mp4> <t0> <t1> <w> <h> [--pref x,y] [--out mask.png]
Ispis: x y overlap%  (1920x1080 koordinate). overlap mora biti 0.0."""
import sys, subprocess, numpy as np
from PIL import Image, ImageFilter
a = sys.argv; clip, t0, t1, w, h = a[1], float(a[2]), float(a[3]), int(a[4]), int(a[5])
pref = tuple(map(int, a[a.index('--pref') + 1].split(','))) if '--pref' in a else (90, 90)
out = a[a.index('--out') + 1] if '--out' in a else None
W, H = 240, 135; s = 1920 / W
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(max(0.1, t1 - t0)), '-i', clip, '-vf', f'fps=10,scale={W}:{H}',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32) / 255
med = np.median(fr, 0)
v = fr.max(3); r, g, b = fr[..., 0], fr[..., 1], fr[..., 2]
bgv = np.median(v)
chroma = r - (g + b) / 2; bgc = np.median(chroma)                  # (kamera se trese -> pokret ne valja; boja da)
ant = ((chroma - bgc > 0.08) & (v < 0.85)) | (v < min(bgv - 0.38, 0.17))   # crveno-smeđe telo jače od pozadine, ili vrlo tamno
op = lambda im: im.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))  # skini sitne mrlje (zrna, šum)
occ = np.array([np.array(op(Image.fromarray((x * 255).astype(np.uint8)))) > 0 for x in ant]).any(0)
m = Image.fromarray((occ * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))   # margina ~16 px
occ = np.array(m) > 0
if out: Image.fromarray((occ * 255).astype(np.uint8)).resize((480, 270)).save(out)
ii = occ.astype(np.int32).cumsum(0).cumsum(1); ii = np.pad(ii, ((1, 0), (1, 0)))
bw, bh = int(np.ceil(w / s)), int(np.ceil(h / s)); best = None
for y in range(3, H - bh - 3):
    for x in range(3, W - bw - 3):
        o = ii[y + bh, x + bw] - ii[y, x + bw] - ii[y + bh, x] + ii[y, x]
        d = abs(x * s - pref[0]) + abs(y * s - pref[1])
        k = (o, d)
        if best is None or k < best[0]: best = (k, x, y)
(o, d), x, y = best
print(int(x * s), int(y * s), round(100 * o / (bw * bh), 1))
