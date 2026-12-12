"""Photoreal cut-away soil profile with a Pogonomyrmex nest (step 2 of 2).

    python3 tools/nest_geom.py                                   # geometry, mask, heightfield, geometry.json
    /opt/blender-4.5.17-linux-x64/blender -b -P tools/blender_nest.py -- [--preview] [--samples N]

1 Blender unit = 1 panel px (panel 1920x1080, surface at y=0, X right, Blender Y = -panel y, Z = out of the cut face).
Orthographic camera looking straight at the cut face, rendered at 3840x2160 (2x panel) with Cycles CPU + OIDN.
Textures: Poly Haven CC0 (downloaded to /opt/nest_tex if missing; see public/ant/nest/credits.json).
"""
import bpy, bmesh, math, os, sys, time, json, random, subprocess
import numpy as np
from mathutils import Vector, Euler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'ant', 'nest')
BUILD = os.path.join(ROOT, 'build', 'nest')
TEX = '/opt/nest_tex'
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
PREVIEW = '--preview' in argv
SAMPLES = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else (24 if PREVIEW else 96)
W, H = 1920, 1080
TEXSETS = ['excavated_soil_wall', 'red_mud_stones', 'gravelly_sand']
random.seed(5); rng = np.random.default_rng(5)

# ---------------- textures ----------------
os.makedirs(TEX, exist_ok=True)
for k in TEXSETS:
    for m in ['diff', 'disp', 'nor_gl', 'rough']:
        f = os.path.join(TEX, f'{k}_{m}_4k.jpg')
        if not os.path.exists(f):
            subprocess.run(['curl', '-sSfo', f, f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/{k}/{k}_{m}_4k.jpg'], check=True)

# ---------------- scene ----------------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
height = np.load(os.path.join(BUILD, 'height.npy'))            # H x W, panel px
hp = np.pad(height, 10, mode='edge')                            # grid spans -10..W+10 / -10..H+10

def hsample(x, y):
    xi = int(np.clip(round(x) + 10, 0, hp.shape[1] - 1)); yi = int(np.clip(round(y) + 10, 0, hp.shape[0] - 1))
    return float(hp[yi, xi])

# ---- cut-face mesh (heightfield; cavities carved into the face) ----
t0 = time.time()
gh, gw = hp.shape
xs = np.arange(gw, dtype=np.float32) - 10; ys = np.arange(gh, dtype=np.float32) - 10
X, Y = np.meshgrid(xs, ys)
co = np.stack([X, -Y, hp], -1).reshape(-1, 3).astype(np.float32)
ii = np.arange(gh * gw).reshape(gh, gw)
quads = np.stack([ii[:-1, :-1], ii[1:, :-1], ii[1:, 1:], ii[:-1, 1:]], -1).reshape(-1, 4)
me = bpy.data.meshes.new('face')
me.vertices.add(len(co)); me.vertices.foreach_set('co', co.ravel())
me.loops.add(quads.size); me.loops.foreach_set('vertex_index', quads.ravel().astype(np.int32))
me.polygons.add(len(quads)); me.polygons.foreach_set('loop_start', np.arange(0, quads.size, 4, dtype=np.int32))
me.update(calc_edges=True)
me.polygons.foreach_set('use_smooth', np.ones(len(quads), bool))
face = bpy.data.objects.new('face', me); sc.collection.objects.link(face)
print(f'mesh {len(co)} verts in {time.time() - t0:.1f}s')

# ---------------- node helpers ----------------
def mat_new(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); return m, nt

def N(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        if k.startswith('i_'): n.inputs[k[2:].replace('_', ' ') if not k[2:].isdigit() else int(k[2:])].default_value = v
        else: setattr(n, k, v)
    return n

def L(nt, a, b): nt.links.new(a, b)

def math_(nt, op, a, b=None, clamp=False):
    n = N(nt, 'ShaderNodeMath', operation=op, use_clamp=clamp)
    for idx, v in enumerate([a, b]):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[idx].default_value = v
        else: L(nt, v, n.inputs[idx])
    return n.outputs[0]

def mix_rgb(nt, fac, a, b, blend='MIX'):
    n = N(nt, 'ShaderNodeMix', data_type='RGBA', blend_type=blend)
    for sock, v in [(0, fac), (6, a), (7, b)]:
        if isinstance(v, (int, float)): n.inputs[sock].default_value = v
        elif isinstance(v, tuple): n.inputs[sock].default_value = v
        else: L(nt, v, n.inputs[sock])
    return n.outputs[2]

def img(nt, path, vec, noncolor=False):
    im = bpy.data.images.load(path, check_existing=True)
    if noncolor: im.colorspace_settings.name = 'Non-Color'
    n = N(nt, 'ShaderNodeTexImage', image=im, interpolation='Cubic' if not noncolor else 'Linear')
    L(nt, vec, n.inputs['Vector']); return n

def ramp(nt, fac, stops):
    n = N(nt, 'ShaderNodeValToRGB'); el = n.color_ramp.elements
    while len(el) > 1: el.remove(el[-1])
    el[0].position, el[0].color = stops[0][0], (*stops[0][1], 1)
    for p, c in stops[1:]: e = el.new(p); e.color = (*c, 1)
    L(nt, fac, n.inputs[0]); return n.outputs[0]

# ---------------- soil material ----------------
TILE = {'excavated_soil_wall': 1150.0, 'red_mud_stones': 620.0, 'gravelly_sand': 520.0}   # panel px per texture tile
soil, nt = mat_new('soil')
out = N(nt, 'ShaderNodeOutputMaterial')
tc = N(nt, 'ShaderNodeTexCoord')
sep = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], sep.inputs[0])
ypan = math_(nt, 'MULTIPLY', sep.outputs[1], -1.0)                 # panel y (0 = surface)
zdep = sep.outputs[2]

def mapping(scale, rot, off):
    m = N(nt, 'ShaderNodeMapping'); L(nt, tc.outputs['Object'], m.inputs['Vector'])
    m.inputs['Scale'].default_value = (1 / scale, 1 / scale, 1 / scale)
    m.inputs['Rotation'].default_value = (0, 0, rot); m.inputs['Location'].default_value = off
    return m.outputs[0]

sets = {}
for k, rot, off in [('excavated_soil_wall', 0.0, (0.31, 0.12, 0)), ('red_mud_stones', 0.6, (0.5, 0.2, 0)), ('gravelly_sand', -0.3, (0.27, 0.71, 0))]:
    v = mapping(TILE[k], rot, off)
    sets[k] = dict(diff=img(nt, f'{TEX}/{k}_diff_4k.jpg', v).outputs[0],
                   disp=img(nt, f'{TEX}/{k}_disp_4k.jpg', v, True).outputs[0],
                   nor=img(nt, f'{TEX}/{k}_nor_gl_4k.jpg', v, True).outputs[0],
                   rough=img(nt, f'{TEX}/{k}_rough_4k.jpg', v, True).outputs[0])
# a second, differently scaled sample of the main soil to break up tiling
v2 = mapping(1730.0, 1.9, (0.61, 0.33, 0))
sets['A2'] = dict(diff=img(nt, f'{TEX}/excavated_soil_wall_diff_4k.jpg', v2).outputs[0],
                  disp=img(nt, f'{TEX}/excavated_soil_wall_disp_4k.jpg', v2, True).outputs[0],
                  nor=img(nt, f'{TEX}/excavated_soil_wall_nor_gl_4k.jpg', v2, True).outputs[0],
                  rough=img(nt, f'{TEX}/excavated_soil_wall_rough_4k.jpg', v2, True).outputs[0])

def noise(scale, detail=4, rough=0.55, dim='3D', vec=None):
    n = N(nt, 'ShaderNodeTexNoise', noise_dimensions=dim)
    n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
    if dim == '1D': L(nt, vec, n.inputs['W'])
    else: L(nt, vec if vec is not None else tc.outputs['Object'], n.inputs['Vector'])
    return n.outputs['Fac']

nA = noise(1 / 700.0, 3)                                            # A vs A2 blend
nG = noise(1 / 260.0, 3)                                            # gravel lenses
nW = noise(1 / 420.0, 2)                                            # strata warp
ywarp = math_(nt, 'ADD', ypan, math_(nt, 'MULTIPLY', math_(nt, 'SUBTRACT', nW, 0.5), 90.0))
ywarp = math_(nt, 'ADD', ywarp, math_(nt, 'MULTIPLY', math_(nt, 'SUBTRACT', noise(1 / 110.0, 3), 0.5), 26.0))
# top reddish sand horizon (0..~140 px), wavy lower boundary
f_top = math_(nt, 'SUBTRACT', 1.0, math_(nt, 'DIVIDE', math_(nt, 'SUBTRACT', ywarp, 60.0), 120.0), clamp=True)
# gravel: patchy everywhere + two gravelly strata
gband = ramp(nt, math_(nt, 'DIVIDE', ywarp, 1080.0), [(0.0, (0.15,) * 3), (0.27, (0.15,) * 3), (0.31, (0.75,) * 3), (0.36, (0.2,) * 3),
                                                       (0.66, (0.15,) * 3), (0.70, (0.7,) * 3), (0.74, (0.15,) * 3), (1.0, (0.25,) * 3)])
f_grav = math_(nt, 'MULTIPLY', math_(nt, 'MULTIPLY', math_(nt, 'SUBTRACT', nG, 0.35), 2.2, clamp=True), gband, clamp=True)
f_A2 = math_(nt, 'MULTIPLY', math_(nt, 'SUBTRACT', nA, 0.35), 3.0, clamp=True)

def layered(key):
    a = mix_rgb(nt, f_A2, sets['excavated_soil_wall'][key], sets['A2'][key])
    a = mix_rgb(nt, f_grav, a, sets['gravelly_sand'][key])
    return mix_rgb(nt, f_top, a, sets['red_mud_stones'][key])

base = layered('diff'); dsp = layered('disp'); nor = layered('nor'); rgh = layered('rough')
# de-saturate/flatten the source albedos a bit, then grade by depth (reddish desert sand -> darker brown)
hsv = N(nt, 'ShaderNodeHueSaturation'); hsv.inputs['Saturation'].default_value = 0.72; L(nt, base, hsv.inputs['Color'])
yn = math_(nt, 'DIVIDE', ywarp, 1080.0)
grade0 = ramp(nt, yn, [(0.00, (1.30, 0.82, 0.66)), (0.08, (1.24, 0.82, 0.67)), (0.17, (0.98, 0.80, 0.68)),
                       (0.45, (0.82, 0.71, 0.62)), (0.75, (0.70, 0.62, 0.55)), (1.00, (0.58, 0.51, 0.46))])
grade1 = ramp(nt, yn, [(0.00, (1.30, 0.82, 0.66)), (0.08, (1.24, 0.82, 0.67)), (0.15, (1.05, 0.82, 0.68)), (0.19, (0.90, 0.78, 0.68)),
                       (0.28, (0.92, 0.80, 0.69)), (0.31, (1.03, 0.91, 0.78)), (0.35, (0.90, 0.78, 0.68)), (0.48, (0.80, 0.69, 0.61)),
                       (0.56, (0.72, 0.62, 0.55)), (0.66, (0.74, 0.65, 0.57)), (0.70, (0.86, 0.76, 0.66)), (0.74, (0.70, 0.62, 0.55)),
                       (0.86, (0.63, 0.55, 0.49)), (1.00, (0.58, 0.51, 0.46))])
fband = math_(nt, 'MULTIPLY', math_(nt, 'SUBTRACT', noise(1 / 380.0, 2), 0.3), 2.5, clamp=True)   # strata fade in/out laterally
grade = mix_rgb(nt, fband, grade0, grade1)
fine = N(nt, 'ShaderNodeMapRange'); L(nt, noise(1 / 90.0, 5, 0.6), fine.inputs[0])
fine.inputs[3].default_value = 0.86; fine.inputs[4].default_value = 1.12      # mottling
col = mix_rgb(nt, 1.0, hsv.outputs[0], grade, 'MULTIPLY')
col = mix_rgb(nt, 1.0, col, fine.outputs[0], 'MULTIPLY')
# cavity interiors: darker, slightly smoother, dusty (depth below the face)
f_cav = math_(nt, 'DIVIDE', math_(nt, 'MULTIPLY', zdep, -1.0), 70.0, clamp=True)
col = mix_rgb(nt, math_(nt, 'MULTIPLY', f_cav, 1.0), col, mix_rgb(nt, 1.0, col, (0.42, 0.38, 0.36, 1), 'MULTIPLY'))

bsdf = N(nt, 'ShaderNodeBsdfPrincipled')
L(nt, col, bsdf.inputs['Base Color'])
rr = N(nt, 'ShaderNodeMapRange'); L(nt, rgh, rr.inputs[0]); rr.inputs[3].default_value = 0.78; rr.inputs[4].default_value = 1.0
L(nt, rr.outputs[0], bsdf.inputs['Roughness'])
nm = N(nt, 'ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 1.0; L(nt, nor, nm.inputs['Color'])
L(nt, nm.outputs[0], bsdf.inputs['Normal'])
# transparent above the (slightly ragged) ground surface
edge = math_(nt, 'ADD', 3.0, math_(nt, 'MULTIPLY', noise(1 / 25.0, 3, 0.6, '1D', sep.outputs[0]), 6.0))
alpha = math_(nt, 'GREATER_THAN', ypan, math_(nt, 'SUBTRACT', edge, 3.0))
L(nt, alpha, bsdf.inputs['Alpha'])
L(nt, bsdf.outputs[0], out.inputs['Surface'])
dnode = N(nt, 'ShaderNodeDisplacement'); dnode.inputs['Midlevel'].default_value = 0.5; dnode.inputs['Scale'].default_value = 7.0
L(nt, dsp, dnode.inputs['Height']); L(nt, dnode.outputs[0], out.inputs['Displacement'])
soil.displacement_method = 'BOTH'
face.data.materials.append(soil)

# ---------------- pebbles (embedded in the face) ----------------
cav_mask = height < -3.0
_t = bmesh.new(); bmesh.ops.create_icosphere(_t, subdivisions=1, radius=1.0)
TV = np.array([v.co[:] for v in _t.verts], np.float32); TF = np.array([[v.index for v in f.verts] for f in _t.faces], np.int32); _t.free()
P_V, P_F = [], []
def add_pebble(x, y, r, zc, squash=(1, 0.75, 0.6), jitter=0.3):
    v = TV * (1 + rng.uniform(-jitter, jitter, (len(TV), 1))).astype(np.float32)
    v = v * np.array(squash, np.float32) * r
    R = np.array(Euler((random.uniform(0, 6.3), random.uniform(0, 6.3), random.uniform(0, 6.3))).to_matrix(), np.float32)
    v = v @ R.T + np.array([x, -y, zc], np.float32)
    P_V.append(v)

n_peb = 0
for _ in range(16000):
    x, y = random.uniform(-5, W + 5), random.uniform(2, H + 5)
    # density: higher in the two gravel strata and in the top horizon
    yy = y / H; dens = 0.35 + 0.9 * math.exp(-((yy - 0.33) / 0.03) ** 2) + 0.8 * math.exp(-((yy - 0.70) / 0.03) ** 2) + 0.4 * (yy < 0.12)
    if random.random() > dens / 1.5: continue
    xi, yi = int(np.clip(x, 0, W - 1)), int(np.clip(y, 0, H - 1))
    if cav_mask[max(0, yi - 2):yi + 3, max(0, xi - 2):xi + 3].any(): continue      # grains may stick out of cavity rims
    r = min(14.0, 0.9 + rng.pareto(2.1) * 2.1)                         # mostly grain/ant-size, few larger stones
    add_pebble(x, y, r, hsample(x, y) - r * random.uniform(0.3, 0.7), (1, random.uniform(0.5, 0.9), random.uniform(0.4, 0.7)))
    n_peb += 1
# a few stones poking above the ragged surface line
for _ in range(60):
    x = random.uniform(0, W); r = random.uniform(1.5, 5.5)
    add_pebble(x, random.uniform(1, 6), r, -r * 0.4)
# harvester-ant granary: seed caches on the floors of the upper chambers
geo = json.load(open(os.path.join(OUT, 'geometry.json')))
n_seed = 0; seed_start = len(P_V)
for ch in geo['chambers'][:3]:
    fl = ch['floor']
    for cl in range(3):
        k = random.randrange(len(fl) // 6, len(fl) * 5 // 6); fx, fy = fl[k]
        if abs(fx - 958) < 30: continue
        for _ in range(random.randint(12, 26)):
            x = fx + random.gauss(0, 9); y = fy - 2.2 - abs(random.gauss(0, 2.2))
            add_pebble(x, y, random.uniform(1.6, 2.4), hsample(x, y + 3) * random.uniform(0.35, 0.9), (1, 0.6, 0.55), 0.08)
            n_seed += 1
# loose soil crumbs on every chamber floor (pebble material)
crumbs = []
for ch in geo['chambers']:
    for _ in range(int(ch['rx'] * 0.15)):
        fx, fy = random.choice(ch['floor'])
        if abs(fx - 958) < 18: continue
        crumbs.append((fx + random.uniform(-2, 2), fy - random.uniform(0.6, 2.2), random.uniform(0.7, 2.0)))
for x, y, r in crumbs: add_pebble(x, y, r, hsample(x, y + 3) * random.uniform(0.55, 0.95))

def build(name, verts):
    pv = np.concatenate(verts); pf = np.concatenate([TF + i * len(TV) for i in range(len(verts))])
    pm = bpy.data.meshes.new(name); pm.vertices.add(len(pv)); pm.vertices.foreach_set('co', pv.ravel())
    pm.loops.add(pf.size); pm.loops.foreach_set('vertex_index', pf.ravel())
    pm.polygons.add(len(pf)); pm.polygons.foreach_set('loop_start', np.arange(0, pf.size, 3, dtype=np.int32))
    pm.update(calc_edges=True); pm.polygons.foreach_set('use_smooth', np.ones(len(pf), bool))
    o = bpy.data.objects.new(name, pm); sc.collection.objects.link(o); return o
pebbles = build('pebbles', P_V[:seed_start] + P_V[seed_start + n_seed:])
seeds = build('seeds', P_V[seed_start:seed_start + n_seed])
print('pebbles', n_peb, 'seeds', n_seed, f't={time.time() - t0:.1f}s')

pmat, nt = mat_new('pebble')
out = N(nt, 'ShaderNodeOutputMaterial'); geo_n = N(nt, 'ShaderNodeNewGeometry'); tcp = N(nt, 'ShaderNodeTexCoord')
pcol = ramp(nt, geo_n.outputs['Random Per Island'], [
    (0.00, (0.42, 0.37, 0.31)), (0.04, (0.40, 0.35, 0.29)), (0.05, (0.33, 0.21, 0.14)), (0.40, (0.30, 0.17, 0.10)),
    (0.41, (0.20, 0.17, 0.15)), (0.58, (0.25, 0.22, 0.19)), (0.59, (0.38, 0.27, 0.18)), (0.80, (0.34, 0.24, 0.16)),
    (0.81, (0.09, 0.075, 0.065)), (1.00, (0.12, 0.10, 0.085))])
pn = N(nt, 'ShaderNodeTexNoise'); pn.inputs['Scale'].default_value = 0.9; pn.inputs['Detail'].default_value = 6
L(nt, tcp.outputs['Object'], pn.inputs['Vector'])
pmr = N(nt, 'ShaderNodeMapRange'); L(nt, pn.outputs['Fac'], pmr.inputs[0]); pmr.inputs[3].default_value = 0.7; pmr.inputs[4].default_value = 1.2
pc = mix_rgb(nt, 1.0, pcol, pmr.outputs[0], 'MULTIPLY')
# dusty film of soil on the stones
pc = mix_rgb(nt, 0.55, pc, (0.27, 0.17, 0.10, 1))
pbs = N(nt, 'ShaderNodeBsdfPrincipled'); L(nt, pc, pbs.inputs['Base Color']); pbs.inputs['Roughness'].default_value = 0.85
bump = N(nt, 'ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.6; L(nt, pn.outputs['Fac'], bump.inputs['Height'])
L(nt, bump.outputs[0], pbs.inputs['Normal']); L(nt, pbs.outputs[0], out.inputs['Surface'])
pebbles.data.materials.append(pmat)
smat, nt = mat_new('seed'); out = N(nt, 'ShaderNodeOutputMaterial'); sb = N(nt, 'ShaderNodeBsdfPrincipled')
sg = N(nt, 'ShaderNodeNewGeometry')
L(nt, ramp(nt, sg.outputs['Random Per Island'], [(0.0, (0.30, 0.20, 0.11)), (0.5, (0.40, 0.29, 0.16)), (1.0, (0.25, 0.17, 0.10))]), sb.inputs['Base Color'])
sb.inputs['Roughness'].default_value = 0.55; L(nt, sb.outputs[0], out.inputs['Surface']); seeds.data.materials.append(smat)

# ---------------- rootlets (top ~300 px) ----------------
cd = bpy.data.curves.new('roots', 'CURVE'); cd.dimensions = '3D'; cd.bevel_depth = 1.0; cd.bevel_resolution = 2
cd.use_fill_caps = True
def root(x, y, ang, length, r0, depth=0):
    pts = []; step = 6.0
    for i in range(int(length / step)):
        pts.append((x, y)); ang += random.gauss(0, 0.38); ang = 0.88 * ang + 0.12 * (math.pi / 2)
        x += math.cos(ang) * step; y += math.sin(ang) * step
        if depth < 2 and random.random() < 0.06:
            root(x, y, ang + random.choice([-1, 1]) * random.uniform(0.5, 1.2), length * random.uniform(0.2, 0.45), r0 * 0.55, depth + 1)
        if y > 270 or not (0 < x < W): break
    if len(pts) < 3: return
    s = cd.splines.new('POLY'); s.points.add(len(pts) - 1); ph = random.uniform(0, 0.6)
    for i, (px, py) in enumerate(pts):
        r = r0 * (1 - 0.8 * i / len(pts))
        ph = min(1.6, max(-0.2, ph + random.gauss(0, 0.25))); s.points[i].co = (px, -py, hsample(px, py) - r * ph, 1); s.points[i].radius = r
for i in range(16):
    x = random.uniform(-20, W + 20)
    if abs(x - 958) < 40: continue
    root(x, 0, math.pi / 2 + random.gauss(0, 0.35), random.uniform(60, 300), random.uniform(0.45, 1.6))
roots = bpy.data.objects.new('roots', cd); sc.collection.objects.link(roots)
rmat, nt = mat_new('root')
out = N(nt, 'ShaderNodeOutputMaterial'); rb = N(nt, 'ShaderNodeBsdfPrincipled')
rb.inputs['Base Color'].default_value = (0.36, 0.25, 0.16, 1); rb.inputs['Roughness'].default_value = 0.7
L(nt, rb.outputs[0], out.inputs['Surface']); roots.data.materials.append(rmat)

# ---------------- light + camera ----------------
def sun(name, d, strength, angle_deg, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'SUN'); l.energy = strength; l.angle = math.radians(angle_deg); l.color = color
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o)
    o.rotation_euler = (-Vector(d)).normalized().to_track_quat('Z', 'Y').to_euler(); return o
sun('key', (0.85, -0.62, -1.15), 3.4, 5.0, (1.0, 0.93, 0.84))        # warm raking key from upper-left
sun('fill', (-0.25, 0.2, -1.0), 0.9, 45.0, (0.85, 0.9, 1.0))       # soft frontal skylight fill
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.52, 0.5, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.45

cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'; cam_d.ortho_scale = W; cam_d.clip_end = 3000
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam)
cam.location = (W / 2, -H / 2, 800); cam.rotation_euler = (0, 0, 0); sc.camera = cam

# ---------------- render settings ----------------
sc.render.engine = 'CYCLES'; cy = sc.cycles
cy.device = 'CPU'; cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces = 4; cy.diffuse_bounces = 3; cy.glossy_bounces = 1; cy.transmission_bounces = 0; cy.volume_bounces = 0
cy.transparent_max_bounces = 4
sc.render.resolution_x, sc.render.resolution_y = 3840, 2160
sc.render.resolution_percentage = 33 if PREVIEW else 100
sc.render.film_transparent = True
sc.render.threads_mode = 'AUTO'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.view_settings.exposure = 0.0
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '8'
sc.render.image_settings.compression = 40
vl = sc.view_layers[0]; vl.use_pass_ambient_occlusion = True; sc.world.light_settings.distance = 30.0

# compositor: beauty -> render output, AO -> separate PNG
sc.use_nodes = True; ct = sc.node_tree; ct.nodes.clear()
rl = ct.nodes.new('CompositorNodeRLayers'); comp = ct.nodes.new('CompositorNodeComposite')
ct.links.new(rl.outputs['Image'], comp.inputs['Image'])
fo = ct.nodes.new('CompositorNodeOutputFile'); fo.base_path = BUILD; fo.format.file_format = 'PNG'; fo.format.color_mode = 'BW'
fo.file_slots[0].path = 'ao_'; ct.links.new(rl.outputs['AO'], fo.inputs[0])

tag = 'preview' if PREVIEW else 'section'
sc.render.filepath = os.path.join(BUILD if PREVIEW else OUT, f'{tag}.png')
t1 = time.time()
bpy.ops.render.render(write_still=True)
dt = time.time() - t1
print(f'RENDER {tag} {sc.render.resolution_x * sc.render.resolution_percentage // 100}x{sc.render.resolution_y * sc.render.resolution_percentage // 100} '
      f'samples={SAMPLES} time={dt:.1f}s')
aof = os.path.join(BUILD, 'ao_0001.png')
if os.path.exists(aof): os.replace(aof, os.path.join(BUILD if PREVIEW else OUT, 'ao_preview.png' if PREVIEW else 'ao.png'))
with open(os.path.join(BUILD, 'render_log.txt'), 'a') as f:
    f.write(f'{time.strftime("%H:%M:%S")} {tag} samples={SAMPLES} pct={sc.render.resolution_percentage} time={dt:.1f}s\n')
