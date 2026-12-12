#!/usr/bin/env bash
# Analiza dokumentaraca: za svaki ID (list.txt: id|dur|title) skine 240p prvih 6 min + auto titl, izmeri rezove, napravi kontakt-list.
D=${1:-research/docs50}; cd "$(dirname "$0")/.."
while IFS='|' read -r id dur title; do
  o="$D/$id"; [ -f "$o.json" ] && continue
  timeout 300 yt-dlp -q --no-warnings --js-runtimes deno:/opt/node22/bin/deno --cookies /root/.yt/cookies.txt -f "160/133/bv*[height<=240]" \
    --download-sections "*0-360" --write-auto-subs --sub-langs en --sub-format vtt -o "$o.%(ext)s" "https://www.youtube.com/watch?v=$id" >/dev/null 2>&1
  v=$(ls $o.mp4 $o.webm 2>/dev/null | head -1); [ -z "$v" ] && { echo "{\"id\":\"$id\",\"err\":1}" > "$o.json"; continue; }
  cuts=$(ffmpeg -i "$v" -vf "select='gt(scene,0.32)',showinfo" -f null - 2>&1 | grep -c pts_time)
  len=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$v")
  ffmpeg -v error -y -i "$v" -vf "fps=1/10,scale=240:-1,tile=6x6" -frames:v 1 "$o.jpg"
  python3 -I - "$o" "$id" "$cuts" "$len" "$title" <<'PY'
import sys,re,json,glob
o,id,cuts,ln,title=sys.argv[1:];cuts=int(cuts);ln=float(ln);vt=glob.glob(o+'*.vtt');txt=''
if vt:
  seen=[];
  for l in open(vt[0],errors='ignore'):
    l=re.sub(r'<[^>]+>','',l).strip()
    if l and '-->' not in l and not l.startswith(('WEBVTT','Kind','Language')) and (not seen or l!=seen[-1]): seen.append(l)
  txt=' '.join(dict.fromkeys(seen))
w=len(txt.split())
json.dump({'id':id,'title':title,'sec':round(ln),'cuts':cuts,'asl':round(ln/max(1,cuts),2),'wpm':round(w/(ln/60)) if w else None,'open':' '.join(txt.split()[:80])},open(o+'.json','w'))
PY
  rm -f "$v" $o*.vtt
done < "$D/list.txt"
