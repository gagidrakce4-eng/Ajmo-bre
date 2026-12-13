# COLONY UNDERFOOT — Playbook (sažeto, trajno)
Izvor: BRIEF.md (doslovan, ima prednost). I dalje važe naša ranija pravila iz docs/PLAYBOOK.md:
vidljiva promena na 2–3 s, kvalitet, §18 režija, §19 anti-AI, §20 zanat, §22 analiza referenci.
Gde se pravila sudare, prednost ima brief (npr. „nema mehaničkog reza na N sekundi“ kod divljih snimaka; promena može biti i unutar kadra).

## Identitet: „terenska sveska prirodnjaka“ (naš, original)
- Pravi snimci i fotografije su temelj. Grafika izgleda kao naučna ilustracija: tanka mastilo-linija na krem papiru, presek tla u tamnosmeđoj boji.
- Paleta: smeđa tla #3a281e / #6b4a33, šumska zelena #3f5a3a, ugalj #1c1a18, krem #efe6d2, kontrolisani crveni akcenat #b8322a. Bez orange-teal korekcije i bez sjaja.
- Tipografija (najviše 2 porodice):
  - **Source Serif 4** za naslove i imena vrsta; rod i vrsta UVEK u italiku: *Pogonomyrmex*;
  - **IBM Plex Sans** za titlove, etikete i izvore. Etikete su VERZAL sa razmakom 0.12em i malim slovima (16–22 px).
  - NE: Montserrat 900 VERZAL, žuta karaoke reč, Permanent Marker („YouTube/AI“ izgled; korisnik odbio 12.12.2026).
- Titl: rečenični oblik (velika i mala slova), 46–54 px, bela boja sa mekom senkom, 1–2 reda. Buduće reči su blago prigušene. Nema skakanja ni skaliranja reči.
- **OZNAKE (korisnik, 12.12.2026: krem tekst i krug su „užasni, loše se vide“):**
  - Bele oznake na tamnoj pločici: rgba(14,11,9,.88), crvena leva ivica 4 px, IBM Plex Sans 600, **24 px**, VERZAL, razmak 0.07em. Pojavljuju se brisanjem sleva (9 kadrova).
  - Linija oznake počinje belom tačkom NA objektu i završava se na IVICI pločice. Nikad ne prelazi tekst.
  - Pokazivanje na objekat u pravom snimku radi se **čistom belom strelicom** (7 px, puni trougaoni vrh, senka). Crta se jednom i STOJI. Kadar je tada statičan (bez zuma), da cilj ne beži.
  - NE: krugovi oko objekta, krem tekst bez podloge, sitan tekst (< 20 px).
- Kartica vrste: tamna pločica gore levo; serifni naziv 40 px, ispod rod u italiku sa lokacijom 21 px.
- Titl: Plex Sans 600, 50 px, čista bela sa jakom senkom, plus blagi tamni prelaz na dnu kadra.
- Ilustrovani mravi: BOČNI pogled (`src/antSide.tsx`): IK noge, stopala zaključana, tronožac. Kamera ulazi u komoru da se mrav vidi izbliza (oko 100 px).

## Svaki vizual se klasifikuje (§25)
REAL FOOTAGE / REAL PHOTOGRAPHY / 2D EXPLAINER / 3D RECONSTRUCTION / SIMULATION / GENERATED ILLUSTRATION.
Rekonstrukcija ili simulacija dobija sitnu oznaku „Illustrative reconstruction“. Sintetika se nikad ne predstavlja kao snimak.

## Vrsta = istina
- Snimak mora biti iste vrste (bar istog roda) kao vrsta o kojoj se priča. Ako vrsta nije potvrđena, pišemo rod: *Pogonomyrmex* sp.
- Činjenica jedne vrste se ne prenosi na drugu bez provere (npr. veličina kolonije *P. barbatus* nije pravilo za sve žeteoce).

## Kamera (§12)
- Na pravom snimku nema veštačkog drmanja. Dozvoljen je samo spor push-in ili nikakav pokret.
- Prelaz sa površine pod zemlju je motivisan, glatko spušta kameru i usporava pri dolasku.
- Bez beskrajnih zumova, lažne hromatske aberacije, odsjaja sočiva i crnih traka.

## Zvuk (§20–21)
Ambijent staništa (vetar, pesak) i tiha minimalistička muzika. Prelazi imaju meke teksture, a ne „bum“ i dramatične whoosh efekte. Mrav nikad nema glasne korake. Narator zvuči ljudski (Chatterbox, glas 4), a ne kao čitač vesti.

## Pisanje (§17)
Zabranjene fraze: „In the fascinating world of…“, „But that's not all…“, „Imagine a world where…“, „…will shock you“, „Nature never ceases to amaze“, „more than meets the eye“. Konkretno, proverljivo, 130–155 wpm. Svaka tvrdnja ima izvor u KNOWLEDGE_BASE.md, a svaki pasus ima vizuelni plan.

## Tok rada: BRIEF §32 (20 koraka). Kontrola kvaliteta: QUALITY_CHECKLIST.md plus `look.py` posle svakog rendera.

## PRAVO > NACRTANO (korisnik 12.12.2026: „ovo je top bravo“ za kadar sa pravim odlivkom)
- Kao profesionalci (Real Science, PBS Eons): ~85% pravi snimci/fotografije; grafika minimalna.
- Podzemlje prikazuj PRAVIM predmetom: fotografija odlivka gnezda (otvoreni radovi, CC BY: PLOS ONE, J Insect Sci). Pozadina je prava tekstura tla (Poly Haven, CC0). Odlivak ceo u kadru, spor push-in, pločice sa linijom. Izvor i licenca u uglu.
- Mravi: isečci sa PRAVIH fotografija (iNaturalist CC BY/CC0), animirani rigom (src/antPhoto.tsx). Vektorski nacrtani mravi i tuneli = „AI“, ne koristiti.
- Izvori otvorenih slika: Europe PMC fullTextXML (licenca u <license>), PLOS slike: journals.plos.org/plosone/article/figure/image?size=original&id=10.1371/journal.pone.XXXXXXX.g00N

## v6 (12.12.) — SAMO PRAVI SNIMCI
- Korisnik: bez Blendera, bez fotografija, samo pravi video + odlivak (odobren). Bez tamnih pločica: beo tekst + meka senka + tanka crvena linija.
- Kinetički tekst (velike serif reči izranjaju iz maske) preko snimka da ne idu samo snimci.
- Izvor: archive.org `Flickr-6775862735` "The Harvest", Bob Peterson, CC BY 2.0, P. badius (ista vrsta kao odlivak). Utisnut tekst u originalu → crop + lanczos upscale (720p izvor, malo mekano).
- Videvo/Pexels/Commons API blokiraju automatsko preuzimanje — ne zaobilaziti; koristiti archive.org (radi) ili ručno skinute snimke od korisnika.
- v7: korisnik — crvene crtice uz tekst izgledaju AI. NIKAKVE ukrasne linije uz tekst. Tekst ulazi kao u dokumentarcima: meko iz zamućenja (blur 9px→0, opacity, 10px pomak, blago sužavanje razmaka) — `docIn()` u src/AntTest.tsx.
- v8 PRAVILO (korisnik, apsolutno): TEKST NIKAD NE SME PREKO MRAVA. Svaki tekst ide u prazan prostor.
  Pre postavljanja: `python3 -I tools/freespace.py <clip> <t0> <t1> <w> <h> --pref x,y` → x y overlap%; overlap MORA biti 0.0
  (mapa mrava = unija kroz celo vreme dok tekst stoji; detekcija po boji/tamnoći jer se kamera trese).
  Ako nema mesta u kadru → tekst ide na sledeći kadar sa praznim prostorom (npr. jedna radnica na pesku).
- Titl se NE utiskuje u sliku (prekriva mrave) → poseban `.srt` za YouTube CC: `python3 tools/srt.py words.json out/x.srt`.

## v9 — POUKE IZ 53 DOKUMENTARCA (archive.org: Planet Earth I/II/III, Blue Planet I/II, Life on Earth, Trials of Life, BBC Ants 2016, NOVA, Nature, Wild Discovery…; `tools/doc_study_ia.py`, sirovo u research/docs50/, van gita)
Merenje: prvih 6 min, rez = scene>0.32 (donja granica: pretapanja i slični kadrovi se ne broje).
- Dužina kadra: medijan ASL 10.9 s (IQR 6.7–19.5); medijan kadra 6.1 s. Novi BBC (PE II/III, BP II) 4.9–8 s; stari (1979–1990) 12–20 s.
- Oko 1/3 kadrova traje duže od 8 s: dugi kadrovi postoje uvek, za ključne trenutke.
- NAŠE PRAVILO (uz BRIEF „promena svakih 2–3 s“, koji ima prednost): rez na 3–6 s. Promena unutar kadra (pokret životinje, spor zum, tekst) računa se kao promena. 1–2 duga kadra (8–12 s) po minuti, samo za vrhunac radnje.
- Gramatika sekvence (PE II, lenjivac): totalni plan iz vazduha → srednji → krupni → detalj (oči/čeljusti) → opet širi. Jedna životinja ostaje 8–15 kadrova zaredom; ne skače se na drugu vrstu posle svakog kadra.
- Hladni uvod: najjači snimci i jedno pitanje PRE naslova. Kod njih naslov ide posle 1,5–2,5 min; kod nas, za YouTube 8–10 min, posle 20–40 s.
- Naslovna kartica: tanka, razmaknuta verzalna slova, mala, centrirana u PRAZAN prostor (nebo, tama). Bez kutija, linija i boje.
- TEKSTA SKORO NEMA: samo naslov, „Presented by“ i poneki natpis mesta. Sve ostalo nosi naracija. Kod nas tekst najviše 1 put na 30–45 s, samo kad dodaje činjenicu (ime vrste, mesto, broj). Uvek u praznom prostoru (freespace.py).
- Kontekst i razmera: kadar druge životinje ili čoveka (medved kopa mravinjak, ruka sa mravima) daje razmeru. Za mrave: prst ili list u kadru.
- Naracija uvodi (titlovi sa archive.org): uglavnom su to sponzorske poruke, pa za uvod narativa nema korisnih podataka. Ostaje pravilo iz §17.

## v9b — MONTAŽA (iz OpenMontage documentary-montage edit-director, AGPL; samo pravila, bez koda)
- Trajanje kadra po tonu: miran/svečan 3.5 s (2–6), sanjiv 3 s (1.5–5.5), napet 1.2 s (0.5–2.5). Glavni kadar dobija maksimum; nikad ga ne skraćuj da se uklopi u trajanje.
- Iz klipa uzmi najbolji podprozor (iz 12 s obično 3 s). Seci PRE kraja radnje (pogled, ne odlazak iz kadra). Ostavi 4–6 frejmova rezerve na oba kraja. Nikad zamrznut poslednji frejm; ako treba, uspori 0.5–0.75 samo statičan snimak.
- Prelazi: skoro sve tvrdi rezovi. Pretapanje 0.5–1 s samo za protok vremena. Zatamnjenje samo između činova. ZABRANJENO: wipe, slide, zoom-blur, RGB split, light leak, glitch (jezik društvenih mreža).
- Muzika: važni rezovi na udarac. JEDNOM po filmu ~2 s tišine u emotivnom centru. Muzika se gasi u poslednjih 3–5 s.
- Ujednačen izgled: sav materijal isti odnos stranica i ista gradacija boje (LUT) preko celog filma.
- Susedni kadrovi: ne isti objekat u istoj veličini (to je slajdšou). Menjaj paletu bar svakih 4 reza. Dva pana zaredom ne idu u istom smeru.
- L-rez: zvuk izlaznog kadra (šuštanje, kiša) teče 0.5–1.5 s preko ulaznog. Koristi ga na 3–4 najteža prelaza.
- Alati: `rea-video decompose` rastavlja referentni dokumentarac (VIDEO.md); `scenedetect` traži kadrove u dugom snimku; `earshot timeline x.wav --video x.mp4` je „uho“ za proveru zvučnih tačaka i ambijenta.

## v10 — tekst i animacija (13.12.2026: tekstualni vodiči; YouTube je sa servera vraćao 403, video tutorijali nisu gledani)
- Animacija teksta se oseća, ne primećuje: fade + pomak 10–40 px ili skala 98→100 %, UVEK easing (nikad linearno); jedan tip pokreta kroz ceo video.
- Kartica sa imenom/vrstom: 3–5 s; naslovna kartica 2–4 s; što manje reči; čitljiv font; senka ili meka senka umesto kutije; u safe zoni.
- Ilustracije gde nema snimka (odlivak gnezda, model susreta, splav, farma gljiva): mastilo na tamnom papiru, crtanje linijom, isti grade/zrno kao snimci, natpisi u razmaknutim malim slovima.
- Muzika: sidechain na glas (diže se u pauzama), napeta podloga samo u delu opasnosti.
- Glas ElevenLabs (Drew) ide ~165 reči/min: razmak između pasusa 1.0 s, između celina 2.2–3.2 s -> 6:48 glasa = 8:26 videa.
