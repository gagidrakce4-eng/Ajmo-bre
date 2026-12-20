# Dizajn kadra: popunjenost i hijerarhija (izmereno na Stefanu + video-design, impeccable, shot-composition)

## 1. Pun kadar ≠ mnogo stvari
- **Pozadina 100 % pokrivena**: puna boja + JEDAN motiv ton-u-ton (zvezda/raster/mreža), kontrast motiva 8–15 %. Stefan: nebo+oblaci+mreža+zvezda iza "HIDRATACIJA".
- Motiv iz same teme: dani → kalendar, krv → epruvete, san → zvezde. Isti motiv u celom rilu.
- **Jedna gusta grupa** zauzima 55–75 % sigurne zone (x 60–940, y 250–1500). Ostalo je pozadina, ne rupa.
- **Ništa ne pluta samo**: svaki element dodiruje drugi (razmak ≤ 30 px) ili izlazi van ivice kadra.
- **Slojevi se preklapaju** (dubina): ogromna reč IZA → proizvod → lik ISPRED (Stefan "MIT #1"). Lik pokriva najviše 15 % reči, nikad početak reči.
- Lik/proizvod "krvari" van ivice (dole ili sa strane) → kadar deluje veći.

## 2. Hijerarhija: veličina > kontrast > boja > položaj
| nivo | uloga | font / veličina (1080 š.) | boja |
|---|---|---|---|
| L1 | glavna reč/broj | Anton, 85–90 % širine (230–620 px) | mastilo kartice (krem/crvena) |
| L2 | dopuna glavnog | Inter Tight 900, ≈ 1/3–1/4 od L1 (110–170) | **akcenat** (žuta) — jedino mesto |
| L3 | uvod/etiketa | Inter 500, 46–54, razmak slova +10 | mastilo 85 % |
| L4 | mikro tekst | Inter 500, 22–26, 55 % providnosti | tekstura, ne mora da se čita |
- Odnos L1 : L2 : L3 ≈ 6 : 2 : 1. Dva susedna nivoa nikad bliže od 1,5×.
- Najviše 4 nivoa po kartici; jedan font po ulozi, isti u celom rilu.
- Bliskost = pripadnost: L3 je 10–20 px iznad L1, L2 tik ispod L1. Daleko = ne pripada ("dana" 900 px od "14" = greška).
- Isti levi rub za sve naslove u rilu.

## 3. Boja (60-30-10)
- 60–70 % pozadina, 25–30 % mastilo, ≤ 10 % akcenat na JEDNOJ reči o kojoj govori glas.
- Siv tekst na boji izgleda prljavo: mastilo 100 % ili 70–80 %.
- Susedne kartice razlikuju se po svetlini (crvena → krem), ne samo po nijansi.
- Isečci crno-beli, boja samo na akcentu (Stefanov kolaž).

## 4. Isecanje (vidi PLAYBOOK §19)
- Presečen subjekat NIKAD ne pluta usred kadra: lepi se uz ivicu kadra ili se ne koristi.
- Pre upotrebe pogledaj ivicu uvećanu 3×: bez oreola, bez talasaste "kobasice", bez rupa.

## 5. Provera pre slanja (squint test)
1. Zamuti kadar: vidi li se odmah L1, pa L2, pa grupa?  2. Ima li praznog polja bez motiva?
3. Da li išta pluta samo?  4. Da li se akcenat pojavljuje više od jednom?  5. Ivice isečka na 300 %?
Primer: `tools/kinetic_demo.py` (v2), pre/posle: `out/handoff/pre_posle_dizajn.jpg`.
