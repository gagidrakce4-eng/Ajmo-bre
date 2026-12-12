#!/usr/bin/env python3
"""Analiza dokumentaraca sa archive.org: prvih 6 min svakog fajla -> rezovi (ASL), kontakt-list, titl (ako postoji .srt).
python3 -I tools/doc_study_ia.py research/docs50 item1:4 item2:4 ..."""
import sys, os, json, subprocess, urllib.request, urllib.parse, re
D = sys.argv[1]; os.makedirs(D, exist_ok=True)
for spec in sys.argv[2:]:
    item, n = spec.split(':'); n = int(n)
    try: meta = json.load(urllib.request.urlopen(f'https://archive.org/metadata/{item}', timeout=60))
    except Exception as e: print('meta fail', item, e); continue
    fs = [f['name'] for f in meta.get('files', [])]
    vids = sorted(f for f in fs if f.lower().endswith(('.mp4', '.mkv', '.avi', '.m4v', '.mpeg', '.ogv')) and 'sample' not in f.lower())
    mp4 = [f for f in vids if f.endswith('.mp4')]; vids = mp4 or vids
    step = max(1, len(vids) // n)
    for f in vids[::step][:n]:
        key = re.sub(r'[^A-Za-z0-9]+', '_', item + '__' + f)[:90]; o = f'{D}/{key}'
        if os.path.exists(o + '.json'): continue
        url = f'https://archive.org/download/{item}/' + urllib.parse.quote(f)
        tmp = o + '.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-t', '360', '-i', url, '-an', '-vf', 'scale=-2:240', '-r', '12', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '30', tmp], timeout=900)
        if not os.path.exists(tmp) or os.path.getsize(tmp) < 10000: json.dump({'item': item, 'file': f, 'err': 1}, open(o + '.json', 'w')); continue
        sc = subprocess.run(['ffmpeg', '-i', tmp, '-vf', "select='gt(scene,0.32)',showinfo", '-f', 'null', '-'], capture_output=True, text=True).stderr
        ts = [float(x) for x in re.findall(r'pts_time:([\d.]+)', sc)]
        ln = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp], capture_output=True, text=True).stdout or 0)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-vf', 'fps=1/10,scale=240:-1,tile=6x6', '-frames:v', '1', o + '.jpg'])
        shots = [b - a for a, b in zip([0] + ts, ts + [ln])]
        srt = ''
        base = os.path.splitext(f)[0]
        for s in fs:
            if s.startswith(base) and s.lower().endswith(('.srt', '.vtt')):
                try: srt = urllib.request.urlopen(f'https://archive.org/download/{item}/' + urllib.parse.quote(s), timeout=60).read().decode('utf8', 'ignore')
                except Exception: pass
                break
        txt = ' '.join(l.strip() for l in srt.splitlines() if l.strip() and '-->' not in l and not l.strip().isdigit())
        json.dump({'item': item, 'file': f, 'sec': round(ln), 'cuts': len(ts), 'asl': round(ln / max(1, len(ts)), 2),
                   'shot_med': round(sorted(shots)[len(shots) // 2], 2) if shots else None, 'long_shots_gt8s': sum(s > 8 for s in shots),
                   'open': ' '.join(txt.split()[:120])}, open(o + '.json', 'w'))
        os.remove(tmp); print('ok', key, len(ts), flush=True)
