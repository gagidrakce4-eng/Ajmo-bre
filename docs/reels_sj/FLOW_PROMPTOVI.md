# Google Flow / Nano Banana: promptovi za B-roll kartice (umesto crteža)

Podela posla:
- Flow pravi pokret i scenu. Bez ikakvog teksta: AI kvari slova.
- Ja dodajem naslov, titlove, isečen pravi predmet (rembg), trake i brojeve.

Postupak:
1. Nano Banana: napravi sliku po promptu ispod.
2. Flow → Frames to Video: ta slika kao početni kadar, isti prompt + pokret.
3. Podešavanja: 9:16, 8 s.
4. Pošalji mi MP4.

Pravila za svaki prompt:
- Uvek: "vertical 9:16, no text, no letters, no logos".
- Uvek: "empty clean space in the upper third" (tu ide naslov).
- Boje: pravi zid ili predmet u pasteli ("pale pink painted wall"), ne prazan studio.
- Da ne liči na AI: "shot on iPhone, handheld, natural window light, real apartment, slight film grain, imperfect framing".
- Zabranjeno: ništa ne lebdi, ne svetli, nema providnih tela, nema savršene simetrije.
- Ritam Shorts-a: promena na svake 2–2.5 s. Od jednog 8 s klipa ja uzimam 1–2 komada po 2–2.5 s, pa rez.

## Promptovi (primer teme: magnezijum i san)
1. **Hook:** Soft pastel pink studio background, a tired young woman lying awake in bed at night, staring at the ceiling, gentle blue moonlight, cozy realistic look, slow push-in, vertical 9:16, no text, no letters, no logos, empty clean space in the upper third.
2. **Mit:** A hand tipping two white capsules from a bottle into an open palm over a kitchen counter, pale yellow wall behind, natural morning window light, shot on iPhone, handheld, close-up, vertical 9:16, no text, no logos, empty clean space in the upper third.
3. **Doktor:** Pastel lavender background, friendly doctor in a white coat holding a clipboard, slight nod, soft daylight, realistic, medium shot from the waist up, centered in the lower two thirds, vertical 9:16, no text, no logos.
4. **Telo:** A man in a t-shirt rubbing a cramped calf muscle while sitting on the edge of a bed, morning light, real bedroom, shot on iPhone, handheld, slight grain, vertical 9:16, no text, no logos.
5. **Hrana:** Soft pink background, top-down shot of spinach, almonds, pumpkin seeds and dark chocolate sliding into frame one by one, placed by a real hand on a wooden table, shot on iPhone, vertical 9:16, no text, no logos, empty space in the upper third.
6. **CTA:** Cream background, hand holding a phone, the screen is blank white, slow tilt toward the camera, soft light, vertical 9:16, no text on the screen, no logos.
   Na prazan ekran telefona kasnije stavljam Google pretragu koja se kuca.

Saveti:
- Isti lik kroz više klipova: u Flow → Ingredients ubaci istu sliku lica ili lika.
- Ako ruka ili lice ispadnu čudno: generiši ponovo, nemoj da popravljaš.
- Pravi proizvod nikad ne generiši AI-jem: slikaj ga telefonom, a pozadinu ću ja da isečem.

## Čiča-gliša iz Flow-a + prava slika (odluka korisnika 20.12.2026)
Flow pravi crtež na PRAVOM papiru, a ja na praznu stranu lepim pravu isečenu fotku (epruveta, analiza krvi, proizvod), sa senkom.
7. **Doodle lekar:** Stop-motion animation of a simple black marker stick figure doctor drawn on real white paper, the doctor points to the right, real paper texture and slight paper wrinkles, filmed from above with an iPhone, natural daylight, slight hand-held wobble, figure on the left half of the frame, right half of the page empty, vertical 9:16, no text, no letters.
8. **Doodle pacijent:** Stop-motion of a black marker stick figure girl drawn on pale pink paper, she scratches her head confused, question mark doodle above her, real paper texture, filmed from above with an iPhone, figure in the lower left, upper right of the page empty, vertical 9:16, no text, no letters.

Prava slika za lepljenje (bez AI):
- Najbolje: tvoja fotka telefonom (epruveta, nalaz, kesica).
- Ili CC0/PD fotka sa Wikimedia Commons ili Openversea.
  Danas su oba vratila 429; probaj ponovo kasnije jednim zahtevom, ne zaobilaziti.
- Sečenje: `rembg i ulaz.jpg izlaz.png`.
- Lepljenje: senka 25%, blur 12 px, ulaz za 8 frejmova, lagano ljuljanje ±1.5°.

## Ritam reela (korisnik): promena na svake 2–2.5 s
- Lice (snimak korisnika): krupni, srednji i široki kadar se smenjuju na 2–2.5 s.
- Puna kartica (Flow + pravi isečak + naslov): 2–2.5 s, pa nazad na lice.
- Titlovi preko celog snimka (Inter, mala slova, 2–3 reči, visina grudi).
- Alat: plugin IT Reelsmaker (transcribe → cut → faces → visual_plan → ReelKit). Flow klipovi su B-roll projekta.

## TAČAN STIL NJEGOVIH LIKOVA (izmereno sa kadra, 20.12.2026)
- Velika okrugla glava, popunjena belom (oko 1/3 visine lika), bez nosa i ušiju.
- Lik gleda iz profila ili 3/4: jedno oko kao crna tačka, mali osmeh sa strane glave.
- Tanka ravnomerna crna linija (~3 px na 1080). Bez senčenja, bez drhtanja.
- Telo i odeća su beli sa detaljima: lekarski mantil, stetoskop, fascikla sa crtežom mozga, haljina, rep kose.
- Oblačić je slobodno iscrtan rukom, ljubičast (#7A6AA8), tanka linija. Tekst u njemu je tanak i ljubičast (Inter 300).
- Pozadina pastel lavanda #EFE4F0 ili roze, ravna, bez gradijenta.

Nano Banana prompt (slika, pa u Flow kao Frames to Video):
Minimalist flat cartoon illustration, two characters with big round white heads seen in side profile, a single black dot eye and a tiny smile, thin uniform black outlines, white filled bodies, no shading. Left: a doctor in a white lab coat with a stethoscope, holding a clipboard with a small brain doodle. Right: a young girl with a ponytail in a simple white dress. Flat pale lavender background, lots of empty space above their heads for a speech bubble, vertical 9:16, no text.
Flow pokret: The doctor slowly nods and gestures with one hand, the girl tilts her head slightly, subtle simple 2D animation, static camera, same flat illustration style.
Oblačić i tekst dodajem ja u montaži, jer AI kvari slova.
