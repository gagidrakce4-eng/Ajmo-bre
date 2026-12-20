# Tri kartice po DIZAJN.md: puna pozadina (boja + motiv), jedna gusta grupa, 4 nivoa teksta, lik preklapa tekst.
# python3 tools/kinetic_demo.py . isecak.png | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - out.mp4
# isecak.png = ceo subjekat (cutout.py info: "ceo subjekat"); presečen subjekat ne sme da pluta.
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, sys.argv[1] + '/tools'); import kinetic as K
FO = sys.argv[1] + '/assets/fonts'
W, H = 1080, 1920
RED, RED2, CREAM, PEACH, INK, YEL = (206, 46, 58), (186, 36, 48), (250, 235, 200), (247, 228, 200), (34, 28, 30), (245, 214, 60)
anton = lambda s: ImageFont.truetype(FO + '/anton.ttf', s)
tight = lambda s: ImageFont.truetype(FO + '/inter-tight-900.ttf', s)
inter = lambda s: ImageFont.truetype(FO + '/inter-500.ttf', s)
grain = np.random.default_rng(3).normal(0, 4, (H, W, 1)).astype(np.float32)

def fit(text, mk, target):  # najveći font čija je širina <= target (L1 = 85-90 % širine)
    s = 40
    while K.width(text, mk(s + 4)) <= target: s += 4
    return mk(s)

def figure(path, h):  # lik + meka senka (dubina: tekst iza, lik ispred)
    c = Image.open(path).convert('RGBA'); c = c.crop(c.getbbox()); c = c.resize((int(c.width * h / c.height), h), Image.LANCZOS)
    sh = Image.new('RGBA', (c.width + 80, c.height + 80), (0, 0, 0, 0)); a = c.getchannel('A').point(lambda v: int(v * 0.35))
    sh.paste((0, 0, 0, 255), (40 + 14, 40 + 18), a); sh = sh.filter(ImageFilter.GaussianBlur(16)); sh.alpha_composite(c, (40, 40))
    return sh

def ground(color, motif):  # 100 % pokrivena pozadina; motif ton-u-ton (8-15 % kontrasta), nikad prazno polje
    im = Image.new('RGBA', (W, H), color + (255,)); d = ImageDraw.Draw(im)
    if motif == 'burst':
        cx, cy, n = 540, 760, 22
        pts = [(cx + (720 if i % 2 == 0 else 430) * math.cos(math.pi * i / n), cy + (720 if i % 2 == 0 else 430) * math.sin(math.pi * i / n)) for i in range(2 * n)]
        d.polygon(pts, fill=RED2)
    if motif in ('burst', 'dots'):  # raster tačke, gušće dole desno
        for y in range(0, H, 34):
            for x in range(0, W, 34):
                r = 13 * max(0, (x / W + y / H) - 0.9)
                if r > 1: d.ellipse((x - r, y - r, x + r, y + r), fill=RED2)
    if motif == 'calendar':  # podloga iz same teme: mreža kalendara
        ink = (214, 52, 64, 22); c = W / 7
        for i in range(8): d.line((i * c, 0, i * c, H), fill=ink, width=3)
        for j in range(0, H, int(c)): d.line((0, j, W, j), fill=ink, width=3)
        f = inter(26)
        for j in range(0, 14):
            for i in range(7): d.text((i * c + 12, j * c + 8), str((j * 7 + i) % 31 + 1), font=f, fill=(214, 52, 64, 38))
    return im

def micro(im, lines, x, y, fill, a=140):  # L4: sitan tekst kao tekstura (ne mora da se čita)
    d = ImageDraw.Draw(im); f = inter(24)
    for i, t in enumerate(lines): d.text((x, y + i * 30), t, font=f, fill=fill + (a,))

def card1(fig):  # univerzitet u / BEOGRADU
    L1 = fit('BEOGRADU', anton, 940); L3 = inter(54); base = ground(RED, 'burst')
    x1 = (W - K.width('BEOGRADU', L1)) / 2; y1 = 600
    micro(base, ['Istraživanje · 2023 · primer teksta', 'dvostruko slepa studija, 12 nedelja', 'grupa A / grupa B / kontrola'], 70, 1390, CREAM)
    for n in range(45):
        im = base.copy()
        K.type_drop(im, 'univerzitet u', L3, x1 + 6, y1 - 40, CREAM, n, 4, tracking=10)
        K.fade_blur(im, 'BEOGRADU', L1, x1, y1, CREAM, n, 11)
        K.pop(im, fig, 790, H - fig.height / 2 + 120, n, 16, dur=12)  # dole izlazi van kadra, preklapa kraj reči
        yield K.push(im, n, 45)

def card2(fig):  # 80% ispitanika
    L1 = fit('80%', anton, 960); L2 = tight(118); L3 = inter(50); base = ground(RED, 'dots')
    x1 = (W - K.width('80%', L1)) / 2; y1 = 300; yb = y1 + int(L1.size * 1.22)
    micro(base, ['n = 120 · primer', 'p < 0,05'], 70, 1430, CREAM)
    for n in range(45):
        im = base.copy()
        K.rise(im, '80%', L1, x1, y1, CREAM, n, 4, starts=[0, 3, 11])
        K.type_drop(im, 'ispitanika', L2, 70, yb, YEL, n, 14, per=1)
        K.type_drop(im, 'imalo je manje napada', L3, 74, yb + 140, CREAM, n, 20, per=1)
        K.pop(im, fig, 905, H - fig.height / 2 + 160, n, 8, dur=12)
        yield K.push(im, n, 45, 0.05)

def card3(fig):  # za samo / 14 dana
    L1 = anton(620); L2 = tight(170); L3 = inter(54); base = ground(PEACH, 'calendar')
    w14 = K.width('14', L1); x1 = (W - w14 - 30 - K.width('dana', L2)) / 2; y1 = 330
    for n in range(50):
        im = base.copy()
        K.type_drop(im, 'za samo', L3, x1 + 10, y1 + 40, INK, n, 2, tracking=10)
        K.stretch_x(im, '14', L1, x1 + w14 / 2, y1, (214, 52, 64, 255), n, 1)
        K.type_drop(im, 'dana', L2, x1 + w14 + 30, y1 + int(L1.size * 1.04) - int(L2.size * 1.2), INK, n, 9, per=2)
        K.pop(im, fig, 300, H - fig.height / 2 + 140, n, 12, dur=11)
        yield K.rack(K.push(im, n, 50), n, 13, dur=8)

if __name__ == '__main__':
    fig = figure(sys.argv[2], 1150)
    assert K.width('80%', fit('80%', anton, 960)) <= 960
    for frames in (card1(fig), card2(fig), card3(fig)):
        for im in frames: sys.stdout.buffer.write(np.clip(np.asarray(im.convert('RGB'), np.float32) + grain, 0, 255).astype(np.uint8).tobytes())
