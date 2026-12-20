# Kolaž kartica (tip C): pun ton + ogroman broj + pravi isečak sa papirnom ivicom + stiker. rawvideo RGB na stdout.
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
CUT, FONTS = sys.argv[1], sys.argv[2]
W, H, FPS, N = 1080, 1920, 30, 75
BIG = ImageFont.truetype(FONTS + '/inter-tight-900.ttf', 560)
STK = ImageFont.truetype(FONTS + '/inter-tight-900.ttf', 58)
SM = ImageFont.truetype(FONTS + '/inter-700.ttf', 30)
RED, CREAM, YEL, INK = (206, 52, 44), (246, 228, 196), (247, 214, 64), (28, 24, 22)
rng = np.random.default_rng(1)

def ease(t): t = min(max(t, 0), 1); return 1 - (1 - t) ** 3
def back(t):  # mali preskok za "pop"
    t = min(max(t, 0), 1); c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2

# papir: zrno + krupne mrlje
paper = rng.normal(0, 6, (H, W, 1)) + np.array(Image.fromarray((rng.random((24, 14)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32)[..., None] / 255 * 14 - 7
base = Image.new('RGB', (W, H), RED); d = ImageDraw.Draw(base)
for i in range(16):  # raster tačkice dole levo
    for j in range(16):
        r = max(0, 9 - 0.55 * math.hypot(i, j)); x, y = 60 + i * 26, 1500 + j * 26
        if r > 1 and y < H: d.ellipse([x - r, y - r, x + r, y + r], fill=(176, 38, 34))
d.text((40, 240), 'PREMA ISTRAŽIVANJU · VOL. 2026 · STRANA 14', font=SM, fill=CREAM)
base = np.asarray(base, np.float32)

# isečak: papirna ivica + senka
cut = Image.open(CUT).convert('RGBA'); cut = cut.crop(cut.getbbox())
s = 1150 / cut.width; cut = cut.resize((1150, int(cut.height * s)), Image.LANCZOS)
a = cut.getchannel('A').point(lambda v: 255 if v > 110 else 0)
edge = a.filter(ImageFilter.MaxFilter(17))
piece = Image.new('RGBA', cut.size, (250, 246, 238, 0)); piece.putalpha(edge); piece.alpha_composite(cut)
shadow = Image.new('RGBA', cut.size, (0, 0, 0, 0)); shadow.putalpha(edge.point(lambda v: int(v * 0.35)).filter(ImageFilter.GaussianBlur(14)))

def starburst(text, sc):
    S = int(330 * sc)
    if S < 4: return None
    im = Image.new('RGBA', (S, S)); dd = ImageDraw.Draw(im)
    pts = [(S / 2 + (S / 2 if k % 2 == 0 else S * 0.38) * math.cos(math.pi * k / 14), S / 2 + (S / 2 if k % 2 == 0 else S * 0.38) * math.sin(math.pi * k / 14)) for k in range(28)]
    dd.polygon(pts, fill=YEL)
    f = STK.font_variant(size=max(8, int(58 * sc)))
    for i, line in enumerate(text):
        dd.text(((S - f.getlength(line)) / 2, S / 2 - f.size * (len(text) / 2 - i) - 4), line, font=f, fill=INK)
    return im.rotate(-12, expand=True, resample=Image.BICUBIC)

for n in range(N):
    z = 1 + 0.03 * n / N  # spori zoom
    im = Image.fromarray(np.clip(base + paper, 0, 255).astype(np.uint8)).convert('RGBA')
    e = ease(n / 10)
    if e > 0:  # veliki broj
        lay = Image.new('RGBA', (W, H)); ImageDraw.Draw(lay).text(((W - BIG.getlength('3h')) / 2, 560), '3h', font=BIG, fill=CREAM + (int(255 * e),))
        sc = 0.92 + 0.08 * e; lay = lay.resize((int(W * sc), int(H * sc)), Image.BICUBIC)
        im.alpha_composite(lay, ((W - lay.width) // 2, (H - lay.height) // 2))
    e = ease((n - 8) / 12)
    if e > 0:  # isečak pada odozdo desno, dodiruje desnu i donju ivicu
        rot = 4 * (1 - e) - 2
        p = piece.rotate(rot, expand=True, resample=Image.BICUBIC); sh = shadow.rotate(rot, expand=True, resample=Image.BICUBIC)
        x, y = W - p.width + 40, H - p.height + 40 + int(260 * (1 - e))
        im.alpha_composite(sh, (x + 8, y + 14)); im.alpha_composite(p, (x, y))
    st = starburst(['SVAKI', 'DAN'], back((n - 24) / 9))
    if st: im.alpha_composite(st, (690 + (330 - st.width) // 2, 430 + (330 - st.height) // 2))
    if z > 1:
        im = im.resize((int(W * z), int(H * z)), Image.BICUBIC); im = im.crop(((im.width - W) // 2, (im.height - H) // 2, (im.width - W) // 2 + W, (im.height - H) // 2 + H))
    sys.stdout.buffer.write(np.asarray(im.convert('RGB')).tobytes())
