import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np, cv2
from PIL import Image
import importlib
P = importlib.import_module(sys.argv[4] if len(sys.argv) > 4 else 'polys')
src, maskf, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(outdir, exist_ok=True)
img = cv2.imread(src)[:, :, ::-1].astype(np.float32)
H, W = img.shape[:2]
m = cv2.imread(maskf, 0).astype(np.float32) / 255
# keep largest component (drop scale bar etc.)
n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.3).astype(np.uint8))
big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
keep = cv2.dilate((lab == big).astype(np.uint8), np.ones((15, 15), np.uint8))
m *= keep
# extra manual erase regions
for poly in getattr(P, 'ERASE', []):
    e = np.zeros((H, W), np.uint8); cv2.fillPoly(e, [np.array(poly, np.int32)], 1); m[e > 0] = 0
# background estimate: inpaint ant region at low res
sm = 4
small = cv2.resize(img, (W // sm, H // sm), interpolation=cv2.INTER_AREA).astype(np.uint8)
hole = cv2.dilate((cv2.resize(m, (W // sm, H // sm)) > 0.01).astype(np.uint8), np.ones((9, 9), np.uint8))
bgs = cv2.inpaint(small, hole, 25, cv2.INPAINT_TELEA)
bg = cv2.resize(cv2.GaussianBlur(bgs.astype(np.float32), (0, 0), 6), (W, H), interpolation=cv2.INTER_CUBIC)
# colour decontamination of semi-transparent edges
a = np.clip(m, 0, 1)[..., None]
fg = np.clip((img - (1 - a) * bg) / np.maximum(a, 0.08), 0, 255)
fg = np.where(a > 0.98, img, fg)
# fill legs lying over body: low-pass from body pixels only (normalized conv), high-pass cloned from offset
cover = np.zeros((H, W), np.uint8)
for poly in P.LEGCOVER: cv2.fillPoly(cover, [np.array(poly, np.int32)], 1)
cover = cv2.dilate(cover, np.ones((5, 5), np.uint8))
bodyall = np.zeros((H, W), np.uint8)
for nm in ['HEAD','MESO','WAIST','GASTER']: cv2.fillPoly(bodyall, [np.array(getattr(P,nm), np.int32)], 1)
known = ((m > 0.97) & (bodyall > 0) & (cover == 0)).astype(np.float32)
known = cv2.erode(known, np.ones((7, 7), np.uint8))
def nconv(x, k, s):
    num = cv2.GaussianBlur(x * k[..., None], (0, 0), s); den = cv2.GaussianBlur(k, (0, 0), s)[..., None]
    return num / np.maximum(den, 1e-6), den
fill = None
for s_ in [64, 32, 16, 8, 4]:
    f_, den = nconv(fg, known, s_)
    if fill is None: fill = f_
    else:
        w_ = np.clip(den / 0.25, 0, 1); fill = f_ * w_ + fill * (1 - w_)
low = cv2.GaussianBlur(fg, (0, 0), 6)
hp = fg - low
detail = np.zeros_like(fg)
for poly, (dx, dy) in P.LEGCOVER2:
    pm = np.zeros((H, W), np.uint8); cv2.fillPoly(pm, [np.array(poly, np.int32)], 1); pm = cv2.dilate(pm, np.ones((9, 9), np.uint8))
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    sh = cv2.warpAffine(hp, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT, dst=None) if False else np.roll(np.roll(hp, -dy, 0), -dx, 1)
    detail[pm > 0] = sh[pm > 0]
patched = fill + detail
cvs = cv2.GaussianBlur(cover.astype(np.float32), (0, 0), 2.5)[..., None]
body_rgb = patched * cvs + fg * (1 - cvs)
FLIP = getattr(P, 'FLIP', True)
TIERS = {'hi': 0.5, 'lo': 0.15}
def save_tiers(im, name):
    im.save(os.path.join(outdir, name + '.png'))
    for t, sc in TIERS.items():
        os.makedirs(os.path.join(outdir, t), exist_ok=True)
        w, h = max(2, round(im.width * sc)), max(2, round(im.height * sc))
        # premultiply for resize to avoid dark/grey fringes
        a = np.asarray(im).astype(np.float32) / 255
        pm = a.copy(); pm[..., :3] *= pm[..., 3:4]
        r = cv2.resize(pm, (w, h), interpolation=cv2.INTER_AREA)
        rgb = r[..., :3] / np.maximum(r[..., 3:4], 1e-4)
        if t == 'lo':   # na malim velicinama bele dlake "izbele" telo: blago potamni i zasiti
            g = rgb.mean(-1, keepdims=True); rgb = np.clip((g + (rgb - g) * 1.18) * 0.9, 0, 1)
        out = np.dstack([np.clip(rgb, 0, 1), r[..., 3:4]])
        Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').save(os.path.join(outdir, t, name + '.png'), optimize=True)
meta = {'W': W, 'H': H, 'layers': {}}
def save_layer(name, poly, extra_alpha=None, rgb=body_rgb, feather=1.5):
    pm = np.zeros((H, W), np.uint8); cv2.fillPoly(pm, [np.array(poly, np.int32)], 255)
    pm = cv2.GaussianBlur(pm.astype(np.float32) / 255, (0, 0), feather)
    mm = m.copy()
    mm[cover > 0] = 1  # body under legs is solid
    al = np.minimum(mm, pm)
    if extra_alpha is not None: al = np.minimum(al, extra_alpha)
    # erode 1px + feather
    al = cv2.erode(al, np.ones((3, 3), np.uint8))
    al = cv2.GaussianBlur(al, (0, 0), 0.7)
    ys, xs = np.where(al > 0.01)
    x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    rgba = np.dstack([np.clip(rgb, 0, 255), al * 255])[y0:y1, x0:x1].astype(np.uint8)
    imgL = Image.fromarray(rgba, 'RGBA')
    if FLIP: imgL = imgL.transpose(Image.FLIP_LEFT_RIGHT); fx0 = W - x1
    else: fx0 = x0
    save_tiers(imgL, name)
    meta['layers'][name] = {'x': int(fx0), 'y': int(y0), 'w': int(x1 - x0), 'h': int(y1 - y0)}
for name in ['GASTER', 'WAIST', 'MESO', 'HEAD']:
    save_layer(name.lower(), getattr(P, name))
# leg / antenna strips: rotate so axis is horizontal (proximal end at left), alpha = mask ∩ capsule
def strip(name, p0, p1, half, taper=(1, 1), dark=1.0, extend=0):
    p0 = np.array(p0, np.float32); p1 = np.array(p1, np.float32)
    v = p1 - p0; ln = float(np.hypot(*v)); u = v / ln; nrm = np.array([-u[1], u[0]])
    L = int(ln + 2 * extend); Hh = int(2 * half)
    # sample grid
    xs = np.arange(L, dtype=np.float32) - extend; ys = np.arange(Hh, dtype=np.float32) - half
    gx, gy = np.meshgrid(xs, ys)
    mapx = (p0[0] + gx * u[0] + gy * nrm[0]).astype(np.float32); mapy = (p0[1] + gx * u[1] + gy * nrm[1]).astype(np.float32)
    rgb = cv2.remap(fg, mapx, mapy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    al = cv2.remap(m, mapx, mapy, cv2.INTER_LINEAR)
    t = np.clip(gx / ln, 0, 1); hw = half * (taper[0] * (1 - t) + taper[1] * t)
    cap = np.clip((hw - np.abs(gy)) / 2.0, 0, 1)
    endc = np.clip(np.minimum(gx + extend, ln + extend - gx) / 3.0, 0, 1)
    al = np.minimum(al, cap) * endc
    hsv = cv2.cvtColor(np.clip(rgb,0,255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    greyish = (hsv[..., 1] < 60) & (hsv[..., 2] > 70) & (hsv[..., 2] < 190)
    al = np.where(greyish, al * 0.0, al)
    al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3), np.uint8)), (0, 0), 0.6)
    rgba = np.dstack([np.clip(rgb * dark, 0, 255), al * 255]).astype(np.uint8)
    save_tiers(Image.fromarray(rgba, 'RGBA'), name)
    meta['layers'][name] = {'w': L, 'h': Hh, 'len': ln, 'ext': extend}
for name, spec in P.STRIPS.items():
    strip(name, **spec)
# pivots / hips in flipped coords
def fl(p): return [W - p[0], p[1]] if FLIP else list(p)
meta['pts'] = {k: fl(v) for k, v in P.PTS.items()}
json.dump(meta, open(os.path.join(outdir, 'meta.json'), 'w'), indent=1)
print(json.dumps(meta)[:2000])
