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
