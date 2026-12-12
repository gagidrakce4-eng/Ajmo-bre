# PROOF MODE — pravilnik za dokumentarce (montaža, tekst, glas, zvuk)

Sažetak istraživanja (2026-12-05) + pravila korisnika. Brojevi iz izvora su polazne tačke, ne zakon: proveravaj na retention grafu.

## 1. Pravila korisnika (obavezno)
- Na ekranu se nešto vidljivo menja najkasnije na **2–3 s** (nova slika, rast/zum na ključnu reč, podvlačenje, zaokruživanje, novi element sa druge strane, broj koji odbrojava, marker). Titlovi se ne računaju. Svaka promena prati ono što se izgovara.
- Sve centrirano i uredno, bez preklapanja. Prazan prostor samo kad kompoziciono ima smisla.
- Bez robota. Mali, nenametljiv „FOLLOW FOR MORE“ dole desno, koji ne zatrpava ekran.
- Prave slike i isečci sa neta su glavni vizual (crveni marker preko fraze dok se izgovara). Kartice iz koda samo kad nema pravog materijala.
- Karaoke titlovi (Montserrat, izgovorena reč u boji), tekst ne drhti.
- Hook je najvažniji: mamac sme da bude ljut, a teorije se navode kao teorije. Kraj je pitanje publici, bez ograde.

## 2. Tekst (postavka)
- **Hook ≤ 10 s**: ispuni obećanje naslova + tenzija + konkretna vrednost. Otvori sa najjačom tvrdnjom ili rezultatom, pa se vrati na postavku. Bez pozdrava i logoa.
- **Prvih 30 s**: prvi „deo obećanja“ isporučen; prva promena obrasca do 0:30, druga do 1:30.
- **Otvorena petlja** između 0:30 i 2:00 koja se zatvara kasnije („treći dokaz je onaj koji…“). Najviše 2–3 aktivne petlje u isto vreme.
- **Ciklus pitanje → izveštaj → novo pitanje** (Johnny Harris): svaki odgovor otvara novo pitanje.
- Rečenice povezuj sa **„ali / zato“**, nikad „i onda“.
- **Re-hook na 40–60%** trajanja (tu je pad gledanosti): novi ulog, preokret ili kontradikcija („sve što sam rekao ima jedan izuzetak…“).
- Numerisan napredak i povratni pozivi („to je prvi trag; drugi je skuplji“).
- Kontrast: predstavi informaciju, pa je zakomplikuj.
- Kraj: odgovori na pitanje iz hooka (hook je ugovor), pa jedno pitanje publici. Bez dugog outra. Poslednjih 5–20 s je zona end screena: neka tu ide samo zaključak.
- **Za uho**: aktivne, kratke rečenice; jedna misao po rečenici; brojevi napisani rečima na način kako se izgovaraju; bez skraćenica koje TTS čita čudno; bez izdvojenih rečenica od 1–3 reči („No.“, „Yes.“). Zarezima i znakom „|“ upravljaj pauzama.
- Tempo naracije je oko 150–170 reči/min (titlovi su čitljivi do ~180).

## 3. Montaža i kadrovi
- Murch: **emocija > priča > ritam > pogled oka**. Rez ide tamo gde se menja ideja, ne po štoperici.
- Promena na ≤ 2,5 s: kadar duži od toga dobija pod-taktove (blagi zum 3–4% na ključnu reč, podvlačenje, zaokruživanje, sledeća stavka).
- **Ken Burns**: menjaj smer (L→D, D→L, unutra, napolje) od slike do slike; ne kreći kretanje na prvom frejmu; izlaz sa ease-out.
- **Prelazi**: menjaj vrste (klizanje, prolaz kroz zum, potiskivanje gore, utapanje), da se ne ponavlja isti. Poglavlja idu kroz tamu. Brzi „whip“ prelazi samo retko.
- Udarni kontrast: posle gustog dela ide čist ekran sa brojem.
- Kinetički tekst: brojevi i ključni pojmovi, nikad cele rečenice; 1–2 po minutu kao „stat drop“.
- Kretanje teksta: ease-out, kratko (8–16 frejmova), bez preteranog odskoka. Kad se sve kreće, ništa se ne ističe: animira se samo ono što je važno.
- Boja: isti „grade“ na svim fotografijama (blago smanjena zasićenost, malo kontrasta, hladne senke, zrno). Kroz ceo video izgleda kao jedna celina.

## 4. Raspored i čitljivost
- Bezbedna zona: tekst unutar ~10% od ivica; titlovi u donjoj trećini, iznad trake YouTube kontrola.
- Titlovi: do 6 reči / ~32 znaka po redu, 1 red, visina ~5% ekrana (56 px na 1080p), beli tekst sa senkom.
- Tekst mora biti čitljiv na telefonu: najmanje ~22 px za sitne oznake, 40+ px za ključne poruke.
- Jedan fokus po kadru; centrirana kompozicija; sekundarni elementi idu sa strane, ne na sredinu.

## 5. Glas (Chatterbox, glas 4)
- exaggeration 0.5–0.55, cfg 0.5 (kontrolisano). Veći exaggeration ubrzava, manji cfg usporava.
- atempo 1.04. Pauza od 0.45 s između scena, 0.95 s pre poglavlja.
- Obrada: lagan EQ i kompresija (ne pretrpavati), de-esser i tihi „room tone“ na oko -55 dB, da glas ne zvuči sterilno.
- Ime koje TTS kvari piše se fonetski u skripti (titlovi uzimaju tačan pravopis iz plana).

## 6. Zvuk
- Muzika 18–24 dB ispod glasa, ducking 6–12 dB; muzika se menja na granici poglavlja, ne iz trenutka u trenutak.
- **Tišina pre otkrića**: muzika nestaje 0.6–1 s pred udar poglavlja ili velike brojke, pa udar (vrh risera tačno na frejmu udara).
- Efekti štedljivo, uvek uz neki događaj (prelaz, marker, pečat). Naizmenično tiho i glasno.
- Glasnoća: -14 LUFS integrisano, true peak ≤ -1 dBTP.

## 7. Prava i izvori
- Wikimedia Commons: koristi slobodne licence, uvek sa natpisom na ekranu. Ako je slika neslobodna na Wikipediji, nije slobodna ni za nas.
- Isečci vesti i sajtova: kratki, uz komentar (fair use). Nikad lažni dokumenti predstavljeni kao pravi.
- Bez tuđe muzike; koristi samo kodom generisanu ili CC0.

Izvori: prepublish.ai (pattern interrupts), lenspov.com (retention), vortexxcel.com, rivereditor.com, editorduel.com (Johnny Harris), vidgenn.com, nofilmschool/studiobinder (Murch), Nikon/Sound on Sound (tišina pre udara), overseeros/capcut (nivoi muzike), Section 508/EU (titlovi), YouTube Help (fair use), Adobe/Masterclass (Ken Burns), Resemble AI/Chatterbox README (glas).

## 8. Analiza: MagnatesMedia „The INSANE Truth About OpenAI“ (yt-dlp + /watch, 2026-12-05)
- **Uvod (0:00–2:00):** najmanje 44 reza/min, ali u naletima (medijana 0,1 s, p90 2,2 s). Počinje pravim isečkom intervjua koji provocira („Why should we trust you?“ / „You shouldn't.“). Prelazi su bljesak svetla, TV šum i pocepani papir. 3D logo, munje i čestice; cela paleta je u boji teme (OpenAI zelena). Najava teme stane u ~40 s, pa ide muzički naslov i tek onda priča.
- **Sredina (8:00–9:30):** samo ~7 reza/min, medijana 10,7 s. Kadar se ipak ne zaustavlja, nego se **gradi**: ikonica uleti, tekst se otkuca, oko nje niču nove ikonice, pojavi se citat, pa kamera odzumira i otkrije da je sve na ekranu u sobi. Promena na 2–3 s bez reza.
- **Kasnije (20:00–21:30):** ~31 rez/min. Prave snimke (saslušanje, prezentacija) smenjuju se sa siluetama i stilizovanim grafikama. Glitch (RGB) prelazi za dramatične trenutke, a između celina kratak prelaz u crno.
- **Pouke za nas:**
  1. Hook može da počne pravim citatom ili isečkom, pa tek onda narator.
  2. U mirnim delovima kadar se dograđuje, a ne seče.
  3. Paleta prati temu.
  4. Glitch se koristi samo za dramatične trenutke.
  5. Natpis sa imenom ide uz lice, a otkrivanje šire slike se radi povlačenjem kamere unazad.

## 9. Alati (šta postoji u kodu)
- `tools/planlib.py`: pomoćne funkcije za plan kadrova (`from planlib import *`). Svaki kadar prima: `tr` (slide/zoom/up/fade/glitch), `ann` (krug/podvlačenje/strelica na reč), `pullCue` (kamera unazad), `typing=True` (kucanje) i liniju `{"t":..,"ul":"fraza"}` (podvlačenje na reč).
- `tools/build_doc.py`: sam ubacuje taktove (blagi zum na jaču reč) tako da nijedan trenutak nije miran duže od 2,5 s. Prelazi se smenjuju, a preklop dva kadra je samo 3 frejma.
- `src/Doc.tsx`: ujednačen grade fotografija, mali „FOLLOW FOR MORE“ i bez robota.
- `tools/mix_doc.py`: tišina u muzici i riser pred svako poglavlje, room tone na -55 dB, tiši whoosh-evi.

- `tools/fill_beats.py <build>/props.json 3.0`: pravilo "promena na najviše 3 s" — gde u kadru nema promene duže od 3 s, ubaci takt (blagi zum) na izgovorenu reč. build_doc.py ga sam pokreće na kraju.
- VAŽNO (korisnik 2026-12-05): taktovi više NE skaču zumom (izgledalo je kao seckanje). ShotWrap radi jedan glatki zum kroz ceo kadar (jačina raste sa brojem taktova, max 10%). Promena na 2-3 s = novi sadržaj (linija, marker, stavka, rez), ne skok zuma.
- Uvod (2026-12-05, korisnik): prve 3-4 s = prava fotografija + naslov videa krupno (npr. "THIS IS THE END / OF BITCOIN" pa posle 1.5 s "OR IS IT?" preko `{"t":..,"d":42}`), tek onda grafik. Nikad grafik/tabela kao prvi kadar (izgleda kao AI slop). Poglavlje: 4 s na ekranu (build_doc to sam drži) + 1.4 s pauze u glasu.
- Najava poglavlja glasom (korisnik): napravi `episodes/eNN_chapters/script.json` sa scenama "Chapter one: The Warning." redom po poglavljima, glas u Colabu (`voice_gpu.py episodes/eNN_chapters`). build_doc ih sam ubacuje: 0.7 s pauza, najava, 0.9 s, pa tekst; kartica ~4 s (ne duže od 4.6 s).
- Hook glasom (korisnik): `episodes/eNN_intro/script.json` sa 2 scene ("This is the end of Bitcoin." / "Or is it?"); build_doc ih stavlja pre prve scene (0.2 s između, dužina na cele frejmove) i poslednju liniju naslova pali tačno na drugu rečenicu. Male izmene na početku: render samo glave (--frames) + ffmpeg concat sa starim videom (pomak = dužina uvoda u frejmovima), ~10 min umesto 40.
- Centriranje (2026-12-05): mreže, poređenja, citat bez slike i bočne fotke su centrirani u zoni iznad titla (paddingBottom 120 / (950 - h - 60) / 2). Test slike: jednom `npx remotion bundle`, pa `remotion still <bundle> ...` paralelno; posle izmene koda obriši node_modules/.cache (pokvaren keš je dao stari izgled).
## 10. Dopune (2026-12-05, drugi krug)
- **Font:** Montserrat se učitava preko `@remotion/google-fonts` (600–900). Sistemski Montserrat nema Black/ExtraBold, pa su naslovi ranije bili tanji.
- **Tekst nikad ne izlazi iz kadra:** `fitText` (`@remotion/layout-utils`) smanji liniju ako je preduga (kinetic 1600 px, foto 1080, bočno 880, poglavlje 1600).
- **Svetlosni bljesak (`tr: 'leak'`, `@remotion/light-leaks`):** topao, preko reza, 26 frejmova, opacity 0.55. Automatski ide na sva poglavlja i na svaki 4. rez u prvih 45 s (hook). Ne preteruj: ceo ekran ne sme da ostane žut.
- **Zatamnjena/zamućena slika iza teksta i kartica je NAŠ STIL** (korisnik je pohvalio) – ne dirati.
- **J/L rez:** kadar ulazi 0,12 s pre izgovorene reči, a nova scena već tokom pauze pre rečenice (slika vodi glas).
- **Ritam:** smenjuj brze i mirnije delove („kontrast“). Previše montaže umara gledaoca.
- **Glas:** tri tačke i crtica su prirodne pauze/promena tona. Pre velikog otkrića ide duža pauza. Glas može da „odluta“ kroz dug tekst, pa proveri energiju na početku i na kraju.
- **Kraj:** poslednjih 10–15 s je prirodan zaključak i pitanje publici + izgovoren poziv (end screen sam po sebi se lako preskoči).

## 11. Thumbnail (2026-12-05: istraživanje + analiza MagnatesMedia, Coffeezilla, ColdFusion, Moon, Johnny Harris)
- **Test na prvi pogled:** gledalac ima delić sekunde. Sve mora da se razume i na 168 px (predlozi sa strane), a ne samo na 1280.
- **Najviše 3 glavna elementa** (Paddy Galloway): lice + tekst + jedan predmet/logo. Najviše 1–2 lica.
- **Lice:** veliko, jasno, sa emocijom; „zatečen trenutak“, a ne poza. Najbolji probojni videi u ~70–80% slučajeva imaju lice (vidIQ).
- **Tekst:** 1–5 reči, ogromno, belo sa crnom ivicom ili u crvenoj kutiji. Tekst dopunjuje naslov, ne ponavlja ga. Najjači su jedna reč (Moon: „HELL“, „PSYOP“) ili citat u navodnicima (ColdFusion).
- **Kontrast pre boje:** svetao subjekat na tamnoj pozadini. Pozadina zamućena i 20–40% manje zasićena od subjekta. Obojen sjaj (rim) oko osobe da je odvoji od pozadine, a vinjeta da pogled ide ka sredini.
- **Pozadina nosi značenje:** zastava, berza, crvena linija pada, logo firme (blagi glitch).
- **Priča u slici:** strelica od jedne osobe ka drugoj, pečat („SPY?“, „CLASSIFIED“), krug oko detalja.
- **Ivice:** isečena osoba mora da ide do ivica kadra (ramena izlaze iz kadra). Nikad ne sme da se vidi ivica originalne fotke. Ako je fotka odsečena, prvo traži drugu fotku sa celim ramenima.
- **Dole desno ne stavljaj ništa važno** (tu YouTube stavlja trajanje).
- **Optužba stvarnoj osobi uvek ide kao pitanje** („SHE GAVE CHINA EVERYTHING?“). Mamac je isti, a nema tužbe.
- **Uvek 3 različita koncepta** (ne 3 nijanse istog) za YouTube Test & Compare. YouTube bira pobednika po udelu vremena gledanja, ne po CTR-u. Test traje ~2 nedelje.
- **Alat:** `episodes/<ep>/thumb/variants.json` → `python tools/thumbs.py episodes/<ep>` pravi A/B/C + `_mobile.png` (provera na 360 i 168 px). Isecanje osobe: rembg (`isnet-general-use`, alpha matting), pa crop na bbox.

## 10. Novi kadrovi (2026-12-05, Nvidia v2): sadržaj na izgovorenu reč
Pravilo korisnika: promena na 2-3 s = NOV SADRŽAJ (tekst, slika, kartica, iglica), ne zum.
Svaki ključ koji se završava na `At` sa tekstom (npr. `inAt="Jensen"`, `sayAt="said"`, `"Jensen#2"` = drugo pojavljivanje)
build_doc pretvara u frejm te reči. Helperi u tools/planlib.py:
- `TALK(at, CARD(...), CARD(...))`: kartice razgovora. Kartica uleti sa svoje strane 0.2 s pre imena (inAt), prazna (skelet + tačkice),
  citat se ispiše na "said" (sayAt). Druga kartica desno, prva se zatamni. `plain=True` = prepričano (bez navodnika).
  Logo (.png) ide na belu podlogu; bez slike = silueta "?". `stamp/stampAt` = pečat (DENIED, FELONY?).
- `MAPV(at, views, pins, routes, hl)`: prava mapa (world-atlas + d3-geo), kamera leti između pogleda, iglice/rute/države na reč.
- `COL(at, CI(...))`: kolaž, isečci "tresnu" jedan po jedan. `FOC(at, snap, [("mark", cue, natpis)])`: zum na obeleženi deo isečka.
- `LST(at, items, title, img)`: lista na reč (ikone num/x/check). `PAN(at, items)`: vertikalni paneli. `L(t, cue, boja)`: linija na reč.
- `lt=LT(ime, uloga, cue)`: natpis sa imenom za bilo koji kadar. `move=out|left|right|up|down`: kretanje kamere po fotografiji.
- Prelazi: slide, push, zoom, wipe (crvena ivica), up, whip (zamućenje), fade, iris; pokrivajući prelazi sami produže prethodni kadar.
- Posle build-a: `build/gaps.json` = rupe > 3 s bez novog sadržaja (treba da bude prazno ili skoro prazno).

## 12. Naučeno sa YouTube-a (2026-12-05): MagnatesMedia tutorijal + ColdFusion "The NVIDIA Scandal Goes Deeper"
Pravilo za sledeće videe: promena sadržaja na najviše 2.5 s (fill_beats prag 2.5), još više efekata, PRAVIH slika i snimaka, što manje AI kartica.
ColdFusion (ista tema!): ~7.5 rezova/min, ali unutar kadra stalno nešto stvarno: pravi TV snimci (CNN/Bloomberg/Fox sa trakama),
foto parovi, isečak članka. Šta da preuzmemo (legalno):
1. **Pravi snimci umesto fotografija:** C-SPAN / senate.gov / house.gov saslušanja = snimci američke vlade (javno dobro), Wikimedia video,
   zvanični press snimci. Kratki klip (3-6 s) Jensena pod zakletvom vredi više od bilo koje kartice. (TV kuće: NE, autorska prava.)
2. **Članak kao novina:** bela strana, naslov + fotografija desno, pa ceo tekst siv a JEDNA rečenica se "upali" (crna/podvučena) dok se
   izgovara. ColdFusion to radi za NYT. Naš FOC + marker je blizu; dodati varijantu "dim all, light one sentence".
3. **Mesto i datum** na svakoj fotografiji događaja, dole levo ("Taipei, Taiwan, June 2, 2024"); gledalac odmah zna gde smo.
4. **Par logotipa na crnom** (FBI + DOJ) kad se pominju institucije; ulaze jedan za drugim.
5. **Stručnjak u kadru:** kad imamo citat stručnjaka, njegova fotografija + traka sa imenom (lower third), ne samo tekst.
MagnatesMedia (tutorijal "Vane Motion"):
6. **2.5D paralaksa:** fotografija isečena u slojeve (osoba / pozadina) na različitoj dubini, kamera široki ugao (10 mm) klizi bočno;
   sledeći pokret kamere počinje PRE kraja prethodnog -> kamera nikad ne stane (glatko, bez seckanja). Kod nas: rembg/izdvajanje osobe
   + dva sloja sa različitom brzinom pomeranja (lagano, bez zumiranja teksta).
7. **Prelaz "kroz" objekat:** kamera uleti kroz prozor/staklo u sledeću scenu (zamućenje iza, tekstura stakla, odsjaj pre prolaska).
8. **Godina/datum kao naslov** sa narandžastim gradijentom i blagim sjajem, pojavi se tačno kad se izgovori (slovo po slovo).
9. **Kolor gradacija** za filmski izgled (blaga difuzija svetlih delova, minimalna hromatska aberacija), **motion blur** na svim pokretima.
10. Meke ivice (feather maska) na isečenim slojevima, nikad oštar rub fotografije.

## 13. Lekcije sa YT, runda 2 (2026-12-05) + nove animacije

**Paddy Galloway (Colin & Samir, "The New Rules of YouTube (2027)", WyiGFFTnIS4)**
- TV je sada >50% gledanja velikih kanala; prosečna dužina long-form videa +51% od 2020 (20+ min česti). Ako biraš između odličnih 12 i odličnih 24 min -> 24.
- Prvih ~15 s i dalje odlučuje: **potvrdi klik** (tačno ono što thumbnail obećava) + jedno neočekivano iznenađenje + malo ličnosti/stava. Primer: 51-min video, intro 16 s. Posle toga sme da "diše".
- "Every / comprehensive" formati rade (sve o X, cela priča, kompletan dosije) — osećaj da dobijaš celu stvar. Za nas: "The full story of...", "Everything we know about...".
- Serija/emisija sa prepoznatljivim formatom gradi povratne gledaoce (PROOF MODE = serija istraga, isti izgled, isti "verdict" kraj).
- Thumbnail: prazan prostor oko glavnog objekta, mali ljudski detalj daje razmeru; AI-poboljšan thumbnail je prihvaćen ako prikazuje ono što JESTE u videu.
- Jedan slabiji video ne "kažnjava" kanal (analogija sa napadačem koji jednu utakmicu ne da gol).
- Ljudska prednost u AI eri: pristup (pravi dokumenti, pravi snimci, izvori) — zato prave slike/snimke umesto AI kartica.

**Johnny Harris ("How I Make My Maps", GsojLuJpe_0)**
- Čista mapa: ukloniti sve labele/granice koje ne služe priči, pa dodati svoje.
- Kamera na mapi nikad ne skače: kreni široko -> uleti na državu -> dok stoji, lagano nagni (pitch) -> uleti na grad; rotacija (bearing) blago zakasni za kretanjem ("orbit").
- Država se "upiše" (wipe 0->100% s leva na desno) dok kamera ulazi. TODO za MapShot: wipe-fill države + blagi nagib.

**MagnatesMedia (analiza "How to Edit like MagnatesMedia", xhKdizj81BU)**
- Isečena osoba (PNG) ispred zamućenog članka/fotografije + 3D kamera sa dubinskom oštrinom; traka sa citatom (tamno-tirkizna, serif) uleti ispred.
- Polaroid fotografija sa natpisom povezana narandžastom/crvenom linijom sa sledećim objektom ("evidence board").
- Overleji (zrno filma, varnice, sneg) samo kao 2D sloj, ne pomeraju se sa kamerom. Naslov poglavlja: ogroman žuti/beli bold preko tamnog lica.

**Nove animacije (Doc.tsx + planlib), test: episodes/zz_fx_test2**
- `DEPTH(at, 'bg.jpg', 'osoba_cut.png', lines, side)` — 2.5D: pozadina blago mutna, osoba ispred raste brže (paralaksa samo kroz zoom-in, bez levo-desno). Isečak: rembg (komanda u docstringu).
- `ART(at, 's_xxx', quote, quoteAt, site)` — članak nagnut u 3D, na reč uleti traka sa citatom, članak se zamuti (rack focus). Citat MORA biti tačna rečenica iz članka.
- `BOARD(at, [BI(img, label, cue)...], [LINK(a, b, cue, label)...])` — detektivska tabla: polaroidi se zakače na reč, crveni konac se iscrta na reč, natpis na sredini konca.
- `YEAR(at, 2024, fromYear=2019, sub=..., subAt=cue, bg=...)` — ogromna godina, narandžasti gradijent + sjaj, broji do godine.
- `place=PLACE('Santa Clara, California', 'June 2, 2025', cue)` na BILO kom kadru — mesto (pin ikona) se otkuca gore levo, datum ispod.
- SFX: board=hit, article quote=swipe, year sub=pop.

## 14. Thumbnail + pakovanje + algoritam (2026-12-06; Jake Trinder Ar2DXQorEm4, Kallaway 8cQidXgtGmU, vidIQ studija)
- **Naslov + thumbnail = JEDNO obećanje.** Thumbnail se "pročita" prvi, za delić sekunde: odmah mora da se vidi problem/ishod i za koga je video. Naslov samo precizira obećanje. (e03 greška: naslov "End of Bitcoin" i thumbnail "AI CRACKED IT?" su dve različite priče.)
- **Dokazani formati naslova**, ali prvo razumeti ZAŠTO rade za tu publiku: "...so fast it feels like cheating", "If you don't understand X, you don't understand Y", "The new rules of X", "The new era of X has just begun", "X is about to change forever (and nobody realizes)". Šift-formati daju hitnost — idealni za AI/tech priče.
- **Istraživanje pre snimanja:** u našoj niši (tech/AI/novac/skandali) naći "outlier" videe (5–20x prosek kanala), zapisati naslov, thumbnail, strukturu; gledati i one koji su propali sa istim formatom.
- **Thumbnail test pre objave:** staviti naš thumbnail u lažni YouTube feed pored 10–20 stvarnih konkurenata iz niše i proveriti da li iskače na veličini telefona.
- **vidIQ (500 outlier thumbnaila, jul 2026):** 69% ima lice (80% najvećih), 72% tekst, 56% jak kontrast; tekst 3–5 reči max; lice i tekst dalje od ivica (mobilni feed seče).
- **Crveni blok iza belog teksta** (Diary of a CEO stil) radi; vizuelno očigledna transformacija/kontrast (pre/posle, mi vs. oni) radi.
- **Prvih ~30 s = obećanje, dokaz, plan:** potvrdi tačno ono za šta su kliknuli, zašto da veruju (izvori/dokumenti), i kuda video ide (šta će sve saznati).
- **Cilj je zadovoljstvo gledaoca**, ne CTR/retention sami: ispuni pa nadmaši obećanje iz naslova.
- **Algoritam (Kallaway):** video se prvo pokaže maloj grupi (~200) uglavnom NEpratilaca; ako reaguju dobro, širi se 10x po 10x. Zato kanal mora biti USKO u jednoj temi za istu publiku — jedan viralan video van teme zbuni algoritam za sledeće.
- **Komentari:** jasan stav (ne sredina), kontra-mišljenje, pojačan izraz, teme sa "kultnim" brendovima/ljudima (Nvidia, Bitcoin, OpenAI, Musk), emocija. Završno pitanje publici da bira stranu.
- **YouTube A/B test** (Test & compare) bira pobednika po udelu vremena gledanja (watch time share), ~2 nedelje; ako nema jasnog pobednika ostaje prvi.

## 15. Storytelling + sitne tranzicije (2026-12-06)
**ODLUKA KORISNIKA:** ostajemo u stilu e02 Nvidia v2 (to "izgleda fantastično"). Od novih animacija (§13) koristi se SAMO `BOARD` (detektivska tabla). DEPTH, ART i YEAR se ne koriste. Unapređujemo samo priču, prelaze i tempo.

**But / therefore (Matt Stone & Trey Parker, South Park):** između svaka dva takta scenarija mora moći da stoji "ALI" ili "ZATO", nikad "i onda". "I onda" = dosadno nabrajanje; "ali/zato" = uzrok i komplikacija = priča.

**Narrative index (Randy Olson, ABT – And/But/Therefore):** broj "but" / broj "and" × 100.
- Ispod 10: zabrinjavajuće (nabrajanje). 10-20: kao većina političkih govora. Preko 20: dobro (New Yorker). Preko 30: vrlo intenzivno.
- Udeo reči "and": optimum ~2.5% svih reči; 3-6% = mlitavo, izveštajno.
- Naši scenariji: **e02 Nvidia NI=11** (and 2.5%), **e03 Bitcoin NI=26** (and 2.0%). Cilj za e04+: **NI ≥ 20**. Izmeri pre snimanja glasa (Python: brojanje reči u script.txt).
- Novinarstvo (obrnuta piramida) nije priča; mi pričamo priču: stanje (AND) -> problem (BUT) -> posledica (THEREFORE).

**Struktura dokumentarca (Imagine Forest, GWp0-iPN7iE):**
- Jedno centralno PITANJE, ne tema ("Did she hand Nvidia's secrets to China?" a ne "Nvidia and China"). Naslov = to pitanje.
- Otvori informacioni jaz u prvih 30 s i ne zatvaraj ga do kraja.
- Svako poglavlje je mala epizoda i završava se MOSTOM ka sledećem ("But that wasn't the strangest part.").
- Kraj: puni krug (vrati se na početno pitanje i odgovori / ostavi presudu publici) ili pogled u budućnost.
- Provera: svaki pasus odgovara na centralno pitanje? Ako ne, seci.

**Sitne tranzicije koje se uklapaju u postojeći stil (Vane Motion, Hishaam Ahmed):**
- **Match cut:** prelaz preko vizuelno sličnog elementa na ISTOM mestu i veličini (novčić -> novčić, krug logoa -> krug portreta, zgrada -> zgrada). Planirati u plan.py tako da se oblik poklopi; sam rez je običan.
- **Svetlosni prelaz preko fotografije:** svetlo prođe preko crno-bele slike i otkriva boju ili jedan deo (osobu). Mirno, bez pulsiranja.
- **Crvena linija sa teksturom** koja se iscrta kao podvlačenje ili veza (to već imamo; ostaje).
- Prelaz kroz ram fotografije i 3D prolazi NE (korisnik ne voli 3D).

## 16. Kvalitet crvenih slova (2026-12-06)
Crvena slova na tamnoj pozadini u H.264 (4:2:0) dobijaju "stepenaste" ivice jer je boja u pola rezolucije; YouTube to još pogorša. Za sledeće videe:
- render u 1440p: `--scale=1.3333` + `--crf=15` (YouTube za 1440p+ daje VP9/AV1 i veći bitrate -> oštriji tekst i na 1080p).
- ključne crvene reči: svetlija crvena (~#FF3B47) ili beli tekst na crvenoj kutiji (kao thumbnail) umesto čisto crvenog teksta.
- pre isporuke: uveličati jedan kadar sa crvenim tekstom i proveriti ivice.

## 17. Podešavanja kanala (2026-12-06; Dave Nick reel "5 settings", Instagram DfpFiIQBq83)
- **Subscribe link:** `https://www.youtube.com/@TECHLEAKK?sub_confirmation=1` – klik otvara prozor "Subscribe?". Koristi ga u opisu svakog videa, pinovanom komentaru i Instagram biografiji.
- **Made for kids = NE** – podesi u Settings → Channel → Advanced settings i u Upload defaults. Ako je "da", gube se personalizovani oglasi i notifikacije.
- **Automatic dubbing** – uključi u Settings → Channel → Advanced settings (ako opcija postoji). Gledaoci na drugim jezicima tako dobijaju AI sinhronizaciju.
- **Upload defaults** – podesi kategoriju Science & Technology, jezik engleski i TECHLEAK blok + subscribe link u opisu, da se ne kuca svaki put.
- **Ad categories → Sensitive** (alkohol, kocka) – važi tek posle monetizacije. On tvrdi da se tako dobija veći RPM; to nije provereno, pa odluči tada.
- **Vreme objave** – Analytics → Audience → "When your viewers are on YouTube". Objavi 1–2 h pre najtamnijeg (najaktivnijeg) dela grafikona. Sa malo pratilaca grafikon je prazan; tada ostaje 18h po srpskom vremenu (podne u New Yorku).

## 18. Režiserska pravila iz drugog projekta (Point Roberts short, ocena 4 → 8,7; 2026-12-12)
Preneto samo ono što važi i za naše duge dokumentarce. Ako se nešto kosi sa §1 (pravila korisnika), §1 ima prednost.

**Pet pitanja za SVAKI element na ekranu** (svaka ispravka korisnika u tom projektu bila je jedno od njih):
1. **Ko** to govori ili radi? (citat ima ime i izvor; oblačić izlazi iz pravog govornika)
2. **Gde** je to stvarno? (slika/oznaka stoji na pravom mestu: firma na svom logu, grad na svojoj tački mape)
3. **Kada** ulazi? Tačno na svoju izgovorenu reč, ne ranije.
4. **Koliko** traje? Odlazi sa svojom rečenicom; natpis i ono na šta pokazuje ulaze i izlaze ZAJEDNO, istom animacijom.
5. **Šta reaguje** na reč? Stvar koju narator pomene mora da se pomeri, osvetli ili označi.

**Test stvarnog sveta (uzrok → posledica):** prvo uzrok pa posledica (linija se iscrta pa se tek onda boji; podaci stignu pa tek onda raste grafikon). Da li bi se to ovako desilo u stvarnosti?

**Bez odsečenih ivica:** predmeti su celi (bez isečenih krajeva fotografije); linije počinju van kadra ili na izvoru, a završavaju se ispod predmeta ili na cilju, nikad u prazno; ništa ne prelazi preko natpisa, titlova ni granica oblika.

**Rekvizit/slika (ček-lista pre rendera):** centriran u svom prostoru, ~20–35% njegove veličine; ulazi 0–1 s posle odlaska prethodnog elementa; izlazi zajedno sa svojim natpisom; najviše 1–2 slična predmeta odjednom, jedan pored drugog, nikad gomila.

**Brojevi:** odbrojavanje kroz 1–3 međuvrednosti i staje TAČNO na izgovorenu reč; broj nikad ne ostaje zamrznut između dve vrednosti; dok broj stoji, nešto drugo se pomera. Na ekranu tačna vrednost iz izvora i kad narator zaokružuje ("just over 200" → 235). Završni broj u jedinici koju gledalac oseti (po osobi, po danu, "koliko plata").

**Glas nikad ne čeka animaciju.** Animacija se uklapa u glas; pauze u glasu samo kad to traži priča (≤ 3 s).

**Pokret:** ništa se ne kreće istom brzinom u istom smeru u isto vreme; sve ubrzava i usporava (ease). Promena tokom neprekidnog pokreta kamere se primeti, preko reza se izgubi. Isti efekat posle 2 ponavljanja slabi: ne treći put.

**Stil slike nosi značenje:** arhivski/sepija grade = prošlost, plavi "blueprint" raster = poređenje veličina ili brojeva, ravan čist dijagram = kako nešto radi. Bira se po poglavlju, ne nasumično.

**Šale (1–3 po videu, samo ako odgovaraju temi):** prvo postavka pa isplata; pada tačno na reč; ima svoj trenutak (muzika utihne, narator ćuti ~1 s); vraća nešto iz SAME priče (callback), nije opšta reakcija; više prikazana nego izgovorena (ozbiljan natpis sa smešnim detaljem, lažni trag: pogrešan odgovor se precrta pa udari pravi); ista šala nikad dvaput; seče se malo pre nego što gledalac očekuje. Tuđi mem-klipovi = rizik Content ID-a → ne u monetizovanom videu (vidi §7).

**Završnica:** vrati početni kadar sa jednom promenom (odgovor na pitanje iz hooka) ILI jedna slika koja objašnjava celu priču. Najjači trenutak ide na kraj jer se kraj najbolje pamti.

**Radni redosled (manje krugova ispravki):** kratak opis → numerisan storyboard gde za svaki kadar piše "šta gledalac razume za 3 s" → odobrenje → kod. Za element koji nikad nismo pravili: prvo 3 statične varijante (sigurna / smela / neočekivana), korisnik bira, pa tek onda animacija.

**Tehnika:** fontovi lokalno (@fontsource), da render ne pada bez interneta; za svaki preuzet materijal u kredite ide izvor, licenca i godina; neslobodna licenca = ne koristi.

## 19. Da ne izgleda kao AI (2026-12-12; skill motionmaxxing, Apache-2.0, + linkovi korisnika)
Instalirani skillovi u `.claude/skills/`: **motionmaxxing** (pravila "AI slop vs profesionalac" + alat `look.py`), **remotion-best-practices** (zvanični Remotion), **video-design** i **ffmpeg** (digitalsamba, MIT), **watch** (bradautomates: video → kadrovi + transkript, za učenje iz tuđih videa; na serveru YouTube blokira, radi na PC-u), **director-check** (naš).
§1 (pravila korisnika) i dalje ima prednost: ono što je korisnik odobrio ostaje, čak i ako ga motionmaxxing zove "AI znak".

**Nikad (ako korisnik nije izričito tražio):** natpis brenda u ćošku i HUD, traka napretka, oznaka "01 · POGLAVLJE" na svakom kadru, "kicker" iznad naslova, slajd "veliki broj na sredini + sitan natpis" kao podrazumevani kadar, slogani ("Not just X. It's Y.", tri reči od po jedne rečenice), izmišljeni brojevi, mala kartica na praznoj pozadini, isti predmet zakucan na istom mestu kroz 3+ kadra, utapanje između svake scene, kružni "wipe"/preliv boje kao podrazumevani prelaz, naslov koji se kuca slovo po slovo.

**Zanatska pravila:**
- Svaki takt "kupuje" jedno uverenje: napiši "gledalac sad shvata ___" ili seci takt.
- Prvo pokaži, pa reci: posle tvrdnje rez na pravi dokaz (dokument, slika, isečak), jedan konkretan slučaj.
- Kadrovi se predaju: poslednji kadar takta N je prvi kadar takta N+1 (isti predmet nastavlja, prelaz počinje u A i završava u B). Rez u pokretu, nikad na mirovanju; scena počinje već u pokretu.
- Ulazak usporava (većina puta u prvih 4–8 frejmova, pa dug rep, bez odskoka), izlazak ubrzava. Najviše jedan vidljiv "spring" po videu. Prosečan pokret ~10 frejmova.
- Skoro ništa se ne utapa: stvari dolaze kretanjem, rezom, otkrivanjem maske ili izoštravanjem.
- Dolazak se smanjuje iz prevelikog (logo 3,5×, ključna reč), ništa ne raste iz nule.
- Nema mrtvog kadra: kadar koji stoji ima bar jednu živu stvar (spor drift/Ken Burns 3–4%, svetlo, zrno). Namerni predah 0,6–1,5 s pred otkriće je u redu.
- Jedan sistem po videu: jedna vrsta zamućenja kretanja, jedan akcenat sa jednim značenjem, jedan font sistem.
- Jedan glavni element po kadru (najviše 3); svaki kadar ima podlogu + svetlo + dubinu/teksturu.
- Reči se pojavljuju u ritmu govora: cele reči 2–12 frejmova razmaka, ne slovo po slovo.
- Brojač za tvrdnju staje na okruglu vrednost, za podatke na neokruglu (tačnu).

**Merenje posle SVAKOG rendera (obavezno):**
`python3 -I .claude/skills/motionmaxxing/scripts/look.py out/<ep>_final.mp4 --out out/look_<ep>` → pogledaj `sheet.jpg`.
- G2: nema više od 3 uzastopna ravna/prazna frejma. G3: kraj stoji 0,6–1,4 s.
- Pokret: ljudski filmovi imaju srednju promenu ~6,8/255 (IQR 4,4–9,8). **e01 je imao 0,3** i nepomičan deo od 24 s: dokumentarac sme da bude mirniji, ali svaki mirni deo > 2 s dobija živ element, i broj mora da raste iz epizode u epizodu.
- Spisak "notice-it" pitanja: `.claude/skills/motionmaxxing/references/slop.md`, Part 2.

**YouTube i AI:** monetizaciju ne gubi video zato što "liči na AI", već sadržaj koji YouTube vidi kao masovno pravljen i ponavljajući (politika neautentičnog sadržaja). Štiti nas: originalno istraživanje i komentar, različiti kadrovi i struktura od videa do videa, pravi izvori, i oznaka "altered or synthetic content" samo kad realistično prikazujemo nešto što se nije desilo.

## §20 Ručni zanat: alati za ne-AI izgled (dodato 12.12.2026)
Instalirano (sve besplatno, komercijalno dozvoljeno): `@remotion/transitions`, `@remotion/motion-blur`, `@remotion/noise`,
`@remotion/paths`, `@remotion/shapes`, `@remotion/lottie`+`lottie-web`, `roughjs`, `perfect-freehand` (MIT),
`@fontsource/permanent-marker` (Apache-2.0), Python `rembg` (MIT; model isnet-general-use se skida jednom sa GitHub-a).
Već postoje: `@remotion/light-leaks`, `d3-geo`+`world-atlas` (prave karte).

- **`tools/cutout.py ulaz.jpg izlaz.png`**: isecanje osobe/objekta sa PRAVE fotografije, sa belom papirnom ivicom (kolaž, dokumentarni stil). ~9 s po slici na CPU.
- **`src/craft.tsx`** (koristi u Doc/Main):
  - `Grain`: zrno koje živi svaki kadar, plus vinjeta (poslednji sloj, uvek);
  - `useHandheld`: kamera "iz ruke" preko noise, ne sinusa;
  - `Paper`: topla papirna pozadina;
  - `MarkerStroke` sa `roughEllipse`/`roughLine`/`roughArrow`/`arrowHead`: krug, podvlaka i strelica flomasterom, nejednake debljine kao rukom; menja savršene geometrijske SVG linije;
  - `Cutout`: isečena slika sleće iz prevelikog, senka se skuplja kad "legne";
  - `Taped`: polaroid zalepljen trakom, sa natpisom flomasterom;
  - `MarkerText`: reči flomasterom u ritmu govora;
  - eksportovane krive `land`/`leave` (ulaz usporava, izlaz ubrzava).
- **`CameraMotionBlur`** (iz `@remotion/motion-blur`) se uključuje SAMO dok kamera brzo putuje (rez u pokretu). Na celom videu bi render bio ~8× sporiji.
- Demo: kompozicija `CraftDemo` (`src/CraftDemo.tsx`). look.py: pokret **1.8/255** (e01: 0.3), nema zamrznutog dela, G2 PASS.
- Pravilo: geometrijski savršene linije, kartice i ravne pozadine bez teksture = AI izgled. Svaki kadar dobija bar jedno od: zrno, drift kamere, ručni potez, papir/senku.
- Fontovi samo lokalno (`@fontsource`). `@remotion/google-fonts` puca na cloud serveru, pa je `Sample.tsx` prebačen na `@fontsource/montserrat`.

## §21 NOVA TEMA KANALA: mravi i mravlji svet (od 12.12.2026)
- Kanal prelazi na dokumentarne priče o mravima. Sva pravila iznad važe, posebno §18–§20 (ručni zanat, kolaž, flomaster).
- Glavni vizuel su PRAVI snimci i makro fotografije mrava. `tools/commons.py` pretražuje i skida sa Wikimedia Commons:
  - uzima samo licence za komercijalnu upotrebu (PD, CC0, CC BY, CC BY-SA), a NC i ND odbacuje;
  - webm/ogv pretvara u mp4;
  - autora i licencu piše u `credits.json`, odakle idu u opis videa (CC BY je OBAVEZAN pripis).
- Dobri izvori:
  - Commons, pa i dodatni video materijali naučnih radova (PLOS, Nature Comms, CC BY): pravi eksperimenti;
  - iNaturalist (samo CC0 i CC BY fotografije);
  - Pexels i Pixabay (besplatna licenca, traže besplatan API ključ).
- NE uzimamo klipove iz BBC, NatGeo, Netflix ili YouTube dokumentaraca, ni "samo 3 s". Content ID hvata i kratke isečke: preti claim, prihod ide njima ili video bude blokiran. Ako je zaštićeno, ne koristimo.
- Okruženje: cloud okruženje "Ajmo-bre" ima otvoren internet (od korisnika odobreno 12.12.2026).

## §22 Šta rade najbolji videi o mravima (analiza 17 videa, 12.12.2026)
Korisnikova referenca: "Fire Ants – Most successful creature that has ever lived", Free High-Quality Documentaries, 48 min, 3M pregleda.
Ostali: BBC Earth, NatGeo, Kurzgesagt, Real Science (faceless, 2.3M), ReYOUniverse (faceless, 4.2M), PBS Eons, Deep Look, TED-Ed,
SLICE Earth, Terra Wild, The Ant Empire, Ants Terra, Bugs Buzz. Merenje je rađeno na prvih 10 minuta (`tools/analyze_ref.py`), sirovi brojevi su u `docs/ref_ants_report.json`.

**Brojevi (medijana kadra / rezova u prvom minutu / reči u minuti):**
- referenca: 5.3 s / 15 / 94 wpm (puno muzike i "disanja");
- Real Science: 4.2 s / 17 / 167;
- ReYOUniverse: 4.0 s / 22 / 115;
- BBC: 3.2–4.1 s / 13 / 71–80;
- PBS Eons: 5.7 s / 10 / 192;
- AI-faceless kanali (Terra Wild, The Ant Empire): 5.6–8.2 s, ujednačeno bez varijacije, najduži kadar svega 10 s. To je "mašinski" ritam.

**Pravila za nas:**
1. **Kadrovi:** medijana 3.5–5 s, ali RAZLIČITE dužine. Brzi niz (2 s) za akciju, dugi kadar (10–30 s) za "disanje" uz muziku. Ujednačen ritam = AI.
2. **Prvi minut:** 15–20 rezova. Udica traje 15–35 s i ima jedan od tri oblika:
   - poetska tvrdnja + broj ("the most successful creature… 150 million years, 14,000 species");
   - pitanje gledaocu sa kontrastom (kit, jaguar, ljudi, pa tek onda mrav);
   - poređenje sa ljudskom civilizacijom (grad, autoput, poljoprivreda).
3. **Od ljudskog sveta do mravljeg:** gužva ljudi, pa pločnik, pa mravi. Mrava upoređujemo sa novčićem, prstom ili rukom, da se oseti razmera.
4. **Velika tipografija preko snimka** za ključne brojeve: "10 QUADRILLION", "14,218 SPECIES" sa podvlakom, poravnato, Montserrat 900. Broj mora biti iz izvora.
5. **Mapa i globus:** zum sa planete na kontinent sa markerom ("odakle su došli"). Imamo d3-geo i world-atlas.
6. **Infografike na krem pozadini** (vremenska linija u milionima godina sa crtežom mrava): to se uklapa u naš papir i flomaster stil iz §20.
7. **Naslovi poglavlja:** tamna minimalna kartica ("THE COLONY STRUCTURE" sa crvenom podvlakom).
8. **Presek gnezda / "rendgen":** tunel i komore nacrtani preko ili ispod snimka. Kamera se "spusti ispod zemlje". To je naš potpis (vidi a00).
9. **Pripis izvora na ekranu** sitno dole levo ("Credit: …") kad je snimak tuđi pod CC BY. Isto ide i u opis.
10. **Tempo glasa:** 130–160 wpm za faceless edukativni (Real Science, ReYOUniverse). Ispod 100 wpm samo ako imamo jaku muziku i snimke koji to nose.
11. **Zvuk:** muzička podloga uvek, swoosh na prelazima, zvuk flomastera na crtanju, bas "rumble" kad idemo pod zemlju, pa loudnorm na −14 LUFS.

**a00 test (crveni mravi, 9.7 s)** = `src/AntTest.tsx`. look.py: pokret **4.9/255, u ljudskom opsegu** (e01 je imao 0.3), −14.5 LUFS, G0/G2/G3 PASS.

**YouTube preuzimanje za analizu:** `yt-dlp --js-runtimes deno:/opt/node22/bin/deno --cookies /root/.yt/cookies.txt`. Kolačići su od korisnika, sa posebnog naloga; NIKAD u repo. Skidamo samo za analizu, a tuđe kadrove ne stavljamo u naše videe.
