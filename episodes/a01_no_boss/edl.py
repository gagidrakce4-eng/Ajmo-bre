# Builds the footage plate (graded, cut to the narration) + shots.json for Remotion.
# Usage: python3 -I episodes/a01_no_boss/edl.py [--plan]   (--plan = only write shots.json)
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
FPS = 30
T = json.load(open('episodes/a01_no_boss/timeline.json'))
D = {p['k']: p['dst'] for p in T['paras']}
A = 'public/ant/'; S = A + 'src/'
G = "eq=contrast=1.04:saturation=0.92,colorbalance=rs=0.03:bs=-0.03"
UP = "scale=1920:1080:flags=lanczos,unsharp=5:5:0.6"   # 720p sources
HD = "scale=1920:1080:flags=lanczos,unsharp=3:3:0.25"
# window name: (file, pre-filter, start, end)
W = {
 'bFlow': (A+'harvest_badius.mp4', 'crop=1113:626:0:0,'+UP, 0.6, 6.8),
 'bSeed': (A+'harvest_badius.mp4', 'crop=1113:626:0:0,'+UP, 7.6, 14.6),
 'bSand': (A+'harvest_badius.mp4', 'crop=1113:626:83:94,'+UP, 15.3, 29.6),
 'bNest': (A+'harvest_badius.mp4', 'crop=1113:626:83:0,'+UP, 30.3, 58.6),
 'bNestZ': (A+'harvest_badius.mp4', 'crop=800:450:240:120,'+UP, 30.3, 58.6),
 'bWork': (A+'harvest_badius.mp4', 'crop=1113:626:83:94,'+UP, 63.4, 81.0),
 'nps': (A+'nps_harvester.mp4', UP, 0.2, 29.8),
 'npsZ': (A+'nps_harvester.mp4', 'crop=760:428:120:120,'+UP, 0.2, 29.8),
 'hill': (S+'anthill.mp4', HD, 1, 78),
 'aftL': (S+'afternoon.mp4', HD, 0.5, 26), 'aftD': (S+'afternoon.mp4', HD, 30, 205), 'aftM': (S+'afternoon.mp4', HD, 212, 330),
 'leaf': (S+'spider_feed.mp4', HD, 2, 140), 'drop': (S+'spider_feed.mp4', HD, 146, 280), 'drink': (S+'spider_feed.mp4', HD, 290, 575),
 'catFood': (S+'catrob.mp4', HD, 5, 130), 'catSwarm': (S+'catrob.mp4', HD, 300, 500), 'catTrail': (S+'catrob.mp4', HD, 560, 680), 'catNest': (S+'catrob.mp4', HD, 915, 995),
 'formica': (S+'slowmo.mp4', UP, 51.5, 66.5),
 'lapse1': (S+'antlapse1.mp4', 'crop=4000:2250:0:375,scale=1920:1080:flags=lanczos,framerate=30', 0, 7.5),
 'lapse2': (S+'antlapse2.mp4', 'crop=4000:2250:0:375,scale=1920:1080:flags=lanczos,framerate=30', 0, 8.6),
 'harp': (S+'harpeg.mp4', HD, 0.2, 14.4), 'peony': (S+'peony.mov', HD, 0.2, 10.2),
 'tr1': (S+'transport1.webm', HD, 4.5, 44.5), 'tr2': (S+'transport2.webm', HD, 4.5, 22.8),
 'boro': (S+'borobudur.webm', HD, 4.6, 10.2), 'build': (S+'building.mp4', HD, 0.2, 14.1),
 'fire': (S+'fire_close.mp4', HD, 0.3, 29.0), 'fireZ': (S+'fire_close.mp4', 'crop=1200:675:360:200,'+HD, 0.3, 29.0),
 'mound': (S+'fire_nest.mp4', 'crop=1080:608:0:700,'+UP, 0.3, 8.0),
 'lc': (S+'leafcutters.mov', 'deshake,crop=1600:900:160:90,'+HD, 6, 15.5), 'lc2': (S+'leafcutters.mov', 'deshake,crop=1600:900:160:90,'+HD, 33, 45),
 'lc3': (S+'leafcutters.mov', 'deshake,crop=1600:900:160:90,'+HD, 50, 58),
 'spider': (S+'spider_ant.mp4', UP, 15, 160),
 'black': (None, '', 0, 9999),
}
# sections: start (s), shots as (window, weight). Each section runs until the next one starts.
SEC = [
 (0, [('hill', 1.4), ('bSand', 1), ('hill', 1), ('bNest', 1), ('nps', 1.2), ('bNestZ', 1)]),
 (D[5]-0.3, [('bWork', 1)]),                       # "No boss." kinetic text
 (D[6]-0.3, [('bNest', 1)]),
 (D[7]-0.4, [('hill', 1)]),                        # title
 (D[8]-0.3, [('bSand', 1.2), ('bSeed', 1), ('bFlow', 1), ('bSand', 1), ('bNest', 1), ('bNestZ', 1), ('bSand', 1), ('bWork', 1)]),
 (D[13]-0.3, [('nps', 1.5), ('bNestZ', 1), ('bNest', 1), ('npsZ', 1), ('bWork', 1), ('bNest', 1), ('bSand', 1)]),
 (D[17]-0.3, [('nps', 1)]),                        # queen vs worker lifespan text
 (D[19]-0.3, [('bNest', 1), ('bSand', 1)]),
 (D[21]-0.3, [('peony', 1), ('leaf', 1), ('aftL', 1), ('harp', 1.2), ('build', 1), ('spider', 1), ('formica', 1), ('aftM', 1)]),
 (D[27]-0.3, [('hill', 1)]),                       # Tschinkel lower third
 (D[28]-0.3, [('black', 1)]),                      # cast illustration
 (D[33]-0.3, [('bWork', 1), ('spider', 1), ('bSand', 1), ('nps', 1)]),
 (D[36]-0.3, [('npsZ', 1), ('bNest', 1), ('bSand', 1), ('hill', 1), ('bNestZ', 1)]),
 (D[39]-0.3, [('nps', 1)]),                        # Gordon lower third
 (D[41]-0.3, [('bWork', 1), ('bSand', 1), ('npsZ', 1)]),
 (D[43]-0.3, [('aftM', 1), ('drink', 1), ('aftM', 1)]),
 (D[44]-0.3, [('black', 1)]),                      # interaction-rate illustration
 (D[49]-0.3, [('bNest', 1), ('nps', 1)]),
 (D[51]-0.3, [('npsZ', 1), ('hill', 1), ('bSand', 1), ('bNestZ', 1)]),
 (D[53]-0.3, [('aftD', 1), ('aftD', 1)]),
 (D[54]-0.3, [('lapse1', 1), ('tr1', 1), ('catTrail', 1), ('lapse2', 1), ('boro', 1), ('tr2', 1)]),
 (D[58]-0.3, [('fire', 1.3)]),                     # fire ant species card
 (D[59]-0.3, [('fireZ', 1), ('mound', 1), ('fire', 1)]),
 (D[61]-0.3, [('fireZ', 1)]),
 (D[62]-0.3, [('black', 1)]),                      # raft illustration
 (D[65]-0.3, [('fire', 1), ('fireZ', 1), ('fire', 1)]),
 (D[67]-0.3, [('lc', 1), ('lc2', 1), ('lc', 1)]),  # leafcutter card
 (D[70]-0.3, [('black', 1)]),                      # fungus farm illustration
 (D[71]-0.3, [('lc2', 1), ('lc3', 1), ('lc', 1), ('lc2', 1)]),
 (D[74]-0.3, [('lapse1', 1), ('drop', 1)]),
 (D[76]-0.3, [('hill', 1)]),                   # 20 quadrillion
 (D[78]-0.3, [('drop', 1), ('catFood', 1), ('formica', 1), ('aftM', 1), ('catSwarm', 1)]),
 (D[80]-0.3, [('nps', 1), ('bSand', 1), ('bWork', 1), ('bNest', 1)]),
 (D[84]-0.3, [('bNestZ', 1), ('hill', 1), ('lapse2', 1)]),
 (D[87]-0.3, [('bWork', 1)]),                      # closing kinetic text
 (D[88]-0.3, [('hill', 1)]),                       # end card
]
END = T['total']
MAXSHOT = 5.2  # split long slots so the picture changes every few seconds
cur = {k: 0.0 for k in W}
shots = []
for i, (t0, pool) in enumerate(SEC):
    t1 = SEC[i+1][0] if i + 1 < len(SEC) else END
    tw = sum(w for _, w in pool)
    t = t0
    for win, w in pool:
        d_all = (t1 - t0) * w / tw
        n = max(1, round(d_all / MAXSHOT + 0.3)) if len(pool) == 1 and win != 'black' and d_all > 7.5 else 1
        for _ in range(n):
            d = d_all / n
            f, flt, a, b = W[win]
            if cur[win] + d > b - a: cur[win] = 0.0
            assert d <= b - a + 1e-6, (win, d)
            shots.append(dict(win=win, src=f, flt=flt, inp=round(a + cur[win], 3), t=round(t, 3), d=round(d, 3)))
            cur[win] += d + 0.5; t += d
# frame-exact boundaries
for s in shots:
    s['f0'] = round(s['t'] * FPS)
for i, s in enumerate(shots):
    s['nf'] = (shots[i+1]['f0'] if i + 1 < len(shots) else round(END * FPS)) - s['f0']
assert all(s['nf'] > 20 for s in shots), [s for s in shots if s['nf'] <= 20]
json.dump(dict(fps=FPS, total=END, shots=[dict(f0=s['f0'], nf=s['nf'], win=s['win']) for s in shots]), open('episodes/a01_no_boss/shots.json', 'w'))
print(len(shots), 'shots; median', sorted(s['nf'] for s in shots)[len(shots)//2] / FPS, 's')
if '--plan' in sys.argv: sys.exit()
os.makedirs('build/a01', exist_ok=True)
if '--seedkeys' in sys.argv:  # one-off: mark existing encodes as current
    [open(f'build/a01/s{i:03d}.mp4.key', 'w').write(json.dumps(s, sort_keys=True)) for i, s in enumerate(shots)]; sys.exit()
def enc(ix):
    s = shots[ix]; o = f'build/a01/s{ix:03d}.mp4'; key = json.dumps(s, sort_keys=True)
    if os.path.exists(o) and os.path.exists(o + '.key') and open(o + '.key').read() == key: return o  # unchanged shot
    if s['src'] is None:
        cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=1920x1080:r=30', '-frames:v', str(s['nf'])]
    else:
        cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', str(s['inp']), '-i', s['src'], '-vf', f"{s['flt']},{G},fps=30,format=yuv420p", '-frames:v', str(s['nf']), '-an']
    vc = ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '16', '-b:v', '0'] if os.environ.get('NVENC') else ['-c:v', 'libx264', '-preset', 'fast', '-crf', '15']  # NVENC=1 on the user's NVIDIA PC
    subprocess.run(cmd + vc + ['-r', '30', o], check=True)
    open(o + '.key', 'w').write(key); return o
with ThreadPoolExecutor(4) as ex:
    outs = list(ex.map(enc, range(len(shots))))
open('build/a01/list.txt', 'w').write(''.join(f"file '{os.path.abspath(o)}'\n" for o in outs))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'build/a01/list.txt', '-c', 'copy', 'public/ant/a01/plate.mp4'], check=True)
n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', 'public/ant/a01/plate.mp4'], capture_output=True, text=True).stdout)
assert n == round(END * FPS), (n, round(END * FPS))
print('plate ok', n, 'frames')
