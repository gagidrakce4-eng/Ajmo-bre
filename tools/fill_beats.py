"""Pravilo 'promena na 2-3 s': python tools/fill_beats.py episodes/<ep>/build/props.json [max_s=3.0]

Za svaki kadar skupi sve vidljive promene (početak, kraj, taktovi, stavke, crtanje grafika, marker na snimku)
i gde je razmak duži od max_s ubaci takt (blagi zum) na početak izgovorene reči najbližu sredini rupe.
Ponavlja dok nijedna rupa nije duža od max_s. Pokreće se posle build_doc.py, pre rendera.
"""
import json, sys

path = sys.argv[1]
MAX = float(sys.argv[2]) if len(sys.argv) > 2 else 3.0
p = json.load(open(path, encoding='utf-8'))
fps = p['fps']
starts = [round(w['s'] * fps) for w in p['words']]


def events(s):
    ev = {s['from'], s['to']}
    ev.update(b for b in s.get('beats') or [] if isinstance(b, (int, float)))
    for it in s.get('items') or []:
        if isinstance(it, dict) and isinstance(it.get('at'), (int, float)):
            ev.add(it['at'])
    for k in ('drawTo', 'markFrom', 'markTo', 'pull'):
        if isinstance(s.get(k), (int, float)):
            ev.add(s[k])
    for a in s.get('ann') or []:
        if isinstance(a, dict) and isinstance(a.get('at'), (int, float)):
            ev.add(a['at'])
    def walk(o):   # svi frejmovi '...At' (kartice, iglice, rute, stavke, linije)
        if isinstance(o, dict):
            for k, v in o.items():
                if k.endswith('At') and isinstance(v, (int, float)): ev.add(v)
                elif isinstance(v, (dict, list)): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(s)
    return sorted(e for e in ev if s['from'] <= e <= s['to'])


added = 0
REPORT = []
worst_before = worst_after = 0.0
for s in p['shots']:
    if s['type'] == 'chapter':
        continue
    for rnd in range(20):
        ev = events(s)
        gaps = [(b - a, a, b) for a, b in zip(ev, ev[1:])]
        g, a, b = max(gaps)
        if rnd == 0:
            worst_before = max(worst_before, g / fps)
            REPORT += [(round(a / fps, 1), round((b - a) / fps, 1), s['type']) for a, b in zip(ev, ev[1:]) if (b - a) / fps > MAX]
        if g / fps <= MAX:
            break
        mid = (a + b) / 2
        # reč koja počinje u rupi (bar 1 s od ivica), najbliža sredini; ako nema, sama sredina
        cand = [w for w in starts if a + fps <= w <= b - fps]
        at = min(cand, key=lambda w: abs(w - mid)) if cand else round(mid)
        s['beats'] = sorted((s.get('beats') or []) + [at])
        added += 1
    worst_after = max(worst_after, max(b - a for a, b in zip(events(s), events(s)[1:])) / fps)

json.dump(p, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
json.dump(REPORT, open(path.replace('props.json', 'gaps.json'), 'w'))
print(f"rupa > {MAX} s bez sadrzaja: {len(REPORT)} (spisak u gaps.json)")
print(f"dodato taktova: {added} | najduza rupa pre: {worst_before:.1f} s, posle: {worst_after:.1f} s")
