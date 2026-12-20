# Tri kartice po izmerenom receptu: "univerzitet u / BEOGRADU", "80%", "14 dana". rawvideo RGB stdout.
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, sys.argv[1] + '/tools'); import kinetic as K
FO = sys.argv[1] + '/assets/fonts'; CUT = Image.open(sys.argv[2]).convert('RGBA')
W, H = 1080, 1920; RED, CREAM, PEACH, YEL = (206, 46, 58), (250, 235, 170), (247, 228, 200), (245, 214, 60)
big = ImageFont.truetype(FO + '/anton.ttf', 230); huge = ImageFont.truetype(FO + '/anton.ttf', 470)
sm = ImageFont.truetype(FO + '/inter-500.ttf', 46)
cut = CUT.crop(CUT.getbbox()); cut = cut.resize((520, int(cut.height * 520 / cut.width)))
grain = np.random.default_rng(3).normal(0, 4, (H, W, 1)).astype(np.float32)
def bg(c): return Image.new('RGBA', (W, H), c + (255,))
def out(im): sys.stdout.buffer.write(np.clip(np.asarray(im.convert('RGB'), np.float32) + grain, 0, 255).astype(np.uint8).tobytes())
assert K.width('80%', huge) < W - 80 and K.width('BEOGRADU', big) < W - 80
for n in range(45):  # 1) BEOGRADU
    im = bg(RED); t = 'univerzitet u'; tr = 10
    K.type_drop(im, t, sm, (W - K.width(t, sm, tr)) / 2, 620, CREAM, n, 4, tracking=tr)
    t2 = 'BEOGRADU'; K.fade_blur(im, t2, big, (W - K.width(t2, big)) / 2, 680, CREAM, n, 11)
    K.pop(im, cut, W - 230, H - 150, n, 16, dur=12)
    out(K.push(im, n, 45))
for n in range(45):  # 2) 80%
    im = bg(RED); K.pop(im, cut, W - 230, H - 150, n, 1, dur=12)
    t = '80%'; x = (W - K.width(t, huge)) / 2
    K.rise(im, t, huge, x, 560, CREAM, n, 4, starts=[0, 3, 11])
    out(K.push(im, n, 45, 0.06))
for n in range(50):  # 3) 14 dana
    im = bg(PEACH); K.stretch_x(im, '14', huge, W / 2, 520, (214, 52, 64, 255), n, 1)
    K.pop(im, cut, W - 230, H - 150, n, 9, dur=11)
    t = 'dana'; K.type_drop(im, t, sm.font_variant(size=70), 150, 1450, YEL, n, 16, per=2)
    out(K.rack(K.push(im, n, 50), n, 13, dur=8))
