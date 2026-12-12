"""Nest geometry for the photoreal harvester-ant cross-section (step 1 of 2).

Run with system python (numpy + scipy + PIL):
    python3 tools/nest_geom.py
then render with Blender (step 2):
    /opt/blender-4.5.17-linux-x64/blender -b -P tools/blender_nest.py -- [--preview] [--samples 40]
then (step 3) flatten to JPG + downscaled preview:
    python3 tools/nest_geom.py --post

Produces (panel space = 1920x1080, surface at y=0):
  build/nest/height.npy      heightfield (panel px units, z<0 = carved into the cut face), 1 sample / panel px
  public/ant/nest/cavity_mask.png   3840x2160, white = cavity
  public/ant/nest/geometry.json     shaft + chamber outlines + floor polylines (panel px)
Layout follows the `Section` component in src/AntTest.tsx (SHAFT / CH), after Tschinkel 2004 casts:
one wandering vertical shaft, flat-floored lobed pancake chambers, larger near the top.
"""
import json, os
import numpy as np
from scipy import ndimage
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'ant', 'nest')
BUILD = os.path.join(ROOT, 'build', 'nest')
os.makedirs(OUT, exist_ok=True); os.makedirs(BUILD, exist_ok=True)

if '--post' in __import__('sys').argv:
    im = Image.open(os.path.join(OUT, 'section.png')).convert('RGBA')
    bg = Image.new('RGBA', im.size, (58, 40, 30, 255)); bg.alpha_composite(im)
    bg.convert('RGB').save(os.path.join(OUT, 'section.jpg'), quality=93, subsampling=0, optimize=True)
    bg.convert('RGB').resize((1280, 720), Image.LANCZOS).save(os.path.join(BUILD, 'section_preview.jpg'), quality=88)
    print('wrote section.jpg + build/nest/section_preview.jpg'); raise SystemExit

W, H, SS = 1920, 1080, 2          # panel size, supersample for mask
SX = 958
SHAFT = [[SX, -30], [SX, 0], [SX - 9, 70], [SX - 2, 150], [SX + 11, 230], [SX + 4, 330], [SX - 10, 430], [SX - 3, 520],
         [SX + 10, 610], [SX + 2, 700], [SX - 8, 790], [SX, 880]]
CH = [[1050, 120, 250, 30], [870, 262, 215, 28], [1050, 430, 165, 25], [840, 630, 150, 32], [1020, 850, 100, 21]]
DEPTH = 70.0                      # how far cavities go into the cut face (panel px)
rng = np.random.default_rng(7)


def catmull(pts, n=24):
    P = np.array(pts, float); P = np.vstack([P[0], P, P[-1]]); out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-2]); return np.array(out)


def lobes(u, k, amp, seed):
    r = np.random.default_rng(seed); s = np.zeros_like(u)
    for f in range(1, k + 1):
        s += r.uniform(0.4, 1.0) / f ** 0.6 * np.sin(np.pi * f * (u + 1) * r.uniform(0.8, 1.2) + r.uniform(0, 6.28))
    return amp * s / k ** 0.5


# ---------- supersampled cavity mask ----------
ys, xs = np.mgrid[0:H * SS, 0:W * SS].astype(np.float32) / SS + 0.5 / SS
mask = np.zeros((H * SS, W * SS), np.float32)

# shaft: distance to smooth polyline, half-width ~13-15 px, funnel/crater at the surface entrance
sp = catmull(SHAFT)
half = 13.0 + 2.6 * np.sin(sp[:, 1] / 41.0) + 1.6 * np.sin(sp[:, 1] / 17.0 + 1.3) + 1.2 * np.sin(sp[:, 1] / 7.0 + 0.4)   # uneven width
half += 11.0 * np.clip(1 - sp[:, 1] / 34.0, 0, 1) ** 2.2   # funnel-shaped entrance at the surface
for (x0, y0), (x1, y1), h0 in zip(sp[:-1], sp[1:], half[:-1]):
    lo_y, hi_y = int(max(0, (min(y0, y1) - 40) * SS)), int(min(H * SS, (max(y0, y1) + 40) * SS))
    lo_x, hi_x = int(max(0, (min(x0, x1) - 40) * SS)), int(min(W * SS, (max(x0, x1) + 40) * SS))
    if hi_y <= lo_y: continue
    X, Y = xs[lo_y:hi_y, lo_x:hi_x], ys[lo_y:hi_y, lo_x:hi_x]
    dx, dy = x1 - x0, y1 - y0; L2 = dx * dx + dy * dy + 1e-9
    t = np.clip(((X - x0) * dx + (Y - y0) * dy) / L2, 0, 1)
    d = np.hypot(X - (x0 + t * dx), Y - (y0 + t * dy))
    mask[lo_y:hi_y, lo_x:hi_x] = np.maximum(mask[lo_y:hi_y, lo_x:hi_x], (d < h0).astype(np.float32))

# chambers: flat floor (same law as floorY in AntTest.tsx), domed lobed ceiling, irregular ends
chambers = []
for i, (cx, cy, rx, ry) in enumerate(CH):
    eL, eR = 1 + rng.uniform(-0.04, 0.06), 1 + rng.uniform(-0.04, 0.06)
    xs_c = np.arange(int((cx - rx * eL) * SS), int((cx + rx * eR) * SS) + 1) / SS
    u = np.where(xs_c < cx, (xs_c - cx) / (rx * eL), (xs_c - cx) / (rx * eR))
    env = np.clip(1 - u * u, 0, 1)
    top = cy - ry * 1.35 * env ** 0.5 * (1 + lobes(u, 5, 0.22, 100 + i))
    bot = cy + ry * 0.4 * env ** 0.7 + lobes(u, 3, 0.9, 200 + i) * env ** 0.3
    for j, x in enumerate(xs_c):
        c = int(x * SS)
        if 0 <= c < W * SS:
            mask[int(max(0, top[j] * SS)):int(min(H * SS, bot[j] * SS)) + 1, c] = 1
    chambers.append(dict(cx=cx, cy=cy, rx=rx, ry=ry, x0=float(xs_c[0]), x1=float(xs_c[-1])))

# crumbly edges: perturb the mask boundary with 2-octave noise
def fnoise(shape, sigma, seed):
    n = np.random.default_rng(seed).standard_normal(shape).astype(np.float32)
    n = ndimage.gaussian_filter(n, sigma); return n / (n.std() + 1e-9)
soft = ndimage.gaussian_filter(mask, 2.0 * SS)
soft += 0.12 * fnoise(mask.shape, 3 * SS, 11) + 0.10 * fnoise(mask.shape, 1.0 * SS, 12) + 0.06 * fnoise(mask.shape, 0.5 * SS, 13)
cav = soft > 0.5
cav = ndimage.binary_opening(cav, iterations=1)
lab, nlab = ndimage.label(cav)
cav = lab == (np.argmax(np.bincount(lab.ravel())[1:]) + 1)                 # drop stray specks
Image.fromarray((cav * 255).astype(np.uint8)).save(os.path.join(OUT, 'cavity_mask.png'), optimize=True)

# ---------- heightfield at 1 sample / panel px (vertex grid incl. 1 px border) ----------
cav1 = ndimage.zoom(cav.astype(np.float32), 1 / SS, order=1)            # H x W
b = ndimage.gaussian_filter(cav1, 5.0)
inside = cav1 > 0.5
prof = np.clip((b - 0.35) / 0.55, 0, 1)
prof = np.where(inside, np.maximum(prof, 0.25), prof * 0.5)             # sharp lip at the opening
prof = prof ** 0.75
backwall = 1 + 0.18 * fnoise(b.shape, 9, 21)                           # uneven back wall
height = -DEPTH * prof * backwall
# slight bulge of the cut face + a few shovel/scrape undulations (cut face is not a perfect plane)
height += 2.5 * fnoise(b.shape, 60, 31) + 1.2 * fnoise(b.shape, 18, 32)
np.save(os.path.join(BUILD, 'height.npy'), height.astype(np.float32))

# ---------- geometry.json: outlines + floor polylines from the FINAL mask ----------
def floor_line(c):
    """bottom edge of the chamber cavity per x; where the shaft opens below the floor, fall back to the floor law."""
    pts = []
    for x in range(int(c['x0']) + 2, int(c['x1']) - 1, 4):
        col = cav[:, x * SS]
        u = (x - c['cx']) / c['rx']; law = c['cy'] + c['ry'] * 0.4 * max(0, 1 - u * u) ** 0.7
        y0, y1 = int((c['cy'] - c['ry'] * 1.4) * SS), int((law + 8) * SS)
        run = np.where(col[y0:y1])[0]
        if len(run) == 0: continue
        y = y0 + run[-1]
        if y >= y1 - 1 and col[min(y + 1, len(col) - 1)]: yf = law     # shaft continues downward here
        else: yf = (y + 1) / SS
        pts.append([x, round(float(yf), 1)])
    return pts

geo = dict(panel=[W, H], surface_y=0, image='section.jpg', image_rgba='section.png', ao='ao.png', mask='cavity_mask.png', image_size=[W * SS, H * SS], cavity_depth_px=DEPTH,
           note='All coords in 1920x1080 panel px. floor = list of [x, y] where y is the bottom edge of the cavity (where an ant stands). '
                'floorY(x) ~= cy + ry*0.4*(1-u^2)^0.7, u=(x-cx)/rx, +/- 2 px.',
           shaft=dict(centerline=[[round(float(x), 1), round(float(y), 1)] for x, y in sp[::4] if y >= 0],
                      half_width=[round(float(h), 1) for (x, y), h in zip(sp[::4], half[::4]) if y >= 0]),
           chambers=[])
for i, c in enumerate(chambers):
    fl = floor_line(c)
    geo['chambers'].append(dict(id=i, queen=(i == 3), cx=c['cx'], cy=c['cy'], rx=c['rx'], ry=c['ry'],
                                x_range=[round(c['x0'], 1), round(c['x1'], 1)], floor=fl))
    dev = [abs(y - (c['cy'] + c['ry'] * 0.4 * max(0, 1 - ((x - c['cx']) / c['rx']) ** 2) ** 0.7)) for x, y in fl]
    print(f'chamber {i}: {len(fl)} floor pts, max dev from floorY law {max(dev):.1f}px, mean {np.mean(dev):.1f}px')
json.dump(geo, open(os.path.join(OUT, 'geometry.json'), 'w'), indent=1)
print('cavity fraction', cav.mean())
