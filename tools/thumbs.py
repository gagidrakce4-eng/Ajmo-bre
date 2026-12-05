"""Thumbnail varijante za YouTube Test & Compare + provera na telefonu.
Upotreba: python tools/thumbs.py episodes/<ep>
Čita episodes/<ep>/thumb/variants.json = lista props-a za kompoziciju ThumbDoc (src/ThumbDoc.tsx).
Pravi out/thumbs/<ep>_<A|B|C>.png (1280x720) i out/thumbs/<ep>_mobile.png: svaka varijanta u veličini
kakvu vidi telefon (~360 px) i najmanjoj (168 px, predlozi sa strane) - ako se tu ne čita, tekst je preveliki/presitan."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw
ep = os.path.normpath(sys.argv[1]); name = os.path.basename(ep)
V = json.load(open(os.path.join(ep, 'thumb', 'variants.json'), encoding='utf-8'))
os.makedirs('out/thumbs', exist_ok=True)
outs = []
for i, v in enumerate(V):
    tag = 'ABC'[i]; pj = f'out/thumbs/{name}_{tag}.json'; png = f'out/thumbs/{name}_{tag}.png'
    json.dump(v, open(pj, 'w', encoding='utf-8'))
    subprocess.run(f'npx remotion still src/index.ts ThumbDoc {png} --props={pj} --log=error', shell=True, check=True)
    outs.append(png)
W = 360; H = 202; s = 168; sh = 94
sheet = Image.new('RGB', (40 + len(outs) * (W + 40), H + sh + 90), (15, 15, 15))
d = ImageDraw.Draw(sheet)
for i, p in enumerate(outs):
    im = Image.open(p).convert('RGB'); x = 40 + i * (W + 40)
    sheet.paste(im.resize((W, H), Image.LANCZOS), (x, 40)); sheet.paste(im.resize((s, sh), Image.LANCZOS), (x, 60 + H))
    d.text((x, 14), 'ABC'[i], fill=(230, 230, 230))
sheet.save(f'out/thumbs/{name}_mobile.png'); print('ok', outs)
