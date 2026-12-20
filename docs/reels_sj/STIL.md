# Stil "talking head + pastelne kartice" (referenca: 2 reela, analiza 20.12.2026)

Merenja (ffmpeg scdet): 1080x1920, kod njega rez na ~5 s.
NAŠE PRAVILO (korisnik): promena na svake 2–2.5 s. Promena je rez, promena kadra, nova kartica ili nov element.
B-roll: Flow klipovi što realniji (vidi FLOW_PROMPTOVI.md). Nikakvi crteži čiča-glište.

## Struktura
1. Hook 0–3 s: podeljen ekran, podcast gore, grafika dole, žuta etiketa ("daj mi 90 sekundi").
2. Telo: govornik sedi (podcast, mikrofon, tamni studio), smenjuju se krupni, srednji i široki kadar.
   Na svakih 2–3 rečenice ide kartica preko celog ekrana (1–3 s), pa nazad na lice.
3. Kraj: CTA kartica, npr. Google search bar sa tekstom koji se kuca.

## Titlovi
Mali, beli, mala slova, 2–3 reči. Stoje na sredini, u visini grudi, ispod brade. Bez okvira i bez karaoke boje.

## Kartice
- Pastelna pozadina, zrno papira:
  - roze #F1E2ED / #F6D8DA
  - žuta #F6F397
  - lavanda, svetloplava
- Naslov: veliki, debeli, magenta #C25F98 (MAGNEZIJUM, NEUROLOG).
- Iznad naslova: mala etiketa u verzalu sa razmakom slova (MIT #2).
- Crtež čiča-glište koji se sam iscrtava. Drhtava linija, crna, 9 px.
- Kratko telo: 1–2 reda, Inter 500.
- Washi traka: zelena #C9E08E ili roze, ukoso.
- Veliki broj (80%) koji odbrojava, podvučen markerom.
- Isečen proizvod (rembg) ili prozor browsera kao okvir.

## Fontovi
Originali Haas Grot i Suisse Intl su plaćeni. Besplatne zamene:
- Inter Tight 900 za naslove
- Inter 500/700 za tekst

Oba fonta su u @fontsource, imaju ćirilicu i latinicu.

## Ritam animacije
- Naslov ulazi za 12 frejmova (ease-out cubic, 60 px naviše).
- Crtež se iscrtava za oko 1.2 s.
- Telo ulazi poslednje.
- Između kartica tvrdi rez.

Demo: `tools/pastel_cards_demo.py <folder_sa_ttf>` šalje rawvideo na stdout. ttf napravi spajanjem latin i latin-ext woff (fontTools merge).

## Šta treba od korisnika za pravi video
- sirov snimak govornika
- tekst ili tema
- slike proizvoda
