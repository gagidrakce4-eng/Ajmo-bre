"""Isecanje osobe/objekta sa prave fotografije -> PNG sa providnom pozadinom
i belom 'papirnom' ivicom (kolaž stil, izgleda rucno pravljeno, ne AI).
Upotreba: python3 tools/cutout.py ulaz.jpg izlaz.png [--border 14] [--model u2net]
Model (MIT, rembg) se skida jednom sa github releases u ~/.u2net."""
import argparse, numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session

p = argparse.ArgumentParser()
p.add_argument("src"); p.add_argument("dst")
p.add_argument("--border", type=int, default=14)
p.add_argument("--model", default="isnet-general-use")
a = p.parse_args()

img = Image.open(a.src).convert("RGBA")
cut = remove(img, session=new_session(a.model), post_process_mask=True)
alpha = cut.split()[3].point(lambda v: 255 if v > 128 else 0)
cut.putalpha(alpha)
if a.border:
    b = a.border
    big = alpha.filter(ImageFilter.MaxFilter(b * 2 + 1)).filter(ImageFilter.GaussianBlur(1.2))
    W, H = cut.size
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    paper = Image.new("RGBA", (W, H), (250, 247, 240, 255))
    out.paste(paper, (0, 0), big)
    out.alpha_composite(cut)
    cut = out
bbox = cut.split()[3].getbbox()
cut.crop(bbox).save(a.dst)
print("ok", a.dst, cut.crop(bbox).size)
