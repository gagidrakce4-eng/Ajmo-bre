# Sve na tvoj PC (jednom)

1. Skini `tools/setup_windows.ps1` sa GitHub-a (Raw → Save as) u npr. Downloads.
2. PowerShell u tom folderu:  `powershell -ExecutionPolicy Bypass -File .\setup_windows.ps1`
   - instalira Git, Node, Python, FFmpeg
   - klonira projekat u `C:\Users\<ti>\Ajmo-bre`
   - `tools\get_all.ps1`: SVI videi i radni fajlovi (~3.5 GB, grana `media`) + referentni repoi u `..\gh`
   - snimci mrava sa archive.org, npm i Python paketi, provera NVIDIA kartice
3. Claude desktop → **Code** → otvori folder `Ajmo-bre`. Od tada radiš lokalno; GitHub samo kao rezerva.

Gde je šta posle instalacije:
- `out\` svi gotovi videi (`out\handoff\` = ono što sam slao u chat)
- `radni\` moji radni fajlovi (isečci, CJ shortsi, analize, zvuk)
- `slike_korisnika\` slike koje si mi slao
- `..\gh\` 40+ referentnih repoa (skillovi koji su korisni su već u `.claude\skills`)

Nije uključeno (namerno): Stefanovi i drugi tuđi snimci (repo je javan), YouTube kolačići,
međufajlovi rendera (`build\`, `plate.mp4` — pravi ih `edl.py` za par minuta na NVIDIA).
