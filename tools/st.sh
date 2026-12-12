#!/usr/bin/env bash
# Probni kadrovi u jednu sliku 960 px (pola rezolucije).  tools/st.sh <Comp> <frame> [frame...] -> out/sheet.jpg
cd "$(dirname "$0")/.."; C=$1; shift
for f in "$@"; do npx remotion still src/index.ts "$C" "out/_s$f.png" --frame=$f --scale=0.5 --browser-executable=/opt/pw-browsers/chromium_headless_shell >/dev/null 2>&1 & done; wait
python3 -c "
import sys;from PIL import Image;fs=sys.argv[1:];n=len(fs);c=2 if n>1 else 1;r=(n+c-1)//c
W=Image.new('RGB',(480*c,270*r))
for i,f in enumerate(fs): W.paste(Image.open(f'out/_s{f}.png').resize((480,270)),((i%c)*480,(i//c)*270))
W.save('out/sheet.jpg',quality=80)" "$@"; rm -f out/_s*.png; echo out/sheet.jpg
