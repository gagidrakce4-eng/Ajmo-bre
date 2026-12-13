# Prints the spaced-timeline time (s) of chosen words: cues.py k:word ...
import json, re, sys
W = json.load(open('episodes/a01_no_boss/words.json'))
T = json.load(open('episodes/a01_no_boss/timeline.json'))['paras']
n = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
for a in sys.argv[1:]:
    k, w = a.split(':'); p = T[int(k)]
    hit = [x for x in W if p['src'][0] <= x[1] < p['src'][1] and n(x[0]) == n(w)]
    print(a, round(hit[0][1] - p['src'][0] + p['dst'], 2) if hit else 'NOTFOUND')
