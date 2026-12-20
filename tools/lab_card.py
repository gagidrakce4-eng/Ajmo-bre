# Kartica "analiza krvi" (kao u referenci): epruveta + doodle lekar + radio lista + koralni čip. rawvideo RGB na stdout.
# Upotreba: python3 tools/lab_card.py assets/fonts [epruveta.png] | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - ...
# epruveta.png = prava isečena fotka (vodoravno). Bez nje se crta zamena.
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FONTS = sys.argv[1]; TUBE = sys.argv[2] if len(sys.argv) > 2 else None
W, H, FPS, N = 1080, 1920, 30, 90
BG, INK, CORAL = (238, 237, 239), (25, 25, 25), (232, 133, 122)
LAB = ImageFont.truetype(FONTS + '/inter-700.ttf', 44)
ROW = ImageFont.truetype(FONTS + '/inter-500.ttf', 34)
VAL = ImageFont.truetype(FONTS + '/inter-700.ttf', 36)
ROWS = [('GLUKOZA', None, ''), ('KREATININ', '1,2 mg/dl', '(0,50–0,95 mg/dL)'), ('UREA', None, '')]
PICK = 1
grain = np.random.default_rng(2).normal(0, 3.5, (H, W, 1)).astype(np.float32)  # statično zrno

def ease(t): t = min(max(t, 0), 1); return 1 - (1 - t) ** 3
def back(t): t = min(max(t, 0), 1); c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2

def drawn_tube():  # zamena dok nema prave fotke: staklo, čep sa rebrima, krv, nalepnica
    S = 2; w, h = 640 * S, 86 * S
    t = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(t)
    d.rounded_rectangle([110 * S, 6 * S, w - 4 * S, h - 6 * S], radius=37 * S, fill=(150, 18, 28))  # krv
    for i in range(10):  # sjaj stakla gore
        d.line([(120 * S, (18 + i) * S), (w - 40 * S, (18 + i) * S)], fill=(255, 255, 255, 60 - i * 6), width=S)
    d.rounded_rectangle([0, 0, 120 * S, h], radius=10 * S, fill=(214, 64, 150))  # čep
    for x in range(12, 120, 14): d.line([(x * S, 4 * S), (x * S, h - 4 * S)], fill=(180, 40, 120), width=3 * S)
    d.rectangle([150 * S, 8 * S, 540 * S, h - 8 * S], fill=(250, 250, 250))  # nalepnica
    f = LAB.font_variant(size=40 * S); s = 'Kreatinin – test'
    d.text((345 * S - f.getlength(s) / 2, 18 * S), s, font=f, fill=INK)
    return t.resize((w // S, h // S), Image.LANCZOS)

tube = Image.open(TUBE).convert('RGBA') if TUBE else drawn_tube()
tube = tube.crop(tube.getbbox()); tube = tube.resize((640, int(tube.height * 640 / tube.width)), Image.LANCZOS)
tsh = Image.new('RGBA', tube.size); tsh.putalpha(tube.getchannel('A').point(lambda v: v * 0.25)); tsh = tsh.filter(ImageFilter.GaussianBlur(10))

def doctor():  # doodle lekar spreda, isti stil kao doodle_card (debljina 4, bela ispuna)
    S = 2; im = Image.new('RGBA', (300 * S, 330 * S)); d = ImageDraw.Draw(im); L = 4 * S
    d.polygon([(95 * S, 175 * S), (205 * S, 175 * S), (225 * S, 330 * S), (75 * S, 330 * S)], fill='white', outline=INK, width=L)
    d.line([(150 * S, 178 * S), (150 * S, 330 * S)], fill=INK, width=L)
    d.line([(205 * S, 185 * S), (250 * S, 150 * S), (255 * S, 110 * S)], fill=INK, width=L, joint='curve')  # ruka gore
    d.rectangle([248 * S, 40 * S, 262 * S, 110 * S], fill='white', outline=INK, width=3 * S)  # špric
    d.line([(255 * S, 20 * S), (255 * S, 40 * S)], fill=INK, width=3 * S)
    d.ellipse([90 * S, 40 * S, 210 * S, 160 * S], fill='white', outline=INK, width=L)
    for x in (130, 170): d.ellipse([(x - 6) * S, 90 * S, (x + 6) * S, 102 * S], fill=INK)
    d.arc([135 * S, 100 * S, 165 * S, 125 * S], 30, 150, fill=INK, width=L)
    return im.resize((300, 330), Image.LANCZOS)
doc = doctor()

def radio(d, x, y, on):
    d.ellipse([x, y, x + 34, y + 34], outline=INK, width=3, fill=BG)
    if on: d.ellipse([x + 7, y + 7, x + 27, y + 27], fill=INK)

for n in range(N):
    im = Image.new('RGBA', (W, H), BG + (255,))
    e = ease((n - 2) / 10)  # lekar ulazi odozdo iza epruvete
    if e > 0: im.alpha_composite(doc, (290, 560 + int(80 * (1 - e))))
    e = ease(n / 9); x = 210 - int(300 * (1 - e))  # epruveta klizi sleva
    im.alpha_composite(tsh, (x + 6, 868)); im.alpha_composite(tube, (x, 860))
    d = ImageDraw.Draw(im)
    for i, (name, val, rng) in enumerate(ROWS):
        a = ease((n - 14 - i * 5) / 8)
        if a <= 0: continue
        y = 1000 + i * 72 + int(20 * (1 - a))
        radio(d, 215, y, i == PICK and n > 44)
        d.text((270, y - 2), name, font=ROW, fill=INK + (int(255 * a),))
        if val and n > 44:  # čip "iskoči" posle štikliranja
            s = back((n - 44) / 8); cx = 270 + ROW.getlength(name) + 24; vw = VAL.getlength(val) + 28
            chip = Image.new('RGBA', (int(vw), 54), CORAL + (255,)); ImageDraw.Draw(chip).text((14, 6), val, font=VAL, fill=INK)
            if s > 0.05:
                chip = chip.resize((max(1, int(vw * s)), max(1, int(54 * s))), Image.BICUBIC)
                im.alpha_composite(chip, (int(cx + (vw - chip.width) / 2), int(y - 6 + (54 - chip.height) / 2)))
            if n > 52: d.text((cx + vw + 16, y - 2), rng, font=ROW, fill=INK + (int(255 * ease((n - 52) / 8)),))
    out = np.asarray(im.convert('RGB'), np.float32) + grain
    sys.stdout.buffer.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
