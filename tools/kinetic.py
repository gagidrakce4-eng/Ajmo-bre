"""Kinetički tekst kao u referenci (izmereno frejm po frejm, 30 fps). Crta na PIL RGBA sliku, pa radi i preko Flow klipova.
Efekti (n = trenutni frejm, n0 = početak):
  type_drop   - kucanje, 1 slovo/frejm, slovo upada 3 frejma odozgo (mali tekst sa razmakom: "univerzitet u", "dana")
  fade_blur   - slovo po slovo iz zamućenja i providnosti, razmak 1.5 fr, trajanje 8 fr (veliki naslov: "BERLINU")
  rise        - znak izlazi odozdo iza ivice, razmak ~4 fr, trajanje 10 fr, zamućenje od brzine (brojevi: "80%")
  stretch_x   - reč se raširi iz uske trake za 5 fr (ogroman broj: "14")
  pop         - slika iskoči 0.2 -> 1.04 -> 1 za 10 fr (isečci, stikeri)
  push, rack  - ceo kadar: spori zoom i trenutno zamućenje "traženja fokusa"
"""
from PIL import Image, ImageDraw, ImageFilter

def ease(t): t = min(max(t, 0.0), 1.0); return 1 - (1 - t) ** 3
def back(t): t = min(max(t, 0.0), 1.0); c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2

def _glyph(ch, font, fill):
    l, t, r, b = font.getbbox(ch); g = Image.new('RGBA', (max(1, r) + 4, font.size * 2)); ImageDraw.Draw(g).text((0, 0), ch, font=font, fill=fill)
    return g

def _xs(text, font, x, tracking):  # x pozicija svakog slova (kerning kroz prefiks)
    return [x + font.getlength(text[:i]) + tracking * i for i in range(len(text))]

def width(text, font, tracking=0): return font.getlength(text) + tracking * (len(text) - 1)

def type_drop(im, text, font, x, y, fill, n, n0, per=1, drop=3, tracking=0):
    for i, (ch, cx) in enumerate(zip(text, _xs(text, font, x, tracking))):
        p = (n - n0 - i * per) / drop
        if p < 0 or ch == ' ': continue
        g = _glyph(ch, font, fill); a = ease(p)
        g.putalpha(g.getchannel('A').point(lambda v: int(v * a)))
        im.alpha_composite(g, (int(cx), int(y - font.size * 0.35 * (1 - a))))

def fade_blur(im, text, font, x, y, fill, n, n0, stagger=1.5, dur=8, blur=14, tracking=0):
    for i, (ch, cx) in enumerate(zip(text, _xs(text, font, x, tracking))):
        p = (n - n0 - i * stagger) / dur
        if p <= 0 or ch == ' ': continue
        e = ease(p); g = _glyph(ch, font, fill)
        pad = blur * 2; G = Image.new('RGBA', (g.width + 2 * pad, g.height + 2 * pad)); G.alpha_composite(g, (pad, pad))
        if e < 1: G = G.filter(ImageFilter.GaussianBlur(blur * (1 - e)))
        G.putalpha(G.getchannel('A').point(lambda v: int(v * (0.25 + 0.75 * e) if e < 1 else v)))
        if e < 0.15: G.putalpha(G.getchannel('A').point(lambda v: int(v * e / 0.15)))
        im.alpha_composite(G, (int(cx) - pad, int(y) - pad))

def rise(im, text, font, x, y, fill, n, n0, stagger=4, dur=10, tracking=0, starts=None):
    base = int(y + font.size * 1.25)  # donja ivica iza koje znak izlazi
    for i, (ch, cx) in enumerate(zip(text, _xs(text, font, x, tracking))):
        s = starts[i] if starts else i * stagger
        p = (n - n0 - s) / dur
        if p <= 0 or ch == ' ': continue
        e = ease(p); g = _glyph(ch, font, fill); dy = int(font.size * 1.3 * (1 - e))
        if 0 < e < 0.9:  # zamućenje od brzine, samo vertikalno
            g = g.resize((g.width, max(1, int(g.height * (1 + 0.25 * (1 - e))))), Image.BICUBIC)
        layer = Image.new('RGBA', im.size); layer.alpha_composite(g, (int(cx), int(y) + dy))
        layer.paste((0, 0, 0, 0), (0, base, im.width, im.height))  # maska: ispod ivice se ne vidi
        im.alpha_composite(layer)

def stretch_x(im, text, font, cx, y, fill, n, n0, dur=5, start=0.15):
    w = int(font.getlength(text)) + 8; g = Image.new('RGBA', (w, font.size * 2)); ImageDraw.Draw(g).text((0, 0), text, font=font, fill=fill)
    s = start + (1 - start) * ease((n - n0) / dur)
    if n < n0: return
    g = g.resize((max(1, int(w * s)), g.height), Image.BICUBIC); im.alpha_composite(g, (int(cx - g.width / 2), int(y)))

def pop(im, img, cx, cy, n, n0, dur=10, small=0.2):
    if n < n0: return
    s = small + (1 - small) * back((n - n0) / dur)
    g = img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))), Image.BICUBIC)
    im.alpha_composite(g, (int(cx - g.width / 2), int(cy - g.height / 2)))

def push(im, n, total, amount=0.04):
    z = 1 + amount * n / max(1, total); W, H = im.size
    g = im.resize((int(W * z), int(H * z)), Image.BICUBIC); l, t = (g.width - W) // 2, (g.height - H) // 2
    return g.crop((l, t, l + W, t + H))

def rack(im, n, n0, dur=8, peak=10):
    p = (n - n0) / dur
    if not 0 < p < 1: return im
    return im.filter(ImageFilter.GaussianBlur(peak * (1 - abs(2 * p - 1))))

if __name__ == '__main__':  # samo-provera: efekti počinju prazni i završavaju puni
    from PIL import ImageFont
    import sys
    f = ImageFont.truetype(sys.argv[1] + '/inter-tight-900.ttf', 120)
    def ink(fn, n, **kw):
        im = Image.new('RGBA', (900, 400)); fn(im, 'AB', f, 50, 50, (255, 255, 255, 255), n, 0, **kw); return im.getchannel('A').getbbox()
    for fn in (type_drop, fade_blur, rise):
        assert ink(fn, 0) is None, fn.__name__
        assert ink(fn, 60) is not None, fn.__name__
    im = Image.new('RGBA', (900, 400)); stretch_x(im, '14', f, 450, 50, (255, 255, 255, 255), 2, 0); w2 = im.getchannel('A').getbbox()
    im = Image.new('RGBA', (900, 400)); stretch_x(im, '14', f, 450, 50, (255, 255, 255, 255), 9, 0); w9 = im.getchannel('A').getbbox()
    assert (w2[2] - w2[0]) < (w9[2] - w9[0])
    print('kinetic ok')
