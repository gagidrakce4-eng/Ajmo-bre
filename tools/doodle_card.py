# Čist doodle u stilu reference: velika bela glava iz profila, tanka ravna linija, ljubičast oblačić. PNG 1080x1920.
# shortcut: rep kose liči na punđu i repić oblačića ne dodiruje oblačić; doterati kad zatreba prava scena.
import sys, math
from PIL import Image, ImageDraw, ImageFont
FONTS, OUT = sys.argv[1], sys.argv[2]
S = 2; W, H = 1080 * S, 1920 * S          # supersampling za glatke ivice
BG, INK, LIL = (239, 228, 240), (20, 20, 20), (122, 106, 168)
LW = 4 * S
im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
def P(x, y): return (x * S, y * S)
def circle(cx, cy, r, fill='white'): d.ellipse([P(cx - r, cy - r), P(cx + r, cy + r)], fill=fill, outline=INK, width=LW)
def line(*pts): d.line([P(*p) for p in pts], fill=INK, width=LW, joint='curve')
def smile(cx, cy, r, a0, a1): d.arc([P(cx - r, cy - r), P(cx + r, cy + r)], a0, a1, fill=INK, width=LW)

# lekar (levo), gleda udesno
d.polygon([P(330, 1110), P(430, 1110), P(470, 1420), P(290, 1420)], fill='white', outline=INK, width=LW)  # mantil
line((380, 1112), (380, 1420)); line((330, 1110), (300, 1290)); line((430, 1110), (470, 1260), (420, 1300))  # ruke
d.rectangle([P(395, 1250), P(460, 1330)], fill='white', outline=INK, width=LW)  # fascikla
smile(395, 1150, 30, 20, 160)  # stetoskop
line((340, 1420), (340, 1560)); line((420, 1420), (420, 1560))  # noge
circle(380, 990, 125)  # glava
d.ellipse([P(452, 965), P(466, 979)], fill=INK)  # oko
smile(440, 1000, 26, 20, 80)  # osmeh

# devojčica (desno), gleda ulevo
d.polygon([P(760, 1260), P(800, 1260), P(850, 1450), P(710, 1450)], fill='white', outline=INK, width=LW)
line((765, 1280), (720, 1380)); line((795, 1280), (840, 1380)); line((750, 1450), (750, 1560)); line((810, 1450), (810, 1560))
d.ellipse([P(800, 1090), P(900, 1210)], fill='white', outline=INK, width=LW)  # rep kose
circle(780, 1160, 95)
d.arc([P(690, 1068), P(870, 1180)], 180, 330, fill=INK, width=LW)  # šiške
d.ellipse([P(722, 1150), P(734, 1162)], fill=INK); smile(742, 1180, 20, 100, 160)

# oblačić: glatka nepravilna kontura (zbir 2 sinusa = ruka, ne drhtanje)
cx, cy, rx, ry = 560, 700, 330, 120
pts = [(cx + (rx + 10 * math.sin(3 * t) + 6 * math.sin(5 * t + 1)) * math.cos(t), cy + (ry + 8 * math.sin(4 * t + 2)) * math.sin(t)) for t in [i / 120 * 2 * math.pi for i in range(121)]]
d.line([P(*p) for p in pts], fill=LIL, width=3 * S, joint='curve')
d.line([P(330, 790), P(300, 860), P(330, 850)], fill=LIL, width=3 * S, joint='curve')  # repić ka lekaru
f = ImageFont.truetype(FONTS + '/inter-500.ttf', 62 * S)
for i, t in enumerate(['smanji', 'nerviranje']):
    d.text(((W - f.getlength(t)) / 2 + 40 * S, (640 + i * 70) * S), t, font=f, fill=LIL)
im.resize((1080, 1920), Image.LANCZOS).save(OUT)
