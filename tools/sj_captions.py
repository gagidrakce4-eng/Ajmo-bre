# Titlovi u stilu reference: 2-3 reči, mala slova, beli, centar, visina grudi. Izlaz: .ass za ffmpeg (subtitles=).
# Upotreba: python3 tools/sj_captions.py ulaz.mp4 izlaz.ass [sr]
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
SRC, OUT = sys.argv[1], sys.argv[2]; LANG = sys.argv[3] if len(sys.argv) > 3 else 'sr'
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, _ = WhisperModel('small', device='cpu', compute_type='int8').transcribe(
    audio, language=LANG, vad_filter=True, word_timestamps=True, condition_on_previous_text=False)
words = [w for s in segs for w in s.words]

SHORT = {'sa', 's', 'u', 'i', 'a', 'da', 'na', 'za', 'od', 'do', 'po', 'je', 'se', 'ti', 'mi', 'ne', 'to', 'k', 'iz', 'o'}
def cues(words, maxw=3, maxch=22, maxgap=0.35):
    cur = []
    for w in words:
        t = w.word.strip()
        tail = cur[-1].word.strip().lower().strip('.,!?') if cur else ''
        full = cur and (len(cur) >= maxw or len(' '.join(x.word.strip() for x in cur + [w])) > maxch)
        if cur and (w.start - cur[-1].end > maxgap or cur[-1].word.strip()[-1:] in '.?!,' or (full and tail not in SHORT)):
            yield cur; cur = []
        cur.append(w)
    if cur: yield cur

def two_lines(parts):  # podela na 2 reda sa najmanjom razlikom u dužini
    if len(parts) < 2 or len(' '.join(parts)) <= 12: return ' '.join(parts)
    k = min(range(1, len(parts)), key=lambda k: abs(len(' '.join(parts[:k])) - len(' '.join(parts[k:]))))
    return ' '.join(parts[:k]) + r'\N' + ' '.join(parts[k:])

def ts(t): h, r = divmod(max(t, 0), 3600); m, s = divmod(r, 60); return f'{int(h)}:{int(m):02d}:{s:05.2f}'
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: SJ,Inter,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,0,1.2,5,120,120,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
lines = []
cs = list(cues(words))
for i, c in enumerate(cs):
    end = min(c[-1].end + 0.15, cs[i + 1][0].start) if i + 1 < len(cs) else c[-1].end + 0.3
    txt = ' '.join(w.word.strip().strip('.,!?') for w in c).lower()
    txt = two_lines(txt.split())
    lines.append(f'Dialogue: 0,{ts(c[0].start)},{ts(end)},SJ,,0,0,0,,{{\\pos(540,1100)}}{txt}')
open(OUT, 'w').write(head + '\n'.join(lines) + '\n')
print(len(words), 'reči,', len(lines), 'titlova')
