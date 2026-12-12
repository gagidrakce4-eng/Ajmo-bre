#!/usr/bin/env python3
"""words.json -> .srt (titl kao poseban fajl za YouTube CC; nikad utisnut preko snimka).  python3 tools/srt.py words.json out.srt"""
import json, sys
W = json.load(open(sys.argv[1]))['words']; g, out = [], []
ts = lambda t: f"{int(t//3600):02}:{int(t%3600//60):02}:{int(t%60):02},{int(round(t%1*1000)):03}"
for i, w in enumerate(W):
    g.append(w)
    if w['w'][-1] in '.,?!' or len(g) >= 8 or i == len(W) - 1:
        out.append(f"{len(out)+1}\n{ts(g[0]['s'])} --> {ts(g[-1]['e'] + 0.3)}\n{' '.join(x['w'] for x in g)}\n"); g = []
open(sys.argv[2], 'w').write('\n'.join(out))
