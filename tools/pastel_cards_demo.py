# Demo kartice u stilu "pastel + doodle + veliki naslov". Izlaz: rawvideo RGB na stdout.
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont
F = sys.argv[1]; W, H, FPS = 1080, 1920, 30
HEAD = ImageFont.truetype(F + '/inter-tight-900.ttf', 124)
BIG = ImageFont.truetype(F + '/inter-tight-900.ttf', 420)
LAB = ImageFont.truetype(F + '/inter-700.ttf', 40)
BODY = ImageFont.truetype(F + '/inter-500.ttf', 50)
rng = np.random.default_rng(3)
GRAIN = (rng.normal(0, 5, (H, W, 1))).astype(np.float32)

def ease(t): t = min(max(t, 0), 1); return 1 - (1 - t) ** 3

def wobble(pts, amt=4, seed=0):  # ruka koja malo drhti
    r = random.Random(seed); return [(x + r.uniform(-amt, amt), y + r.uniform(-amt, amt)) for x, y in pts]

def circle(cx, cy, r, n=40):
    return [(cx + r * math.cos(2 * math.pi * i / n - 1.6), cy + r * math.sin(2 * math.pi * i / n - 1.6)) for i in range(n + 3)]

def draw_partial(d, strokes, p, w=9, col=(30, 30, 30)):
    segs = [(a, b) for s in strokes for a, b in zip(s, s[1:])]
    L = [math.dist(a, b) for a, b in segs]; tot = sum(L); left = tot * p
    for (a, b), l in zip(segs, L):
        if left <= 0: break
        f = min(1, left / l); e = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
        d.line([a, e], fill=col, width=w); d.ellipse([e[0] - w / 2, e[1] - w / 2, e[0] + w / 2, e[1] + w / 2], fill=col)
        left -= l

def tape(im, x, y, w, h, ang, col):
    # "prava" washi traka: providna, vlakna papira, iscepani krajevi, meka senka
    from PIL import ImageFilter
    r = np.random.default_rng(x * 7 + y)
    a = np.full((h, w), 165, np.float32)
    a += r.normal(0, 10, (h, w)) + np.repeat(r.normal(0, 14, (1, w)), h, 0) * 0.6  # vlakna
    for side in (0, 1):  # cik-cak pocepani kraj
        for j in range(h):
            k = int(abs(r.normal(0, 4)) + 3 * (j % 6 > 2))
            if side == 0: a[j, :k] = 0
            else: a[j, w - k:] = 0
    rgb = np.zeros((h, w, 3), np.float32) + col
    rgb *= (1 + r.normal(0, 0.025, (h, w, 1)))
    t = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 255)]).astype(np.uint8), 'RGBA')
    t = t.rotate(ang, expand=True, resample=Image.BICUBIC)
    sh = Image.new('RGBA', t.size, (0, 0, 0, 0)); sh.putalpha(t.getchannel('A').point(lambda v: v * 0.22))
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    im.alpha_composite(sh, (x + 3, y + 7)); im.alpha_composite(t, (x, y))

def text_c(d, y, s, font, col, spacing=0):
    if spacing:
        ws = [font.getlength(c) + spacing for c in s]; x = (W - sum(ws) + spacing) / 2
        for c, w in zip(s, ws): d.text((x, y), c, font=font, fill=col); x += w
    else:
        d.text(((W - font.getlength(s)) / 2, y), s, font=font, fill=col)

# lik sa lekarskim ogledalom (glava, telo, ruke, noge, ogledalo na čelu)
FIG = [circle(540, 900, 95), [(540, 995), (540, 1260)], [(540, 1060), (430, 1160), (400, 1080)],
       [(540, 1060), (660, 1150), (720, 1100)], [(540, 1260), (460, 1420)], [(540, 1260), (620, 1420)],
       circle(540, 830, 28, 24), [(500, 905), (510, 912)], [(570, 905), (580, 912)], [(515, 945), (540, 958), (565, 945)]]
FIG = [wobble(s, 3, i) for i, s in enumerate(FIG)]

def card1(f):
    im = Image.new('RGBA', (W, H), (241, 226, 237, 255)); d = ImageDraw.Draw(im)
    tape(im, 90, 300, 300, 70, 8, (201, 224, 142)); tape(im, 720, 1690, 260, 60, -6, (201, 224, 142))
    text_c(d, 470, 'MIT #2', LAB, (120, 70, 100), spacing=9)
    e = ease((f - 4) / 12); y = 530 + 60 * (1 - e)
    if e > 0:
        lay = Image.new('RGBA', (W, H)); ImageDraw.Draw(lay).text(((W - HEAD.getlength('MAGNEZIJUM')) / 2, y), 'MAGNEZIJUM', font=HEAD, fill=(194, 95, 152, int(255 * e)))
        im.alpha_composite(lay)
    draw_partial(d, FIG, ease((f - 14) / 36))
    e2 = ease((f - 50) / 12)
    if e2 > 0:
        lay = Image.new('RGBA', (W, H)); ld = ImageDraw.Draw(lay)
        for i, s in enumerate(['pomaže snu,', 'ali samo ako ti fali']):
            ld.text(((W - BODY.getlength(s)) / 2, 1480 + i * 66 + 30 * (1 - e2)), s, font=BODY, fill=(40, 30, 40, int(255 * e2)))
        im.alpha_composite(lay)
    return im

def card2(f):
    im = Image.new('RGBA', (W, H), (246, 243, 151, 255)); d = ImageDraw.Draw(im)
    tape(im, 640, 420, 320, 72, -10, (241, 180, 210))
    n = int(round(80 * ease(f / 24))); s = f'{n}%'
    sc = 0.9 + 0.1 * ease(f / 10)
    lay = Image.new('RGBA', (W, H)); ImageDraw.Draw(lay).text(((W - BIG.getlength(s)) / 2, 640), s, font=BIG, fill=(25, 25, 25, 255))
    lay = lay.resize((int(W * sc), int(H * sc)), Image.BICUBIC); im.alpha_composite(lay, ((W - lay.width) // 2, (H - lay.height) // 2))
    draw_partial(d, [wobble([(240, 1230), (520, 1250), (840, 1225)], 5, 9)], ease((f - 20) / 14), w=12, col=(194, 95, 152))
    e2 = ease((f - 28) / 12)
    if e2 > 0:
        lay = Image.new('RGBA', (W, H)); ld = ImageDraw.Draw(lay)
        for i, t in enumerate(['ljudi ne unosi dovoljno', 'magnezijuma kroz hranu']):
            ld.text(((W - BODY.getlength(t)) / 2, 1320 + i * 66 + 30 * (1 - e2)), t, font=BODY, fill=(40, 40, 20, int(255 * e2)))
        im.alpha_composite(lay)
    return im

for f in range(int(4.5 * FPS)):
    out = np.asarray(card1(f).convert('RGB'), np.float32)
    sys.stdout.buffer.write(np.clip(out + GRAIN, 0, 255).astype(np.uint8).tobytes())
for f in range(int(4.0 * FPS)):
    out = np.asarray(card2(f).convert('RGB'), np.float32)
    sys.stdout.buffer.write(np.clip(out + GRAIN, 0, 255).astype(np.uint8).tobytes())
