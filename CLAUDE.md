# >>> TRENUTNI KANAL: COLONY UNDERFOOT (mravi) — od 12.12.2026 <<<
NAJVAŽNIJE: pre BILO KAKVOG rada na videu pročitaj `docs/colony_underfoot/COLONY_UNDERFOOT_PLAYBOOK.md`.
Za detalje vidi i `docs/colony_underfoot/BRIEF.md` (doslovan brief korisnika; ima prednost).
Učitaj samo deo koji ti treba (§ brojevi), ne ceo fajl svaki put.
Održavaj kratkim: KNOWLEDGE_BASE.md (činjenice + izvor), SOURCE_INDEX.md, ASSET_REGISTRY.md (licence),
PRODUCTION_LOG.md, QUALITY_CHECKLIST.md, TRAINING_PLAN.md (sve u docs/colony_underfoot/).
Ne izgleda kao AI: bez Montserrat VERZALA i žutog karaoke titla, bez lažnog drmanja kamere na pravom snimku. Vrsta na snimku = vrsta u tekstu.
Tekst ispod (PROOF MODE) je istorija starog tech kanala; tehnički pipeline i dalje važi.

## RENDER NA KORISNIKOVOJ NVIDIA (odluka 13.12.2026, važi za SVE sledeće epizode)
Rad se seli u sesiju na korisnikovom PC-ju: pročitaj `docs/colony_underfoot/HANDOFF.md` (sve iz prethodne sesije).
Podloga: `set NVENC=1` pa `python -I episodes/<ep>/edl.py` (h264_nvenc). Remotion render lokalno, bez `--browser-executable`.
Podešavanje novog PC-ja: `tools/setup_windows.ps1` (programi, repo, snimci sa archive.org po tools/ant_media.txt, zvuk iz a01_zvuk.zip).
Ako si ipak u cloud sesiji: `list_computer_folders` → `request_computer_folder`; ako PC nije dostupan, reci to i renderuj na serveru.

## ŠTEDNJA TOKENA (korisnik traži minimalnu potrošnju)
- Render+QC: `tools/rq.sh <Comp> out/x.mp4` (3 linije izlaza). Probni kadrovi: `tools/st.sh <Comp> 30 150 270` → `out/sheet.jpg` (480 px po kadru, pregledaj samo to).
- Nikad ne čitaj ceo veliki fajl: `grep -n` pa `sed -n a,bp`. Izlaz komandi seci (`| tail -3`). Bez ponovnog čitanja posle izmene.
- Isključeni nepotrebni dodaci (social-media-skills ~35k tok/sesiji): `.claude/settings.json`. Token Shield instaliran (/token-shield:advisor).
- Odgovori korisniku kratki, na srpskom. Agenti samo kad baš treba (svaki kreće od nule = skupo).

# Projekat: YouTube kanal "PROOF MODE" (radni naziv) — automatski animirani explainer

Korisnik priča srpski: odgovaraj na srpskom. Želi da radiš samostalno, bez pitanja; sme sve da se
instalira, ali **samo besplatni alati**. Štedi tokene. **ROK: gotov video (10-13 min) za najviše 1,5 h** —
budi iskren o vremenu, meri pre nego što obećaš.
Radimo u cloud sesiji; korisnikov PC je na drugom Claude nalogu (nema Remote Control), ali ima
NVIDIA karticu i pokreće "glasovnu stanicu" (vidi dole). Gotov MP4 + thumbnail + opis šalješ kroz chat.

**Pre svakog rendera nove epizode:** pokreni skill `director-check` (`.claude/skills/director-check/SKILL.md`) i poštuj `docs/PLAYBOOK.md` (§1 ima prednost, §18 = režiserska pravila).

## Stil (inspiracija: @PopTheoryAi — samo stil, ništa ne kopiramo)
Jedno neprekidno tamno "platno" (tačkasta mreža, zrno), elementi se pojavljuju u ritmu naracije:
kartice vesti (krem papir), citati sa markerom, pečati VERIFIED/REPORTED/UNPROVEN, vremenske linije,
grafikoni, velike brojke, čekliste, kinetički naslovi, maskota. Fact-check format, mirna analitička
naracija, ~155 reči/min, tiha muzika stalno ispod glasa, -14 LUFS.
Brend: `src/brand.ts` (ime, boje: pozadina #0F1216, narandžasta #FF6A3D, tirkizna, žuta, crvena;
fontovi Space Grotesk / IBM Plex Mono / Source Serif 4). Maskota BIT (`src/Mascot.tsx`) je privremena —
korisnik će praviti svog karaktera.

## Pipeline (jedna epizoda = `episodes/<ep>/`)
1. Napiši `episodes/<ep>/script.json` (format ispod). Pravila pisanja za govor: kratke rečenice;
   `|` = kratka pauza, `||` = duga; odgovori ("No." "Yes.") kao zasebne rečenice (dobijaju naglasak).
2. GLAS — glavni put: `git push` skripte → korisnikov `glas.bat` (Chatterbox standard, glas br. 4,
   ref `voice/ref_voice.flac`, exaggeration 0.55, cfg 0.5) sam napravi `episodes/<ep>/voice/` i pushuje →
   `git pull`. Rezerva na serveru (Kokoro am_fenrir):
   `VIRTUAL_ENV=.venv-tts .venv-tts/bin/python tools/tts.py episodes/<ep>`
3. `python3 tools/build_ext.py episodes/<ep>` → `build/voice.wav` + `build/props.json`
4. Render (~14 fps; 13 min ≈ 28 min):
   `npx remotion render src/index.ts Main out/<ep>.mp4 --props=episodes/<ep>/build/props.json --browser-executable=/opt/pw-browsers/chromium_headless_shell --concurrency=4 --muted`
5. Zvuk + spajanje: `python3 tools/mix.py episodes/<ep>/build assets/music/calm_01.wav out/<ep>.mp4 out/<ep>_final.mp4`

### script.json
```
{"title": "...", "scenes": [{"label": "THE CLAIM", "chapter": 1, "layout": "row|col|grid", "say": "naracija...",
  "els": [ {"t": "headline", "at": "fraza iz naracije", "source": "TECH WIRE", "date": "NOV 28, 2026", "text": "...", "hl": "reč", "hlCue": "fraza"},
           {"t": "quote", "at": "...", "label": "FROM THE LETTER", "text": "...", "hl": ["..."], "source": "..."},
           {"t": "note", "at": "...", "label": "...", "text": "...", "c": "orange|teal|amber|red"},
           {"t": "stamp", "on": 0, "kind": "verified|reported|unproven", "at": "..."},
           {"t": "timeline", "at": "...", "title": "...", "items": [{"date": "NOV 20", "label": "...", "at": "..."}]},
           {"t": "bars", "at": "...", "title": "...", "unit": "%", "items": [{"label": "DDR5", "sub": "...", "v": 12, "at": "..."}]},
           {"t": "stat", "at": "...", "num": 12, "prefix": "$", "suffix": "%", "decimals": 0, "caption": "..."},
           {"t": "checklist", "at": "...", "title": "...", "items": [{"text": "...", "ok": true, "at": "..."}]},
           {"t": "title", "at": "...", "kicker": "...", "text": "...", "hl": ["reč"]},
           {"t": "mascot", "at": "...", "pose": "point|shrug|think|wave|idle", "mood": "neutral|happy|sus|wow", "say": "..."} ]}]}
```
"at" = fraza iz "say" kada element izlazi (tajming po rečima). Najviše ~3 glavna elementa po sceni.

## Novi kontejner (server se briše)
- `npm ci`; `apt-get install -y espeak-ng`; `uv venv -p /usr/bin/python3.12 .venv-tts` + `uv pip install kokoro soundfile`
  (VIRTUAL_ENV mora biti postavljen zbog spacy modela); `pip install faster-whisper`
- SFX (CC0): `git clone --depth 1 https://github.com/wyzowl/sfx-kit /home/user/wyzowl/sfx-kit` i
  `ln -sfn /home/user/wyzowl/sfx-kit/sounds assets_sfx`; Kenney: github.com/Calinou/kenney-interface-sounds
- Muzika (originalna, generisana): `python3 tools/music.py assets/music/calm_01.wav 7 calm`
- Hugging Face: `HF_HUB_DISABLE_XET=1`; mreža okruženja već dozvoljava HF i PyTorch hostove.
- Chatterbox na serveru (samo test, spor ~RTF 4.7): `.venv-cb` + `setuptools<80` (zbog perth).
- Analiza videa (besplatno, offline): `git clone --depth 1 https://github.com/JuneYaooo/rea-video ~/gh/rea-video`; `uv venv -p python3.12 ~/.venv-rea`; `VIRTUAL_ENV=~/.venv-rea uv pip install "~/gh/rea-video[ocr]" sherpa-onnx` pa ukloni `opencv-python` i ponovo instaliraj `opencv-python-headless`. Upotreba: `~/.venv-rea/bin/rea-video decompose x.mp4 -o out --no-vlm --lang en --ocr-lang en` → `out/ref/VIDEO.md`. Skill: `claude plugin marketplace add JuneYaooo/rea-video` + `claude plugin install rea-video@rea-video`.
- Biranje kadrova iz dugih snimaka: `uv tool install "scenedetect[opencv-headless]"` (`scenedetect -i x.mp4 detect-adaptive list-scenes`); `uv tool install auto-editor`. video-use preskočen (traži plaćeni ElevenLabs).

## Izmereno
Prva epizoda (e01, 8.2 min): glas Chatterbox na CPU 46 min, render 17.6 min (~14 fps), miks 1 min.
Kokoro ~0.45x realnog vremena (CPU). Chatterbox CPU: Turbo RTF 3.3, standard RTF 4.7 (prespor) →
zato GPU stanica. Remotion ~14 fps 1080p30. Test epizoda: `episodes/test`.

## Sledeće (dogovoreno sa korisnikom)
- Dinamičnije: kamera zumira/prelazi na nove elemente, brzi prelazi između scena, "punch" reči
  (NO./YES./40%), nov element na 3-5 s, ikonice (Tabler, MIT), mape.
- NAŠ KARAKTER (odluka korisnika): beli sjajni robot po uzoru na njegovu referencu (pngtree slika —
  NE koristiti samu sliku, zaštićena je; crtamo SVOJU verziju kodom): okrugla bela kaciga, tamni vizir
  sa svetloplavim kružnim očima, disk/slušalica sa strane glave, belo telo, plavi zglobovi i plavi
  pojas, bele šake. Mora da: pomera/klima glavom DOK PRIČA (sync sa glasom), maše i gestikulira
  rukama, trepće, menja izraz očiju. Zamenjuje BIT-a u `src/Mascot.tsx`.
- Thumbnail šablon, outro sa pozivom na subscribe, avatar i baner kanala.
- Tema kanala: tech/AI vesti uz proveru činjenica (podrazumevano dok korisnik ne kaže drugačije).
