# Spaces the ElevenLabs voice into a documentary rhythm: paragraph gaps, section breaks, cold-open lead-in.
# Output: timeline.json (paragraph src/dst times) and public/ant/a01/voice_spaced.wav
import json, subprocess
P = json.load(open('episodes/a01_no_boss/paras.json'))
SECTION = {8: 3.2, 13: 2.4, 20: 2.6, 27: 2.8, 33: 2.2, 36: 2.6, 54: 2.6, 58: 3.0, 67: 3.0, 74: 3.0, 80: 3.2}  # gap before para k
DRAMA = {5: 1.4, 84: 1.4, 86: 1.3, 8: 4.2}  # gap before para k (8 = title hold)
LEAD, GAP, TAIL = 2.4, 1.0, 7.0
out, t = [], LEAD
for k, (s, e, txt) in enumerate(P):
    if k:
        t += max(SECTION.get(k, 0), DRAMA.get(k, 0), GAP)
    s0 = max(0, s - 0.06) if k == 0 else max((P[k-1][1] + s) / 2, s - 0.12)
    e0 = e + 0.16 if k == len(P) - 1 else min((e + P[k+1][0]) / 2, e + 0.16)
    out.append(dict(k=k, src=[round(s0, 3), round(e0, 3)], dst=round(t, 3), dur=round(e0 - s0, 3), text=txt))
    t += e0 - s0
total = round(t + TAIL, 2)
json.dump(dict(total=total, paras=out), open('episodes/a01_no_boss/timeline.json', 'w'), indent=1)
fc = ''.join(f"[0:a]atrim={p['src'][0]}:{p['src'][1]},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={p['dur']-0.04:.3f}:d=0.04,adelay={int(p['dst']*1000)}:all=1[a{p['k']}];" for p in out)
fc += ''.join(f"[a{p['k']}]" for p in out) + f"amix=inputs={len(out)}:normalize=0,apad=whole_dur={total}[v]"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/ant/a01/voice.mp3', '-filter_complex', fc, '-map', '[v]', '-ar', '48000', '-ac', '1', 'public/ant/a01/voice_spaced.wav'], check=True)
assert all(out[i]['dst'] + out[i]['dur'] <= out[i+1]['dst'] for i in range(len(out) - 1))
print('total', total, 's =', f"{int(total//60)}:{total%60:04.1f}")
