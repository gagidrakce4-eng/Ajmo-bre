---
name: sj-reel
description: Napravi vertikalni reel u stilu reference "Stefan" (talking head podcast + pastelne doodle kartice + kolaž kartice sa pravim isečcima + mali beli titlovi). Koristi kad korisnik pošalje svoj snimak za reel, traži "kao Stefan", karticu, kolaž, doodle, Flow B-roll ili isečak.
---
# sj-reel
1. Pročitaj `docs/reels_sj/SHORTFORM_PLAYBOOK.md` (§2 scenario, §3 ritam, §5 kartice) i `docs/reels_sj/FLOW_PROMPTOVI.md`.
2. Pipeline lica:
   - plugin IT Reelsmaker: transcribe → cut → faces → camera.
   - ili `.claude/skills/video-pipeline`.
   Ritam: promena na 2–2,5 s.
3. Mapiraj rečenice na kartice: imenica ili broj → kartica (A doodle+proizvod, B doodle+naslov, C kolaž). Mišljenje, hook i CTA → lice.
4. Isečci: rembg ili BiRefNet → bela papirna ivica + senka (§6). Samo prave fotke korisnika ili CC0/PD.
5. Flow klipove generiše korisnik ili sesija sa ugrađenim browserom. Prompt po §7.
6. Titlovi po §4. Zvuk −14 LUFS. Na kraju čeklista §9.
Ne raditi:
- drhtave linije,
- lebdeće ili svetleće AI objekte,
- Montserrat verzal ili žuti karaoke titl,
- tuđe kadrove.
