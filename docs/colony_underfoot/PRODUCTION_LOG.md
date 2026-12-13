# PRODUCTION_LOG
- 12.12.2026 Kanal prelazi na mrave: „Colony Underfoot“. Brief je sačuvan doslovno (BRIEF.md).
- 12.12.2026 Font: Montserrat 900 VERZAL i žuti karaoke titl su odbijeni („previše AI“). Novi sistem je Source Serif 4 + IBM Plex Sans (PLAYBOOK).
- 12.12.2026 a00 (prva verzija): presek gnezda je bio NETAČAN: simetrične grane i jajaste komore. Ispravka po Tschinkel 2004: horizontalne komore, gornje veće.
- 12.12.2026 Wikimedia vraća 429 sa cloud IP-a; Internet Archive radi (advancedsearch + licenseurl filter).
- 12.12.2026 YouTube analiza: yt-dlp + korisnikovi kolačići (/root/.yt, nikad u repo) + deno.
- 12.12.2026 a00 v2 (src/AntTest.tsx + src/ant2d.tsx), 10 s:
  - kadrovi: REAL FOOTAGE (NPS) → 2D RECONSTRUCTION (presek po Tschinkel 2004, oznaka „Illustrative reconstruction“) → REAL FOOTAGE krupno;
  - glas: Chatterbox, glas 4, CPU 5 min za 7.8 s; vreme reči iz faster-whisper small.en (izgovor je proveren transkriptom);
  - 2D mrav: tronožac L1-R2-L3 / R1-L2-R3, faza = pređeni put / dužina koraka (bez klizanja stopala), zastoji, varijacija brzine i veličine;
  - look.py: pokret 4.6/255 (u ljudskom opsegu), −14.9 LUFS, TP −1.3, G0/G2/G3 PASS, bez upozorenja.
- NAUČENO (miks): sidechaincompress se završava sa signalom koji ga upravlja → glas za sidechain MORA imati apad=whole_dur, inače podloga utihne posle glasa.
- NAUČENO (faster-whisper): verzija PyAV ne odgovara → zvuk dati kao numpy niz (ffmpeg f32le 16 kHz), ne kao putanju do fajla.
- 12.12.2026 a00 v2 ocena korisnika **4/10**. Mane: loša boja i sitan tekst, „užasan“ krug, linije preko teksta.
- 12.12.2026 a00 v3:
  - uvedene pločice, statična bela strelica, bočni IK mrav (antSide.tsx), kamera ulazi u komoru matice, rez nazad na snimak;
  - look.py: bez mrtvog kadra, −14.8 LUFS, pokret 3.9 (malo ispod 4.4: statičan prvi kadar i tamni presek).
  - Reference viđene vizuelno (kontakt-listovi): PBS Eons (beli tekst na crnoj pločici dole levo, fotografije sa okvirom), Real Science (ilustrovani bočni mravi, jednostavne pune strelice, skala „~2 mm“).

## 13.12.2026 — a01 "No Boss" (8:26)
Glas: ElevenLabs Drew (korisnik), 6:48 -> timeline.py (pauze) 8:26. Snimci archive.org originali (1080p; 4K samo AntLapse).
edl.py: 109 kadrova, medijana 4.1 s, kodiranje podloge ~30 min (CPU 4 jezgra). Wikimedia Commons API: rate limit, nije korišćen.
