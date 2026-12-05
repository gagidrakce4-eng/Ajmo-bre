"""Provera teksta pre glasa: python tools/script_check.py episodes/<ep>/script.txt

Za svaku scenu (pasus) daje: vreme početka (procena za glas 4 sa atempo 1.04), broj reči, i upozorenja:
  - rečenica duža od 24 reči (teško za uho)
  - rečenica od 1-3 reči koja stoji sama (TTS je izgovara loše)
  - cifre i simboli ($, %, brojevi) -> napiši rečima kako se izgovara
  - "and then" (pravilo: ali/zato, nikad "i onda")
Na kraju: ukupno trajanje, tempo, čitljivost i "mapa napetosti": najduži razmak bez pitanja/obrta
(pitanje, "but", "until", "except", "however", "instead", "and yet"), i gde je 40-60% za re-hook.
"""
import re, sys
import textstat

WPM = 158 * 1.04          # glas 4 ~158 reči/min, ubrzan 1.04
PAUSE = {'|': 0.35, '||': 0.75}
GAP_SCENE = 0.45
TWIST = re.compile(r"\?|\b(but|until|except|however|instead|and yet|turns out|which means|so why|here is the twist|the opposite|before you panic|not everyone)\b", re.I)

def fmt(t):
    return f"{int(t // 60)}:{int(t % 60):02d}"

txt = open(sys.argv[1], encoding='utf-8').read().strip()
scenes = [s.strip() for s in re.split(r"\n\s*\n", txt) if s.strip()]
t = 0.0; total_words = 0; last_twist = 0.0; worst = (0, 0, 0); marks = []
for i, s in enumerate(scenes):
    plain = s.replace('||', ' ').replace('|', ' ')
    words = len(plain.split()); total_words += words
    dur = words / WPM * 60 + s.count('||') * PAUSE['||'] + (s.count('|') - 2 * s.count('||')) * PAUSE['|']
    warn = []
    for sent in re.split(r"(?<=[.!?])\s+", plain):
        n = len(sent.split())
        if n > 24: warn.append(f"duga recenica ({n})")
        if 0 < n <= 3 and not sent.endswith('?'): warn.append(f"kratka: '{sent}'")
    if re.search(r"[\d$%€£]", plain): warn.append("cifre/simboli -> recima")
    if re.search(r"\band then\b", plain, re.I): warn.append("'and then'")
    # napetost: vreme od poslednjeg pitanja/obrta
    for m in TWIST.finditer(plain):
        at = t + m.start() / max(1, len(plain)) * dur
        if at - last_twist > worst[0]: worst = (at - last_twist, last_twist, at)
        last_twist = at
    print(f"{i+1:>3} {fmt(t)} {words:>3}w  {plain[:70]}{'...' if len(plain) > 70 else ''}" + (f"   !! {'; '.join(warn)}" if warn else ''))
    t += dur + GAP_SCENE
print(f"\nukupno: {total_words} reci, ~{fmt(t)} min, {len(scenes)} scena")
print(f"citljivost: Flesch {textstat.flesch_reading_ease(txt.replace('|', ' ')):.0f} (60-80 = lako za uho), razred {textstat.text_standard(txt.replace('|', ' '))}")
print(f"najduzi razmak bez pitanja/obrta: {worst[0]:.0f} s ({fmt(worst[1])} -> {fmt(worst[2])})  [cilj: < 45 s]")
print(f"re-hook zona (40-60%): {fmt(t * 0.4)} - {fmt(t * 0.6)}")
