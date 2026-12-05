# PREDAJA POSLA — nastavak u Claude desktop aplikaciji (na korisnikovom PC-u)

> **AŽURIRANJE (5. dec 2026, oblak-sesija): PRVA EPIZODA JE ZAVRŠENA.** Video (8:15), thumbnail i opis su
> poslati korisniku u chat; thumbnail i opis su u `episodes/e01_ram_crisis/` (`thumbnail.png`, `youtube.txt`,
> `thumb_props.json`). **Ne radi je ponovo.** Robot je pregledan i izgleda dobro. Izmereno na serveru:
> glas na CPU 46 min (RTF 5.8), render 17.6 min za 8.2 min videa, miks ~1 min.
> Sledeće: proveriti Colab put za glas na sledećoj epizodi (cilj ≤ 1,5 h po videu), napraviti `Thumb`
> kompoziciju u kodu (sada se thumbnail pravi kroz `Main` sa posebnim props-om), outro, avatar i baner kanala.

Prethodna sesija je radila u oblaku (Linux server). Ova sesija radi **na korisnikovom Windows PC-u**
i ima punu kontrolu (terminal, pregledač, klikovi). Prvo pročitaj `CLAUDE.md` (pravila, stil, format skripte).

## Korisnik
Srpski. Želi da radiš **potpuno samostalno, bez pitanja** (sme sve da se instalira, samo **besplatno**),
dok on spava. Na kraju mu daj: gotov MP4 + thumbnail + naslov + opis, sačuvane u folderu na desktopu
(`Desktop\PROOF MODE videi\`). Cilj u budućnosti: video od 10-13 min za ≤ 1,5 h.

## PC
NVIDIA RTX A500 Laptop **4 GB** (+ Intel Iris Xe), 32 GB RAM, Windows. Za Chatterbox glas je 4 GB verovatno
premalo → glas radi na **Google Colab T4** (notebook u repou, korisnik je već podesio GitHub token u Colab Secrets).

## STANJE (šta je gotovo)
- Ceo sistem: Remotion šabloni (`src/`), glas (`tools/voice_gpu.py`, Chatterbox = izabrani "glas 4"),
  tajming (`tools/build_ext.py`), miks (`tools/mix.py`), originalna muzika (`tools/music.py`), CC0 efekti.
- Novi robot-karakter (`src/Mascot.tsx`, beli robot sa vizirom, klima glavom u ritmu glasa) — **izgled još nije
  pregledan**: renderuj still (vidi dole) i doteraj ako ne izgleda dobro (cilj: beli sjajni robot, okrugla kaciga,
  tamni vizir sa svetloplavim kružnim očima, disk sa strane glave, plavi zglobovi).
- Skripta prve epizode: `episodes/e01_ram_crisis/script.json` (kriza cena memorije, 6 tvrdnji, ~9 min).
- Glas za e01: oblak-sesija ga je pravila na CPU. **Proveri** da li postoji `episodes/e01_ram_crisis/voice/done.json`
  (posle `git pull`). Ako NE postoji → napravi ga na Colabu: otvori
  https://colab.research.google.com/github/gagidrakce4-eng/Ajmo-bre/blob/main/notebooks/glas_colab.ipynb ,
  Runtime → Change runtime type → T4 GPU, Runtime → Run all, sačekaj "SVE GOTOVO", pa `git pull`.

## ŠTA JOŠ TREBA (redom)
1. Postavka na Windowsu (jednom): `winget install Git.Git OpenJS.NodeJS.LTS Python.Python.3.12 Gyan.FFmpeg`
   (ako nešto već postoji, preskoči). Zatim u folderu repoa: `npm ci`.
   Efekti: `git clone --depth 1 https://github.com/wyzowl/sfx-kit ..\sfx-kit` i u repou napravi
   `assets_sfx` kao junction: `mklink /J assets_sfx ..\sfx-kit\sounds` (cmd).
   Muzika: `python tools\music.py assets\music\calm_01.wav 7 calm`
2. Glas e01 (vidi gore) → `python tools\build_ext.py episodes\e01_ram_crisis`
3. Provera robota: `npx remotion still src/index.ts Main out/robot.png --props=episodes/e01_ram_crisis/build/props.json --frame=<kadar gde je maskota>`
4. Render: `npx remotion render src/index.ts Main out/e01.mp4 --props=episodes/e01_ram_crisis/build/props.json --muted`
   (na Windowsu bez `--browser-executable`; Remotion sam skida Chrome Headless Shell)
5. Miks: `python tools\mix.py episodes\e01_ram_crisis\build assets\music\calm_01.wav out\e01.mp4 out\e01_final.mp4`
6. Pogledaj par kadrova (ffmpeg → slike) i proveri da nema preklapanja/grešaka; popravi i ponovo renderuj ako treba.
7. **Thumbnail (još ne postoji)**: napravi Remotion kompoziciju `Thumb` (1280x720, still): tamna pozadina, ogroman
   tekst tipa "IS IT REAL?" / "RAM CRISIS." (Space Grotesk 700, beli + narandžasti #FF6A3D, tvrda senka),
   pečat UNPROVEN/VERIFIED, robot. Render: `npx remotion still src/index.ts Thumb out/e01_thumb.png`
8. Naslov + opis (engleski, kanal je na engleskom): npr. "The RAM Crisis: What's Real and What's Hype (Every Claim
   Checked)"; opis sa poglavljima (timestamps iz props.json: start scena sa novim label-om) i izvorima:
   Micron press release (Dec 3, 2025), TrendForce Q4 2026 forecast (Sep 30, 2026), izveštaji o cenama RTX 50.
   Napiši i napomenu da je muzika originalna, a zvučni efekti CC0.
9. Sve sačuvaj u `Desktop\PROOF MODE videi\e01\` i `git push` (bez .mp4/.wav — oni su u .gitignore).

## Važno
- Ne koristiti tuđe slike (npr. pngtree robota) ni tuđe brendove/likove; sve crtamo sami.
- Činjenice u skriptama samo sa izvorima; nesigurno = "reported"/"unproven".
- Commit poruke se završavaju sa: `Co-Authored-By: Claude <noreply@anthropic.com>`
