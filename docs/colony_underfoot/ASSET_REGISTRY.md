# ASSET_REGISTRY
| Fajl | Tip | Vrsta | Izvor / autor | Licenca | Pripis | Kvalitet |
|---|---|---|---|---|---|---|
| public/ant/nps_harvester.mp4 | REAL FOOTAGE | *Pogonomyrmex* sp. (nije potvrđeno) | NPS / Emily Van Ness, archive.org/details/nps-video-care-harvester-ants-at-work | javno dobro (US gov) | poželjan | 1280×720, 29.97 fps, 30 s, statičan kadar ulaza u gnezdo |
| public/ant/fire_ants_matos.mp4 | REAL FOOTAGE | „fire ants“ (nepotvrđeno, sitni u kadru) | Mário J.R. Matos, archive.org | CC BY 4.0 | OBAVEZAN | 1080p25, slab (mravi sitni); kraj ima kartice autora: ne koristiti poslednjih ~10 s |
| public/ant/a00_voice_cb.wav | NARACIJA | — | Chatterbox (MIT), glas 4 | naš | — | 24 kHz, 7.8 s |
| public/ant/a00_mix.wav | MIKS | — | originalna muzika (tools/music.py) + generisani vetar i pesak | naš | — | −14 LUFS |

## Komponente
- src/ant2d.tsx: `Ant` (2D dorzalni mrav, tronožni hod, antene, matica) + `walk` (putanja, varijacija brzine, zastoji)
- src/craft.tsx: Grain, Paper, MarkerStroke (+roughEllipse/roughLine/roughArrow), Cutout, Taped, MarkerText, land/leave
- tools/cutout.py (rembg), tools/commons.py (Wikimedia, licence), tools/analyze_ref.py (rezovi/wpm), look.py (motionmaxxing)
- Muzika: tools/music.py (originalna) · SFX: assets_sfx (wyzowl CC0)

## Epizoda a01 "No Boss" (public/ant/src/, sa archive.org, originali; pripis u episodes/a01_no_boss/youtube.md)
| Fajl | Vrsta | Autor | Licenca | Kvalitet / napomena |
|---|---|---|---|---|
| antlapse1/2.mp4 | nepoznata, tajmlaps na zidu | energylabs (Flickr) | CC BY 2.0 | 4000×3000, 10 fps, ~8 s |
| leafcutters.mov | mravi rezači lišća (sitni) | Felix E. Klee | CC0 | 1080p, drhtav hod, deshake |
| fire_close.mp4 (= fire_ants_matos) | „fire ants“ | Mário J.R. Matos | CC BY 4.0 | 1080p25, posle 29 s kartice autora |
| fire_nest.mp4 | humke vatrenih mrava u travi | Tinyel | PD mark | vertikalni telefon |
| harpeg.mp4 | *Harpegnathos venator* | Emanon | CC BY 4.0 | 1080p, ulaz u gnezdo |
| borobudur.webm, transport1/2.webm | crveni mravi (verovatno *Oecophylla*) | Joaquim Baeta | CC BY 4.0 | 1080p; prve ~4 s vodeni žig „Scenoptica“ |
| slowmo.mp4, spider_ant.mp4 | *Formica* sp.; pauk krstaš | NatureClip | CC BY 3.0 | 720p; 1:53+ odjavna kartica |
| peony.mov | mravi na božuru | jcapaldi (Flickr) | CC BY 2.0 | 1080p |
| anthill.mp4 | humka u pesku, makro | Jeffrey Beach | CC BY 3.0 | 1080p |
| afternoon.mp4, spider_feed.mp4, catrob.mp4 | *Camponotus*-slični crni; žuti mravi | archive.org (anonimno) | CC0 | 1080p makro, odlični |
| building.mp4 | sitni mravi kod pukotine | archive.org | PD mark | 1080p |
