# Projekat: novi YouTube kanal (faceless, animirani explainer)

Korisnik priča srpski: odgovaraj na srpskom. Korisnik želi da radiš samostalno, bez pitanja:
sme sve da se instalira, ali **samo besplatni alati**. Štedi tokene, budi efikasan.

## Cilj
Kanal u STILU kanala @PopTheoryAi (montaža i animacija), ali sa našim brendom
(svoje boje, maskota, ime). Ne kopiramo njihove likove, logo ni grafike.
Video 10-15 min, potpuno automatski (kodom), bez ručne montaže.
ROK: jedan gotov video za NAJVIŠE 1,5 h. Ako to nije izvodljivo, korisnik odustaje:
budi iskren, izmeri (benchmark rendera) pre nego što obećaš.
Radimo NA SERVERU (cloud sesija), ne na korisnikovom PC-u (drugi nalog na desktop app-u).
Korisnik šalje videe ovde ili preko Google Drive linka; gotov MP4 + thumbnail + opis
šaljem kroz chat, korisnik ih čuva u folder na desktopu. Server je privremen.

## Referentni kanal: @PopTheoryAi (već analizirano)
- 17 dugih klipova, 11-23 min (većina 17-21), teme: lokalni AI, GPU/VRAM, Nvidia, cene hardvera.
- Najgledaniji: 3rdZLOJpdAw "Before You Believe the Nvidia Spy Story" (128k),
  KB1pqcQ1Od8 "NVIDIA Is Limiting Local AI" (101k). Najnoviji: ZIoVN4qA3Kc (Gemini Neon).
- Thumbnail/dizajn sistem (potvrđeno iz thumbnail-a):
  - Crna pozadina + primarne boje: crvena, kraljevsko plava, žuta, bela (pop-art / neo-brutalizam).
  - Naslovni font ultra-debeo uzak (Anton-stil), beli/žuti, tvrda pomerena senka crvena+plava, bez blura.
    Naslovi kratki i sa tačkom: "ALLEGED." "NO GPU." "SSD."
  - Ilustracije: ravne vektorske "nalepnice", debela crna kontura + beli obod, crtana rukavica-ruka
    sa crveno-plavom manžetnom, slatke maskote, "action lines". Liče na AI-generisane u fiksnom stilu.
  - Produkt fotke: isečeni GPU/mini PC na svetlo sivoj pozadini, cene na privescima.
  - Kartice citata: bela zaobljena kartica, ključna reč markirana žutim, logo u ćošku, sivi datum.
  - Grafikoni u brand bojama (stubići sa ikonicama).
  - Teme: kontroverza + konkretni brojevi ("$95→$429", "8GB→80GB").
- MONTAŽA U VIDEU (analizirano na 3 klipa, DRUGAČIJE od thumbnail-a!):
  - Jedno neprekidno "platno": tamno plavo-siva pozadina sa blagim šumom, bez rezova.
    Elementi se postepeno pojavljuju/slažu/markiraju u ritmu naracije (mirne animacije).
  - "Istraživačka tabla"/dark UI: kartice naslova vesti (krem papir), pisma sa
    markiranim rečima (zeleno/žuto), sitne monospace etikete (izvor, datum),
    tagovi CONFIRMED (zeleno) / ALLEGED (žuto) / RUMOR (crveno), skala dokaza,
    čekliste (NO), vremenske linije sa datumima, sive mape sa lukovima, grafikoni
    (horizontalni stubići), cenovnici, line-art ikonice GPU-a, oglasna tabla od plute
    sa zakačenim cedulјama, kalendar, isečci zakona/dokumenata.
  - Maskota: čovek u odelu sa crvenim balonom umesto glave ("POP"), pojavljuje se povremeno
    i pokazuje. Mi pravimo SVOJU originalnu maskotu.
  - Naracija: mirna, analitička, 159 reči/min, fact-check format sa jasnim okvirom
    (hook: naslov vs. činjenice, pa "svaka tvrdnja dobija tag"), mnogo datuma i izvora.
  - Zvuk: stalna tiha muzika ispod glasa, -14 LUFS, LRA ~3.
- Server: Kokoro radi (~0.45x realnog vremena), Whisper radi (audio preko ffmpeg→pcm,
  HF_HUB_DISABLE_XET=1), Remotion render ~10 fps 1080p (13 min ≈ 25-30 min).

## SLEDEĆI KORAK
U ovom folderu su 3 skinuta klipa (3rdZLOJpdAw, KB1pqcQ1Od8, ZIoVN4qA3Kc). Analiziraj ih:
1. ffmpeg: kadar na svake 2-3 s → contact sheet-ovi (tile), pregledaj ih kao slike (štedi tokene).
2. ffmpeg scene detect → prosečna dužina kadra / broj rezova u minuti.
3. Whisper → transkript, reči u minuti, struktura skripte (hook, poglavlja, CTA).
4. Zaključi: tipove scena, animacije (ulazi/izlazi), glas (AI ili pravi), muziku/SFX, titlove.
Zatim napiši korisniku kratak izveštaj i napravi prvi šablon.

## Odluke
- Glas: Kokoro `am_fenrir` (korisnik izabrao glas br. 3).
- Zvučni efekti (CC0, sigurno za monetizaciju, bez navođenja autora), već na serveru:
  github.com/wyzowl/sfx-kit (320 efekata, 28 kategorija) i
  github.com/Calinou/kenney-interface-sounds (100 UI zvukova, Kenney CC0).
- Muzika: korisnik skida 4-5 mirnih pesama iz YouTube Audio Library.
- Prvi video: start sa 8 osnovnih šablona (~3 h), ostale dodajemo kroz naredne videe.

## Plan alata (sve besplatno)
- Montaža: Remotion (React, render iz koda; besplatan za pojedince i firme do 3 osobe).
- Glas: Chatterbox (resemble-ai/chatterbox, MIT); Kokoro kao brza rezerva (korisnik ga već ima).
- Tajminzi reči: WhisperX (sync animacija na reč). Korisnik već ima Whisper.
- Snimci ekrana članaka/Reddit/GitHub: Playwright.
- Skidanje pozadine: rembg. Reference: yt-dlp.
- Ilustracije: ComfyUI + FLUX.1 schnell (ako GPU ima 8GB+ VRAM); ikonice Tabler/Lucide (MIT).
- Fontovi (Google Fonts): Anton, Archivo Black, Plus Jakarta Sans, JetBrains Mono.
- Muzika/SFX: YouTube Audio Library (korisnik skida ručno u jedan folder).
- Finalni miks: FFmpeg, glasnoća -14 LUFS.
Prvo proveri šta je već instalirano i koji GPU postoji (nvidia-smi).

## Plan po videu (2-2,5 h)
0:00-0:25 tema, istraživanje, skripta (~150 reči/min)
0:25-0:45 glas + WhisperX tajminzi
0:45-1:30 plan scena (JSON) + asseti
1:30-2:10 Remotion render + muzika/SFX + loudnorm
2:10-2:30 thumbnail u istom stilu, naslov, opis, provera
