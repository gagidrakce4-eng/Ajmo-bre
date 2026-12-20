#!/usr/bin/env bash
# Split hook kao kod reference: lice gore (1080x960), grafika dole, žuta etiketa na spoju.
# Upotreba: tools/split_hook.sh lice.mp4 grafika.(mp4|png) "tekst etikete" trajanje_s izlaz.mp4 [font.ttf]
set -euo pipefail
# shortcut: tekst etikete ne sme imati apostrof ni dvotačku (drawtext escape); ako zatreba, prebaci tekst u textfile=.
FACE=$1; MEDIA=$2; LABEL=$3; DUR=$4; OUT=$5
FONT=${6:-assets/fonts/inter-700.ttf}
LOOP=(); [[ $MEDIA == *.png || $MEDIA == *.jpg ]] && LOOP=(-loop 1)
ffmpeg -v error -y -i "$FACE" "${LOOP[@]}" -i "$MEDIA" -filter_complex "
[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:960:(iw-1080)/2:ih*0.08,setsar=1[top];
[1:v]scale=1080:960:force_original_aspect_ratio=increase,crop=1080:960,setsar=1[bot];
[top][bot]vstack,fps=30,drawtext=fontfile=$FONT:text='$LABEL':fontsize=44:fontcolor=0x141414:box=1:boxcolor=0xF6E05E:boxborderw=18:x=(w-tw)/2:y=960-th/2,format=yuv420p[v]" \
  -map "[v]" -map "0:a?" -t "$DUR" -c:v libx264 -crf 18 -c:a aac -movflags +faststart "$OUT"
