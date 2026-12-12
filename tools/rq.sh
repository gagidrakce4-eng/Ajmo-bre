#!/usr/bin/env bash
# Render + QC u jednom pozivu, ispis samo 3 linije (štedi tokene).  tools/rq.sh <Comp> <out.mp4>
set -e; cd "$(dirname "$0")/.."; S=$(date +%s)
npx remotion render src/index.ts "$1" "$2" --browser-executable=/opt/pw-browsers/chromium_headless_shell --concurrency=4 >/tmp/rq.log 2>&1 || { tail -20 /tmp/rq.log; exit 1; }
echo "render $(( $(date +%s)-S ))s $(du -h "$2" | cut -f1)"
python3 -I .claude/skills/motionmaxxing/scripts/look.py "$2" --out "out/look_$(basename "$2" .mp4)" 2>&1 | grep -E "^  (loudness|G0|G2|G3)" | sed 's/  */ /g'
