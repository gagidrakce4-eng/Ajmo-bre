# SHORT-FORM PLAYBOOK (reel kao referenca "Stefan" = talking head + kartice)
Izvori:
- Stefanova 2 reela, rasklopljena kadar po kadar (rea-video + tabla kadrova + transkript).
- Google Veo prompt guide (deepmind + cloud blog).
- Opus analiza 13,5M klipova, Opus vodič za talking head, CapCut vodič za hookove, captions.ai vodič za B-roll.
- reel-studio broll-grammar (MIT).
Brojevi prodavaca alata su orijentacioni, nisu nauka.
Ograničenja istraživanja:
- YouTube i Instagram blokiraju server (IpBlocked / 429), pa YT i IG tutorijale nisam mogao da gledam.
- vidIQ ima 0 kredita do 1.1.

## 1. Psihologija (zašto ljudi ostaju)
- Odluka pada za 1,5–3 s. Prvi kadar i prva rečenica moraju da obećaju isto.
- Smisao mora da se vidi i bez zvuka (titlovi + hook tekst).
- Hook: problem gledaoca + konkretno obećanje + vreme. Primer: "Ako su glavobolje sastavni deo tvog života, daj mi 90 sekundi…"
- Otvorena petlja: "A znaš šta ti neće reći?" pa "Znaš zašto?". Pitanje drži do odgovora.
- Poznata muka ide pre rešenja: gledalac sebe prepozna u sceni.
- Poređenje sa svakodnevnim predmetom za mehanizam (crevo za vodu, probušena guma).
- Dokaz brojkama, svaka sa izvorom (univerzitet, godina, %).
- Svaka promena slike resetuje pažnju. Prazan kadar duži od 2,5 s je rizik.
- Izađi dok je energija u porastu. Kraj može da se veže za početak (loop).

## 2. Scenario (Stefanova formula, 60–130 s)
| deo | s | šta | slika |
|---|---|---|---|
| Hook | 0–7 | "Ako je X deo tvog života, daj mi N sekundi da objasnim zašto i kako da rešiš" | split ekran + žuta etiketa |
| Muka | 7–25 | radnja koja se ponavlja (budiš se → lek → apoteka → lekar kaže stres) | lice + kartica sa proizvodom i listom |
| Tajna | 25–40 | "A znaš šta ti neće reći…" + % + studija + "Znaš zašto?" | kartica sa naslovom |
| Mehanizam | 40–90 | jedan uzrok + 2 poređenja | doodle kartice |
| Dokaz | 90–117 | ustanova, %, nedelje, "već posle 14 dana" | kolaž kartice sa velikim brojem |
| CTA | 117–end | "Ako je X postalo normalno, molim te nemoj…, već probaj…" | lice, krupni kadar |
Jedna ideja po videu. Hook piši od reči do reči, ostatak po tačkama.

## 3. Ritam (pravilo korisnika: promena na 2–2,5 s)
Promena može biti:
- rez,
- skok kadra (široki → srednji → krupni, zoom 1,15–1,3),
- kartica,
- nov element na kartici (naslov → crtež → broj).

Pravila:
- Kod Stefana je kadar dug ~4,5 s, ali unutar njega titl se menja na ~0,5 s i elementi ulaze jedan po jedan. Mi idemo 2–2,5 s.
- U B-roll se seče na imenicu ili broj, nazad na lice se vraća na poentu ili mišljenje.
- Lice uvek ima hook, mišljenje i CTA.
- Odnos: ~55% lice, ~45% kartice i B-roll. Isti vizuelni način ne duže od 10 s.
- Skok kadra pokriva svaki rez u govoru (jump cut).

## 4. Titlovi
- Beli, mala slova, 2–3 reči, ~0,5 s po grupi.
- Mesto: centar, visina grudi, ispod brade (y ≈ 1000–1250). Bez okvira i bez karaoke boje.
- Font Inter 600, 46–54 px. Tanka meka senka je dozvoljena samo ako je pozadina svetla.
- Na karticama nema titla preko velikog naslova: sakrij ga ili ga spusti ispod.
- Hook: žuta etiketa (#F6E05E, crna slova, Inter 700) na spoju split ekrana.
- Proveri imena i brojeve (Whisper greši: "Brufen", "magnezijum").
- UI zone: gore 220 px, dole 420 px i desno 120 px prazno.

## 5. Kartice: tri tipa (sve 1080x1920)
A) **Doodle + pravi proizvod.** Pastel lavanda ili roze.
   - Čiča-gliša: čista linija, okrugla glava, oči tačkice, ravna debljina linije. NIKAKO drhtava linija (korisnik odbio).
   - Gliša stoji ili sedi na PRAVOJ isečenoj fotki proizvoda.
   - Ispod lista "1.) … 2.) … 3.)" sa markerom preko ključne reči.
B) **Doodle + veliki naslov.**
   - Naslov ogroman, magenta #C25F98 ili ljubičasta, Inter Tight 900 (NEUROLOG, MAGNEZIJUM, PAD MAGNEZIJUMA).
   - Iznad naslova crtež (lekar i devojčica, drvo krvnih sudova sa kantom), oblačić misli sa 2–3 reči.
   - Zelena washi traka u ćošku, sitan tekst ispod naslova.
C) **Kolaž kao iz časopisa** (najmanje liči na AI):
   - Pozadina pun ton (crvena, krem, žuta) + papirna tekstura.
   - Ogroman broj ili reč (3, 80%, 14 DANA, BERLINU).
   - Isečene prave fotke (osoba, zgrada, ruka, proizvod), sa belom papirnom ivicom 6–10 px i senkom.
   - Oblaci, pečat, zvezdasti stiker sa 2–3 reči, raster tačkice, sitna slova uz ivicu.
Demo kolaža: `tools/collage_card.py isecak.png folder_sa_ttf | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - ...`. Isečak mora da dodiruje ivicu kadra tamo gde je odsečen.
Animacija:
- Pozadina odmah.
- Velika reč ulazi za 8–12 frejmova (skala 0,92 → 1, ease-out).
- Isečci padaju jedan po jedan na ~6 frejmova razmaka, sa blagom rotacijom ±3°.
- Stikeri "pop" na kraju.
- Kamera lagano zumira 2–4% kroz celu karticu.

## 6. Isecanje slika (pravi isečci)
- `rembg i -m birefnet-general ulaz.jpg izlaz.png` (MIT). PAŽNJA: rembg bez -m uzima BRIA RMBG 2.0 = nekomercijalna licenca, NE koristiti za reelove. Za kosu i ljude bolji je BiRefNet (gh/BiRefNet).
- Izvor: korisnikova fotka telefonom, ili CC0/PD fotka (Wikimedia, Openverse) sa sačuvanom atribucijom.
  - Ne koristiti tuđe kadrove iz reelova.
  - Ne koristiti stock sa vodenim žigom.
- Posle isecanja:
  - zatvori rupe (morfologija 3 px),
  - bela papirna ivica (dilate 8 px, belo),
  - senka (offset 6/10, blur 14, 25%).
- Ljudi iz videa (tekst iza osobe): RobustVideoMatting (gh, GPL; samo kao alat, kod ne kopiramo u repo).

## 7. Google Flow / Veo / Nano Banana promptovi
Formula: [kadar/kamera] + [subjekat sa detaljima] + [radnja] + [mesto, svetlo, vreme] + [stil].
- Realno: "shot on iPhone, handheld, natural window light, real apartment, slight film grain, imperfect framing".
- Opiši šta HOĆEŠ, ne šta nećeš: "a clean empty pale pink wall" umesto "no objects".
  - Izuzetak: "no text, no letters, no logos" i dalje dodaj na kraju.
- Lik: konkretno ("žena oko 25 godina, talasasta smeđa kosa, pegice") i isti opis u svakom klipu, ili Ingredients sa istom slikom.
- Svetlo: izvor i smer ("warm lamp from the left").
- Više kadrova u jednom klipu: "[00:00-00:02] close-up … [00:02-00:04] wide …".
- Frames to Video: napravi početnu i krajnju sliku u Nano Banani, pa opiši pokret između njih.
- Doodle u Flow-u: "flat 2D animation, simple clean black line stick figure with round head and dot eyes, uniform thin line, pale lavender background, figure in the lower left, empty space on the right".
- Klip 8 s → uzimam 1–2 komada od 2–2,5 s. Ako ruke ili lice ispadnu čudno, generiši ponovo.

## 8. Zvuk
- Glas pre svega: highpass 80 Hz. Šum se uklanja samo ako je pod > −50 dBFS. Master −14 LUFS, vrh −1 dB.
- Muzika tiha (−20 do −24 dB ispod glasa), spuštena ispod ključne rečenice.
- SFX samo na ulazu kartica i stikera (tihi "pop" ili papir). Ako se primećuje, preglasno je.

## 9. Provera pre slanja
- [ ] Prvih 5 s ima smisla bez zvuka.
- [ ] Nijedna slika ne stoji duže od 2,5 s bez promene.
- [ ] Kartica izlazi na svoju reč (±2 frejma).
- [ ] Titl ne pokriva lice ni naslov.
- [ ] Brojevi imaju izvor iz govora.
- [ ] Bez drhtavih linija, lebdećih predmeta i AI teksta u klipovima.
- [ ] −14 LUFS.

## 10. Alati (instalirano)
Skillovi u `.claude/skills/` (MIT):
- reel-studio (B-roll gramatika, split, titlovi),
- video-pipeline (rez po rečima),
- add-captions, create-short,
- sj-reel (ovaj stil),
- plugin IT Reelsmaker (ceo pipeline sa licem).

Repoi u ~/gh (na PC-ju ponovo kloniraj, lista u `tools/gh_repos.txt`).

## 11. Drugi reel (kreatin, 168 s, 37 kadrova, prosek 4,55 s)
- Format serije "MIT #1–#4". Svaki mit dobija istu karticu:
  - koralna pozadina, ogroman crni "MIT #N",
  - pravi proizvod (kesica),
  - doodle sa izrazom lica (tužan, sa kapljicom),
  - sitno pitanje ispod.
  Ponavljanje istog šablona = gledalac zna gde je u videu.
- Hook (split): gore lice, dole bedževi "MIT #1–#4" oko proizvoda + žuta etiketa "koja svaka žena veruje".
- "Analiza krvi" kartica:
  - epruveta sa nalepnicom "Creatinine – Test",
  - 3 checkboxa (Snižen / Očekivan 1,2 mg/dL / Visok), štikla na Očekivan, crveni marker preko vrednosti.
  - Pravimo je od prave fotke epruvete + kod za checkbox i marker.
- Merdevine-grafikon (vrednosti mg/dL na lestvici, doodle se penje sa proizvodom).
- Prozor browsera "ISTRAŽIVANJE iz 2023." sa isečenom osobom i proizvodom = dokaz.
- Doodle ruka drži PRAVI proizvod (crtež + fotka zajedno).
- Kraj: "SVAKI DAN 5g KREATINA" na breskvi sa zrakastim suncem = jasna doza kao CTA.
- Lice: srednji ↔ krupni ↔ široki (noge na stolici), titl uvek isti.

## 12. Napredna pravila montaže (reel-studio podcast-edit + UGC analiza, MIT)
- Snimak se ne smanjuje pre montaže: čuvaj ~1,5x veličine kadra zbog zoom-a (4K → 1620x2880).
- Transkript: whisper small, vad_filter, condition_on_previous_text=False. Ponovljena rečenica = ponovljen take, uzmi poslednji. Komentare tipa "ajmo opet" iseci.
- Rez: ulaz = prva reč −0,12 s, izlaz = poslednja reč +0,18 s. Uvek seci u tišini; Whisper greši ±100 ms.
  Audio fade od 2 frejma samo na pravim rezovima.
- Reč pripada segmentu po sredini reči. Reč koja se čuje nikad ne sme da nestane iz titla.
- Veličina kadra:
  - oči na ~20% od vrha u krupnom (punch-in 2,0–2,2x),
  - široki ~1,55x,
  - kadar sa naslovom drži oči na ~30%.
- Ista veličina kadra se NIKAD ne ponavlja preko reza.
  - Niz: široki → krupni → split.
  - Kod dva split-a zaredom pomeri zoom malo (1,66 → 1,73 → 1,80).
- Ken Burns +8–15% kroz segment. Duži krupni kadar (>8 s) dobija veći luk.
- Titl po rasporedu kadra:
  - krupni → centar (pada na grudi),
  - široki → niže,
  - split → na spoju, ili u visini grudi u donjem delu.
- Sledeća reč u grupi od 2 stoji na 50% bele i posvetli kad se izgovori. Grupa se menja na 0,3–0,7 s.
- Rasporedi:
  - A) split 50/50, titl na spoju (hook),
  - B) 16:9 traka + zamagljena pozadina + lice u zaobljenom PIP-u 620x408, radijus 24,
  - C) snimak ekrana preko celog kadra + PIP,
  - D) lice preko celog kadra za CTA (bliži kadar).
- Raspored se menja na 1,5–3 s, uvek tvrdim rezom. Lice ispod teče neprekidno (osećaj uživo).
- J-cut / freeze: grafika ostane 0,3–0,5 s dok sledeća rečenica već počinje.
- Ubrzanje 1,05–1,1 po segmentu. Mikro-rezovi 0,1–0,4 s mrtvog vazduha unutar take-a, merenjem RMS-a.
- Pre rendera: po jedan probni kadar za svaki tip (ulaz naslova, svaka grafika, svaki kadar, kraj). Tu se nađe 90% grešaka.
- Hook dokaz: kolaž pravih postova ili brojeva (lajkovi, pregledi = dokaz) u gornjoj polovini.

## 13. Alati u repou za ovaj stil
- `assets/fonts/` sadrži Inter 500/700 i Inter Tight 900 kao TTF (latinica + latin-ext; OFL). Woff podskupovi u ffmpeg-u daju kvadratiće.
- `tools/split_hook.sh lice.mp4 grafika.mp4 "etiketa" 2.5 out.mp4`: hook raspored A sa žutom etiketom na spoju.
- `tools/collage_card.py isecak.png assets/fonts`: kolaž kartica tipa C.
- `tools/pastel_cards_demo.py assets/fonts`: pastelna kartica tipa B. Doodle iz nje NE koristiti (drhtav).
- `tools/lab_card.py assets/fonts [epruveta.png]`: kartica analize krvi (epruveta + lekar + radio lista + koralni čip). Prava fotka epruvete je bolja od nacrtane.
- `tools/doodle_card.py assets/fonts out.png`: čist doodle u njegovom stilu (lekar + devojčica + oblačić), rezerva ako Flow ne da dobar crtež.

## 14. Naslovi i grafike (reel-studio titles-and-graphics, MIT)
- Sigurna zona za tekst: x 60–960, y 250–1600. Ništa ne sme da se seče: naslov, titl, kartice, lice.
- Topliji, živ snimak: `saturate 1.18, contrast 1.07, brightness 1.03` + vrlo blaga topla preliv. Vinjeta 0.16. Zrno ~0.055.
- NIKAD animirano zrno preko ravne pastelne pozadine: izgleda kao da se kartica trese. Zrno mora biti statično.
- Ulaz naslova:
  - reč počinje zamagljena 26 px, opacity 0 i skala 1.07,
  - izoštri se za 0,6 s (ease-out),
  - reči ulaze stepenasto na ~0,3–0,6 s,
  - izlaz: blur + fade za 0,5 s.
- Animacija PREMA ZNAČENJU: "raširi" → razmak slova raste, "pad" → reč pada, "kradu" → slova odlete.
- Naslov iznad lica: meka crna senka od vrha (0,72 → 0 do 48% visine) umesto senke na slovima.
- Lebdeća kartica preko lica (kad lice treba da ostane):
  - zaobljena 26 px, velika meka senka, spring ulaz,
  - lice se vidi ispod.
- Kamera unutar grafike objašnjava: zoom na red ili stavku kad se izgovori, pa nazad na celinu za poentu.
- Kvačice, čipovi i bedževi "pop" na svoju reč.
- Prave institucije = pravi logo, a ne tekst u ovalu. Ne izmišljaj podatke koje govornik nije rekao.
- Ideje za kasnije:
  - polaroid kartice ±5–10°,
  - rečnička definicija sa markerom,
  - grafikon koji se crta,
  - dva telefona jedan pored drugog (pre/posle).

## 15. Titlovi u praksi (izmereno uz njegov kadar)
- `python3 tools/sj_captions.py snimak.mp4 titl.ass` pa `ffmpeg -vf "subtitles=titl.ass:fontsdir=assets/fonts"`.
- Mere: Inter 66 px, beo, mala slova, centar, y=1100, 2 reda podeljena po dužini, najviše 3 reči i ~22 znaka.
- Kratke reči (sa, u, i, da, na, je, se…) uvek idu uz sledeću reč ("budiš se / sa glavoboljom").
- Na karticama i B-rollu titl se SKRIVA. Kod njega ga na karticama nema: preko kartice je smetao (proveren primer).
- Whisper small greši u imenima i ređim rečima ("glavu obojom" = glavoboljom, "profen" = Brufen, "magnesium" = magnezijum). Pre rendera prođi .ass ručno.

## 16. Zvuk kod njega (izmereno, reel o migreni)
- 17 efekata na 126 s (~1 na 7 s), 14 različitih. Uvek tiho, nikad na svaki rez.
- "ding" (mek, visok): hook etiketa, glavni naslov kartice (NEUROLOG), prvi titl.
- "pop": element kartice, stiker, broj (#1, BERLINU, 14 dana), ponekad rez na karticu.
- Glas je čist (nema eha). Muzika jedva da postoji.
- Naši CC0 efekti: wyzowl/sfx-kit i Kenney interface sounds (vidi CLAUDE.md). Stavljaju se na POČETAK zvuka, 12–18 dB ispod glasa.

## 17. Kako da se snimaš (da izgleda kao njegov studio)
- Kamera:
  - telefon ili kamera vertikalno, 4K ako može (zbog zoom-a u montaži), 30 fps,
  - visina očiju, 1,5–2 m od tebe,
  - kadar od kolena do iznad glave (iz toga sečem srednji i krupni).
- Svetlo:
  - veliko meko svetlo SPREDA, iza kamere (prozor ispred tebe ili softbox/ring),
  - toplo 3000–4000 K,
  - pozadina tamnija od lica.
- Pozadina:
  - tamna (zavesa ili zid), 1–2 biljke, jedan predmet u boji (njegov crveni retro TV),
  - pozadina 2+ m iza tebe da bude malo mutna.
- Ti:
  - sediš opušteno na fotelji, noga preko noge je ok,
  - jednobojna svetla majica ili polo bez logotipa,
  - mikrofon na stalku u kadru (podkast izgled) ili bubica.
- Zvuk: soba sa tepihom i zavesama, mikrofon 10–15 cm od usta. Snimi 20 s tišine sobe.
- Govor:
  - hook izgovori 3 puta na različite načine (biramo najbolji),
  - posle greške samo ponovi rečenicu, ne prekidaj snimanje,
  - energija malo iznad normalnog razgovora, ruke slobodne (gestovi skrivaju rezove).
- Pošalji ORIGINALNI fajl (ne iz WhatsApp-a, on kvari kvalitet): Google Drive ili kabl.

## 18. TEKST KOJI SE POJAVLJUJE: izmereno frejm po frejm (30 fps)
Opšte pravilo:
- Doodle kartice i titlovi: tekst je tu ODMAH, od prvog frejma kartice, bez animacije. Titlovi se menjaju tvrdo.
- Pokreće se samo crtež (Flow).
- Kolaž kartice: tekst ulazi slovo po slovo. Sve je gotovo za 28–30 frejmova (~1 s), posle toga samo spori zoom.

| efekat | gde kod njega | recept | `tools/kinetic.py` |
|---|---|---|---|
| kucanje + upadanje | "univerzitet u", "dana", "DR. Stickman", redovi liste | 4 fr prazno, pa 1 slovo/frejm (sitan tekst; mala slova, razmak +10 px). Svako slovo upada odozgo 3 fr | `type_drop(per=1, drop=3, tracking=10)` |
| izranjanje iz zamućenja | "BERLINU" | počinje na fr 11 (dok se mali tekst još kuca). Slovo po slovo sleva udesno, razmak 1,5 fr, svako 8 fr: zamućenje 14 → 0, providnost 25% → 100% | `fade_blur(stagger=1.5, dur=8)` |
| izlazak odozdo | "80%" | znak izlazi iza donje ivice sa zamućenjem od brzine. Početak: 8 → fr 0, 0 → fr +3, % → fr +11; svaki traje 10 fr | `rise(starts=[0,3,11], dur=10)` |
| raširi se | "14" | iz uske trake (15% širine) do pune za 5 fr | `stretch_x(dur=5)` |
| iskakanje | isečci ljudi, fotelja, zgrada, stiker | 0,2 → 1,04 → 1 za 10–12 fr; stiker poslednji | `pop(dur=10..12)` |
| traženje fokusa | 14 dana | ceo kadar se zamuti pa izoštri, vrh u sredini, 8 fr | `rack(dur=8)` |
| spori zoom | sve kolaž kartice | +4–6% kroz celu karticu | `push(amount=0.04..0.06)` |
Redosled na kartici:
1. podloga,
2. mali tekst (kucanje),
3. veliki tekst,
4. isečak,
5. stiker.
Sve elemente pokreni na izgovorenu reč.

Fontovi (u `assets/fonts/`, svi OFL):
- `anton.ttf`: kondenzovani visoki naslovi i brojevi (BERLINU, 80%, 14). Ovo je njegov izgled.
- `bebas-neue.ttf`: rezerva.
- `inter-tight-900.ttf`: široki naslovi doodle kartica (NEUROLOG, MAGNEZIJUM).
- `inter-500/700.ttf`: mali tekst i titlovi.

Demo sva tri efekta: `python3 tools/kinetic_demo.py . isecak.png | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - out.mp4`.
Preko Flow klipa: učitaj frejm klipa kao RGBA podlogu umesto pune boje, pa pozovi iste funkcije.

## 19. Isecanje i biranje slika (`tools/cutout.py`)

- **Model:** osoba → `birefnet-portrait`, predmet → `birefnet-general`. **Nikad BRIA/RMBG** (nekomercijalna licenca). Za osobu u VIDEU: skill `object-separation` (SAM 2).
- **Čišćenje maske:** izbaci ostrva < 3 % najvećeg dela, popuni rupe, skupi 1 px, meka ivica 0.8 px.
- **Dekontaminacija** (pymatting `estimate_foreground_ml`): skida obojeni oreol stare pozadine sa kose i ivica. Bez nje isečak "svetli".
- **Stefanov kolaž:** isečak crno-beli (`--bw`, autokontrast) + krem papirna ivica 6–10 px (`--edge 8`) + mekana senka. Boja samo na jednom akcentu.
- **Odsečena ivica:** ako je subjekat u izvoru presečen (ruka, telo), ta strana se lepi UZ ivicu kadra. Presečen dole = poprsje, normalno. Presečen sa 3–4 strane = ne koristi.
- **Biranje** (`cutout.py rank a.jpg b.jpg …`): rezolucija ≥ 2× veličine na ekranu, oštrina, jedan deo, čista ivica, nije presečen (−8 po strani osim dole). Ručno još: čista pozadina u izvoru, pogled ka tekstu, pravi foto (ne stock poza, ne AI glatkoća), svetlo sa iste strane kao u kadru.
- Jedna slika po procesu (onnxruntime puni RAM → OOM); `rank` to već radi.

```
python3 tools/cutout.py cut ulaz.jpg izlaz.png --kind person --bw --edge 8
python3 tools/cutout.py rank 1.jpg 2.jpg 3.jpg --kind person
```

## 20. Pouke iz repoa sa YouTube tutorijala (dec 2026)

Video snimke sa YouTube-a server ne može da pusti (IP blok); pročitani su repoi koje ti videi prikazuju.

**Pokret (facecammaxxing, izmereno na 30 fps; kopija `ref/facecam_motion_rules.md`):**
- Ulaz usporava (većina puta u prvih 4–8 frejmova, `expo.out`), izlaz ubrzava (`power2.in`, ~8 fr). Medijana pokreta ~10 fr.
- Kartice/čipovi ulaze iz **prevelikog** (scale ~1.45, −6°) za ~6 fr, nikad iz nule. Jedan vidljiv "spring" po videu.
- Skoro ništa se ne fejduje: ulazi pomeranjem, otkrivanjem ili izoštravanjem; fejd max 2–4 fr skriven u pokretu.
- Nema mrtvog kadra: uvek jedna živa stvar (spor push, drift).
- Punch-in na ključnu reč: 1 → 1.06–1.08 za 5 fr, nazad ~24 fr. Jak punch 1 → 1.3 najviše jednom po rečenici.
- Brojač: korak po frejmu 8–18 fr, staje TAČNO na vrednost. Glavni broj ≥ 4 % visine (≥ 77 px).
- Zone: gore 0–250, dole 1536+, desno x>940 (y 864–1536) prazno; kartice ispod brade ili pored glave.
- Efekat pada ~2 fr PRE svoje reči. Svaki efekat zapiši sa `buys` (šta gledalac poveruje) i `on` (reč).

**Kolaž (VOX-COLLAGE-BROLL, paper-collage-ad, bighead-collage — sve MIT):**
- Jedna rečenica = jedna metafora; subjekat od crno-belih halftone foto isečaka; svaki papir: oštra ivica, krem obrub, meka senka, zrno.
- Pokret je **slaganje iz praznog** (komadi dolaze i lepe se), ne lebdenje ni spor zum.
- Imenica → prava stvar na ekranu (broj → tabla/kartica, vreme → kalendar); glagol se mora DESITI (prodaje → novac odleti).
- Svaka promena kadra nosi nešto iz prethodnog (isti predmet, ista osoba) — inače je PowerPoint.
- Promena pada na reč usred rečenice, ne u pauzi između rečenica.
- Isti način pojavljivanja teksta 3× zaredom = šablon; rotiraj (kucanje, blur-fejd, izdizanje, rastezanje).
- Tok sa dve kapije: prvo metafora → odobrenje, pa statični kadar → odobrenje, tek onda video (štedi Flow kredite). Flow: zadnji frejm = odobrena slika (Frames-to-Video).

**Zvuk (`.claude/skills/sound-effects`, CC0 kit u repou):** whoosh, click, pop, riser, impact, tick. Nikad sintetički bip. Efekti ≥ 7 dB ispod glasa. Merenje na izvezenom MP4.
