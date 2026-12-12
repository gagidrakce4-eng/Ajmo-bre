import sys, json, os
from PIL import Image
d = sys.argv[1]; meta = json.load(open(os.path.join(d, 'meta.json')))
bgc = (60, 42, 30)
cv = Image.new('RGBA', (meta['W'], meta['H']), bgc + (255,))
for n in ['gaster', 'waist', 'meso', 'head']:
    L = meta['layers'][n]; im = Image.open(os.path.join(d, n + '.png'))
    cv.alpha_composite(im, (L['x'], L['y']))
y = 950; x = 50
for n in ['femur', 'tibia', 'tibia2', 'tarsus', 'funic']:
    im = Image.open(os.path.join(d, n + '.png')); cv.alpha_composite(im, (x, y)); x += im.width + 30
cv.convert('RGB').crop((0, 150, 2048, 1100)).save(sys.argv[2])
