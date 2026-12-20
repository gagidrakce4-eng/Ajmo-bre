"""Isecanje i izbor slika za kartice.
  python3 tools/cutout.py cut  ulaz.jpg izlaz.png [--kind person|object] [--bw] [--edge 8]
  python3 tools/cutout.py rank slika1.jpg slika2.jpg ...      (najbolji kandidat prvi)
Modeli su MIT (BiRefNet). NE koristiti bria-rmbg (nekomercijalna licenca).
"""
import sys, json
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from scipy import ndimage

MODEL = {'person': 'birefnet-portrait', 'object': 'birefnet-general'}
_sess = {}

def mask_of(img, kind):
    from rembg import new_session, remove
    if kind not in _sess: _sess[kind] = new_session(MODEL[kind])
    return np.asarray(remove(img, session=_sess[kind], only_mask=True, post_process_mask=False)).astype(np.float32) / 255

def clean(m):
    """ostrva < 3% glavnog dela napolje, rupe popuni, 1 px skidanja ivice protiv haloa, meka ivica 0.8 px"""
    hard = m > 0.5
    lab, k = ndimage.label(hard)
    if k:
        sizes = ndimage.sum(hard, lab, range(1, k + 1)); keep = [i + 1 for i, s in enumerate(sizes) if s >= 0.03 * sizes.max()]
        hard = np.isin(lab, keep)
    hard = ndimage.binary_fill_holes(hard)
    hard = ndimage.binary_erosion(hard, iterations=1)
    soft = np.where(hard, np.maximum(m, 0.98), np.minimum(m, 0.5) * ndimage.binary_dilation(hard, iterations=2))
    return np.asarray(Image.fromarray((soft * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255

def report(img, m):
    a = m > 0.5; H, W = a.shape; band = max(2, int(0.004 * max(H, W)))
    touch = {s: float(v.mean()) for s, v in {'levo': a[:, :band], 'desno': a[:, -band:], 'gore': a[:band], 'dole': a[-band:]}.items()}
    g = np.asarray(img.convert('L'), np.float32)
    sharp = float(ndimage.laplace(g)[a].var()) if a.any() else 0.0
    comps = ndimage.label(a)[1]
    edge_soft = float(((m > 0.1) & (m < 0.9)).sum() / max(1, a.sum()))  # udeo poluprovidnih piksela: veliko = mutna ivica
    fill = float(a.mean()); bb = Image.fromarray(a.astype(np.uint8) * 255).getbbox() or (0, 0, 0, 0)
    short = min(bb[2] - bb[0], bb[3] - bb[1])
    score = (min(short / 900, 1) * 35 + min(sharp / 400, 1) * 25 + (10 if 0.08 < fill < 0.75 else 0)
             + (15 if comps == 1 else 5) + (15 - 15 * min(edge_soft / 0.08, 1)))
    cut_edges = [s for s, v in touch.items() if v > 0.02]
    score -= 8 * len([e for e in cut_edges if e != 'dole'])  # odsečen subjekat teže se lepi; dole je normalno (poprsje)
    return {'ocena': round(score, 1), 'subjekat_px': short, 'ostrina': round(sharp), 'delova': comps,
            'mutna_ivica': round(edge_soft, 3), 'popunjenost': round(fill, 2), 'odseceno_uz': cut_edges,
            'savet': ('lepi uz ivicu kadra: ' + ', '.join(cut_edges)) if cut_edges else 'ceo subjekat, može bilo gde'}

def cut(src, dst, kind='object', bw=False, edge=0):
    img = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    m = clean(mask_of(img, kind)); rep = report(img, m)
    from pymatting import estimate_foreground_ml  # skida boju pozadine sa ivica (halo)
    fg = estimate_foreground_ml(np.asarray(img, np.float64) / 255, m.astype(np.float64))
    rgb = Image.fromarray((np.clip(fg, 0, 1) * 255).astype(np.uint8))
    if bw: rgb = ImageOps.autocontrast(rgb.convert('L'), cutoff=0.5).convert('RGB')  # kolaž kod reference: c/b fotke
    out = rgb.convert('RGBA'); out.putalpha(Image.fromarray((m * 255).astype(np.uint8)))
    if edge:  # bela papirna ivica
        ring = Image.fromarray((ndimage.binary_dilation(m > 0.5, iterations=edge) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
        paper = Image.new('RGBA', out.size, (250, 247, 240, 0)); paper.putalpha(ring); paper.alpha_composite(out); out = paper
    out.crop(out.getbbox()).save(dst)
    return rep

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'cut':
        kind = a[a.index('--kind') + 1] if '--kind' in a else 'object'
        edge = int(a[a.index('--edge') + 1]) if '--edge' in a else 0
        print(json.dumps(cut(a[1], a[2], kind, '--bw' in a, edge), ensure_ascii=False))
    elif a[0] == 'info':
        kind = a[a.index('--kind') + 1] if '--kind' in a else 'object'
        img = ImageOps.exif_transpose(Image.open(a[1])).convert('RGB')
        print(json.dumps(report(img, clean(mask_of(img, kind))), ensure_ascii=False))
    elif a[0] == 'rank':
        kind = a[a.index('--kind') + 1] if '--kind' in a else 'object'
        files = [f for f in a[1:] if not f.startswith('--') and f != kind]
        import subprocess  # shortcut: proces po slici jer onnxruntime ne vraća memoriju između slika (OOM na 16 GB posle ~3 slike)
        rows = []
        for f in files:
            r = subprocess.run([sys.executable, '-I', __file__, 'info', f, '--kind', kind], capture_output=True, text=True)
            if r.returncode: print('GREŠKA', f, r.stderr[-200:]); continue
            rows.append((json.loads(r.stdout.strip().splitlines()[-1]), f))
        for r, f in sorted(rows, key=lambda x: -x[0]['ocena']): print(r['ocena'], f, r['odseceno_uz'] or '-', r['savet'])
