# PREDAJA: nova sesija na korisnikovom PC-ju (13.12.2026)

Ovo je sve što prethodna (cloud) sesija zna, sažeto. Čitaj ovim redom: `CLAUDE.md` → ovaj fajl → `BRIEF.md` (doslovno, ima prednost) → `COLONY_UNDERFOOT_PLAYBOOK.md` (samo deo koji ti treba).

## Prvi prompt za novu sesiju (korisnik ga nalepi)
> Pročitaj CLAUDE.md i docs/colony_underfoot/HANDOFF.md. Radiš na mom PC-ju sa NVIDIA karticom: podloge kodiraj sa NVENC=1, renderuj ovde. Nastavi kanal Colony Underfoot (sledeća epizoda). Pričaj srpski, kratko, ne pitaj, besplatni alati.

## Korisnik i pravila (trajno)
- Srpski, kratko. Radi sam, bez pitanja; sme sve da se instalira, **samo besplatno**. Štedi tokene. Budi iskren o vremenu (meri pre obećanja).
- Kanal **Colony Underfoot** (mravi): dokumentarac 8–10 min, **pravi snimci** (ilustracije dozvoljene, bez Blendera, što manje AI, bez fotografija).
- Najviši kvalitet: skidaj najveću rezoluciju (4K gde postoji).
- Promena na ekranu na 2–3 s. **Vrsta na snimku = vrsta koja se pominje.** Bez crvenih linija/akcenata. Ne sme da liči na AI.
- **APSOLUTNO: tekst NIKAD preko mrava**, samo u prazan prostor. Proveri okom na kadrovima (vidi „Tekst na prazno“ dole).
- Tajne: tokene nikad u chat; korisnikov email i GitHub nalog nikad ka spoljnim servisima. Repo je **javan**: nikad ne commituj kolačiće (`cookies.txt`) ni `.env`.
- Ne zaobilazi blokade botova i rate-limite (YouTube 403, Commons „too many requests“, Instagram). Ako blokira, reci i idi drugim putem.
- Plaćeni krediti (vidIQ, Canva): pitaj pre trošenja. vidIQ je na 0 kredita do 1.1.2027.
- Commit + push posle izmena. Poruke commita završi sa `Co-Authored-By` linijom koju sesija daje. Bez ID-a modela u kodu i commitima.

## Gde je šta
- `episodes/a01_no_boss/` – epizoda 1 (gotova): `words.json` (whisper reči), `paras.json`, `timeline.py` (razmaci između pasusa → `public/ant/a01/voice_spaced.wav` + `timeline.json`), `cues.py`, `edl.py` (montaža → `plate.mp4`), `props.py` (vremena + pozicije teksta → `props.json`), `youtube.md` (naslov, opis, poglavlja, CC zasluge).
- `src/AntEp01.tsx` – Remotion kompozicija `AntEp01` (zoom 1→1.04 po kadru, tekst, 4 SVG ilustracije, zvuk `ant/a01/mix.wav`). `src/Root.tsx` je registruje.
- `tools/freespace.py` – traži prazno mesto za tekst (detektor po boji; **greši na pesku/lišću** → proveri okom). `tools/music.py` – originalna muzika (petlja 64 s). `tools/st.sh` – probni kadrovi. `tools/rq.sh` – render+QC.
- `docs/colony_underfoot/` – BRIEF, PLAYBOOK (pravila v1–v10), ASSET_REGISTRY (licence), SOURCE_INDEX, KNOWLEDGE_BASE (činjenice + izvori), PRODUCTION_LOG, QUALITY_CHECKLIST.
- Mediji (nisu na GitHubu): snimke `setup_windows.ps1` skida sa archive.org po `tools/ant_media.txt`; glas i muzika a01 stižu u `a01_zvuk.zip` (FLAC → WAV). Spisak: `public/ant/src/` (originali sa archive.org, CC), `public/ant/*.mp4`, `public/ant/clips/`, `public/ant/a01/` (glas `voice.mp3` = ElevenLabs „Drew“, `mix.wav`, `calm.wav`, `tense.wav`). `plate.mp4` i `voice_spaced.wav` se prave ponovo (vidi dole).

## Tok jedne epizode (izmereno na a01)
1. Glas: korisnik šalje ElevenLabs MP3 (glas Drew). Reči: faster-whisper `small`, word timestamps (daj mu sirov PCM preko numpy, `av` je pravio problem).
2. `timeline.py`: pasusi + razmaci (LEAD 2.4 s, GAP 1.0, sekcijski i dramski razmaci, naslov 4.2 s) → spaced glas.
3. Muzika: `python tools/music.py out.wav <seed> calm|tense`; miks ffmpeg `sidechaincompress` (muzika se spušta ispod glasa) + `loudnorm` → **−14 LUFS**, vrh ≤ −1.5 dBTP.
4. `edl.py`: prozori (W) iz izvornih snimaka + sekcije (SEC), kadar ≤ 5.2 s; ffmpeg seče, boji (`eq contrast 1.04, saturation 0.92, colorbalance`) i spaja u `plate.mp4`; proverava broj frejmova. **Na PC-ju: `set NVENC=1` pre pokretanja** (h264_nvenc). Kodira samo promenjene kadrove (`build/a01/*.key`).
5. `props.py` → `props.json`. Ručne pozicije u `MANUAL` kad detektor greši.
6. Render: `npx remotion render src/index.ts AntEp01 out/a01_no_boss.mp4 --concurrency=<broj jezgara/2>` (na Windowsu bez `--browser-executable`). Na serveru (4 CPU) trajalo je 35 min, a podloga 11 min.
7. QC: trajanje, `loudnorm` (−14), kadrovi sa tekstom (ffmpeg izvuci frejmove, pogledaj da tekst nije na mravu).
8. Za slanje/YouTube: `ffmpeg -i in.mp4 -c:v h264_nvenc -preset p6 -cq 19 -c:a aac -b:a 192k -movflags +faststart out_yt.mp4`.

## Tekst na prazno (najvažnija lekcija)
`freespace.py` radi dobro na tamnoj/glatkoj pozadini, a na pesku, lišću i žutim mravima daje lažne zauzetosti. Uvek: izvuci 3–4 frejma iz SVAKOG kadra ispod natpisa, nacrtaj okvir (`drawbox`), pogledaj. Ako nema mesta, zameni kadar (npr. `hill` = mravinjak sa praznim mutnim gornjim delom) umesto da tekst stavljaš na mrave.

## Šta nije uspelo / ograničenja
- YouTube sa servera: 403 (yt-dlp, pretraga, titlovi). Na PC-ju yt-dlp verovatno radi normalno.
- Wikimedia Commons API: rate-limit. Instagram: limit bez prijave (jedan reel je prošao).
- Nema snimaka svadbenog leta, splavova vatrenih mrava, gljivarnika → rešeno SVG ilustracijama (`Cast`, `Contacts`, `Raft`, `Farm` u `AntEp01.tsx`).
- Snimci leafcutter mrava su slabi (drmaju se, sitni) → `deshake` + crop.
- Probni kadrovi (`st.sh`) paralelno su na serveru oborili memoriju; na PC-ju nije problem.

## Dodaci i alati (instaliraj u novoj sesiji ako treba)
- Plugini: `claude plugin marketplace add DietrichGebert/ponytail` → `claude plugin install ponytail@ponytail`; `claude plugin marketplace add JuneYaooo/rea-video` → `claude plugin install rea-video@rea-video` (analiza tuđih videa); token-shield iz anthropic plugin direktorijuma.
- Skilovi u repou (`.claude/skills/`): director-check, ffmpeg, motionmaxxing, remotion-best-practices, video-design, watch.
- Konektori (claude.ai): vidIQ (0 kredita), Canva, Descript, Buffer.
- Korisni javni repoi (samo za učenje/šablone): anthropics/skills, remotion-dev/skills, heygen-com/hyperframes, remotion-dev/template-tiktok, remotion-dev/github-unwrapped, remotion-dev/trailer, WyattBlue/auto-editor, calesthio/OpenMontage (AGPL: samo pravila, bez koda).
- Python: faster-whisper, pyloudnorm, librosa, numpy, pillow, soundfile. Opciono: scenedetect, auto-editor, stable-ts, ffsubsync.

## Sledeće
- Epizoda 2: korisnik bira temu i šalje glas. Isti tok kao a01; kopiraj `episodes/a01_no_boss/` kao šablon, a `src/AntEp01.tsx` kao osnovu kompozicije.
- Thumbnail za a01 (Canva besplatni elementi ili Remotion still); proveriti kredite pre plaćenih poziva.
