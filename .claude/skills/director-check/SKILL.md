---
name: director-check
description: Režiserska provera PROOF MODE videa pre renderovanja i pre slanja korisniku — pet pitanja za svaki element, ivice, brojevi, pokret, šale, završnica. Koristi pre svakog rendera nove epizode i posle svake veće izmene plana.
---

# Režiserska provera (pre rendera)

Pročitaj `docs/PLAYBOOK.md` §1 (pravila korisnika, imaju prednost), §18 i §19. Zatim prođi plan epizode i par renderovanih kadrova (still na ključnim rečima) i proveri:

1. **Pet pitanja za svaki element:** ko govori/radi, gde je stvarno, ulazi tačno na svoju reč, izlazi sa svojom rečenicom (natpis + predmet zajedno), šta reaguje na izgovorenu reč.
2. **Uzrok → posledica** u svakom pokretu (test stvarnog sveta).
3. **Ivice:** nijedan odsečen predmet, nijedna linija koja se završava u prazno, ništa preko titlova/natpisa.
4. **Rekviziti/slike:** centrirani, 20–35% svog prostora, najviše 1–2 slična, bez gomile.
5. **Brojevi:** međuvrednosti → staje na reč; tačna vrednost iz izvora na ekranu; nikad zamrznut između vrednosti.
6. **Ritam:** vidljiva promena na ≤ 2,5–3 s (§1, §3); glas nikad ne čeka animaciju.
7. **Pokret:** ease svuda; ništa isto brzinom i smerom istovremeno; isti efekat najviše 2×.
8. **Šale (ako ih ima):** postavka → isplata na reč, sopstveni trenutak, callback iz priče, bez tuđih klipova.
9. **Završnica:** odgovor na hook + vraćeni početni kadar sa promenom ili jedna sažimajuća slika; pitanje publici.
10. **Prava:** svaki preuzet materijal ima izvor, licencu i godinu u kreditima.
11. **Da ne izgleda kao AI (PLAYBOOK §19):** pokreni `python3 -I .claude/skills/motionmaxxing/scripts/look.py out/<ep>_final.mp4 --out out/look_<ep>`; G2 i G3 moraju proći; pogledaj `sheet.jpg`; svaki mirni deo > 2 s dobija živ element; uporedi srednju promenu slike sa prethodnom epizodom (mora da raste). Prođi `.claude/skills/motionmaxxing/references/slop.md` Part 2.

Za svaki prekršaj: popravi plan pa ponovo renderuj samo pogođene kadrove (still) pre punog rendera. U poruci korisniku navedi šta je provereno na gotovom fajlu, a šta nije.

12. **Ručni zanat (PLAYBOOK §20):** da li svaki kadar ima zrno, drift kamere ili ručni potez (`src/craft.tsx`)? Prave fotografije ljudi idu kao isečci (`tools/cutout.py`), a ne kao pravougaonici na praznom. Motion blur samo na brzim prelazima.
