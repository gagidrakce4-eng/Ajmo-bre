# Cue times (s, from cues.py on the spaced timeline) + text positions from tools/freespace.py on the plate -> props.json
import json, subprocess
C = {'k1.l1': 24.82, 'k1.l2': 25.82, 'k1.l3': 26.78, 'k1.b': 28.9, 'title.a': 35.14, 'title.b': 40.0,
     'badius.a': 41.0, 'badius.b': 46.2, 'queen.a': 97.9, 'worker.a': 100.96, 'queen.b': 103.4,
     'tschinkel.a': 150.0, 'tschinkel.b': 159.6, 'cast.a': 159.7, 'cast.b': 188.1, 'cast.two': 164.45, 'cast.young': 173.93, 'cast.old': 181.33,
     'gordon.a': 222.8, 'gordon.b': 229.8, 'cont.a': 253.9, 'cont.b': 282.9, 'cont.fast': 261.9, 'cont.slow': 270.4, 'cont.rule': 273.9,
     'fire.a': 337.7, 'fire.b': 342.6, 'raft.a': 358.3, 'raft.b': 373.9, 'raft.queen': 367.47,
     'leafc.a': 391.3, 'leafc.b': 396.4, 'farm.a': 401.5, 'farm.b': 411.3, 'farm.fungus': 406.26, 'farm.ants': 409.14,
     'n14.a': 434.6, 'n14.b': 439.3, 'n20.a': 442.7, 'n20.b': 450.7, 'k2.l1': 494.17, 'k2.l2': 495.31, 'k2.b': 496.5, 'end.a': 498.6}
# overlay: (start cue, end cue, box w, h, preferred x,y)
BOX = {'k1': ('k1.l1', 'k1.b', 560, 330, '1240,560'), 'badius': ('badius.a', 'badius.b', 640, 130, '72,840'),
       'queen': ('queen.a', 'queen.b', 620, 330, '1180,600'), 'tschinkel': ('tschinkel.a', 'tschinkel.b', 640, 130, '72,840'),
       'gordon': ('gordon.a', 'gordon.b', 640, 130, '72,840'), 'fire': ('fire.a', 'fire.b', 720, 130, '72,840'),
       'leafc': ('leafc.a', 'leafc.b', 640, 130, '72,840'), 'n14': ('n14.a', 'n14.b', 560, 170, '120,720'),
       'n20': ('n20.a', 'n20.b', 1150, 150, '120,780'), 'k2': ('k2.l1', 'k2.b', 560, 230, '1240,640')}
# freespace's colour detector false-fires on sand/litter here; these boxes were checked by eye on frames of every shot under them
MANUAL = {'badius': (64, 64), 'leafc': (64, 64), 'n20': (120, 90)}
pos, rep = {}, []
for k, (a, b, w, h, pref) in BOX.items():
    o = subprocess.run(['python3', '-I', 'tools/freespace.py', 'public/ant/a01/plate.mp4', str(C[a]), str(C[b]), str(w), str(h), '--pref', pref],
                       capture_output=True, text=True, check=True).stdout.split()
    x, y, ov = int(o[0]), int(o[1]), float(o[2])
    if k in MANUAL: x, y = MANUAL[k]; ov = 'eye'
    pos[k] = [x, y]; rep.append(f'{k}:{x},{y} ov={ov}')
json.dump(dict(cues=C, pos=pos), open('episodes/a01_no_boss/props.json', 'w'))
print(' | '.join(rep))
