# REAL ANTS TECH: photo-cutout ants and a realistic nest cross-section

Research date: 2026-12-12. Scope: replace the vector ants and vector tunnels with (1) real ant photos, cut out and puppeted, and (2) a photoreal soil and nest section.
All sources below are free. Each licence was checked at the source on this date (method noted per item).

**Environment check (this machine):**
- Blender 4.5 is installed at `/opt/blender-4.5.17-linux-x64/blender`.
- Hardware: 4 CPU, 15 GB RAM, no GPU (software GL only). Use Cycles on the CPU for stills or short layers.
- rembg 2.0.92 is installed. The `isnet-general-use` model was tested and works well (see B.4).
- Poly Haven 4K textures already exist in `/opt/nest_tex/`: `excavated_soil_wall`, `gravelly_sand`, `red_mud_stones`.

---

## A. Animating a photo-cutout ant so the walk looks real

### A.1 Choose the method (best first)
1. **Real footage, rotoscoped.** If a CC0, CC BY or public-domain clip of a walking ant exists, matte it per frame. Avoid plain per-frame rembg, because the matte flickers. Use SAM 2 video tracking (Apache-2.0) or rembg followed by a 3-frame temporal median on alpha. No puppet beats real locomotion. Use puppets only where no such footage exists.
2. **Blender 2.5D cutout rig (recommended for us).**
   - Bring each photo piece in with *Import > Images as Planes*.
   - Parent the pieces to an armature with an IK chain per leg.
   - Drive the gait procedurally (A.3).
   - Render with motion blur, a shadow catcher and transparent film, as a PNG sequence or ProRes 4444 with alpha. Then layer it in Remotion.
   - This gives free real motion blur, contact shadows from a real light, and foot locking through IK.
3. **Remotion-only rig.** Each piece is an `<Img>` with `transform-origin` set to its pivot, using a hand-written 2-bone IK solver per leg. This is cheaper, but you must build foot locking, blur and shadows yourself. For body flex, use a `@remotion/three` mesh with skinning, which is a light As-Rigid-As-Possible (ARAP) mesh warp.
4. **Other free 2D rig tools, if someone prefers them:**
   - OpenToonz Plastic tool: mesh deformation with skeleton.
   - Synfig: skeleton deformation layer.
   - DragonBones: free, but no longer maintained.
   - Godot Skeleton2D with polygon skinning.
   - Spine, After Effects Puppet and DUIK are the professional versions of the same idea, and none is free.

### A.2 Segmenting the photo
- **Pieces:**
  - head
  - mandibles (optional)
  - antenna = scape + funiculus (2 pieces, elbow joint)
  - mesosoma
  - **petiole + postpetiole.** *Pogonomyrmex* has a 2-segment waist, so keep both pieces. They give the gaster its natural lag.
  - gaster
  - each leg = femur, tibia, tarsus. The coxa stays fixed to the mesosoma.
- **Pivots** sit at joint centres. Each piece runs **3–6 px past the joint** with a rounded end. The neighbouring piece overlaps it, so rotation never opens a gap or shows a straight cut edge.
- **Hidden parts:** a lateral photo shows the 3 near legs well, and the far legs are partly hidden.
  - Inpaint the body where the legs were removed. Use OpenCV `inpaint` or IOPaint/LaMa (Apache-2.0).
  - Build the far legs as duplicates of the near legs: 15–25 % darker, desaturated about 10 %, 0.5–1 px blur, placed *behind* the body.
- **Layer order:** far legs < far antenna < gaster/waist/mesosoma/head < near legs < near antenna.
- **Hairs:** keep the fine setae and the psammophore (the beard of hairs under the head). A clean, hairless outline reads as plastic. Use rembg `alpha_matting=True` (foreground threshold about 240, background about 10, erode 5–10) or fix by hand.
- **Resolution:** work from the largest source (iNat originals are 2048 px; AntWeb `_high` is about 1000 px). Never upscale the ant beyond about 1.2× source pixels on screen. If you must, upscale *before* cutting (Real-ESRGAN, BSD licence), not after.

### A.3 Gait rules (implementable)
- **Alternating tripod.** Set A = L1, R2, L3; set B = R1, L2, R3. A and B are 180° out of phase.
  - Duty factor about **0.55–0.65** for calm walking (each foot is on the ground slightly more than half the cycle).
  - The two sets overlap briefly, so there is **no** moment with fewer than 3 feet down.
  - Ants are "grounded runners": there is no aerial phase at walking speed (Reinhardt & Blickhan 2014, J Exp Biol 217:2358).
- **Feet do not slide.** In stance the tarsus is **locked in world space** while the body moves over it. Foot sliding is the #1 tell of a fake walk. Use IK targets that stay fixed during stance.
- **Swing:**
  - Lift the tarsus tip about 15–25 % of leg height, move it forward on an arc, and ease it into touchdown.
  - Swing is faster than stance: about 40 % of the cycle versus about 60 %.
  - Front legs reach forward and pull. Hind legs push back and extend well behind the gaster.
- **Stride:** about 0.5–1 body length per stride. Speed is set by stride frequency × stride length. To go faster, raise **both** (Reinhardt & Blickhan 2014).
- **Real speed is too fast to read.** Harvester workers walk a few cm/s at roughly 5–10 strides/s, which is a blur at 30 fps. Present walks as **slow motion (about 4–8×)**: about 1–2 strides/s on screen at 30 fps. Natural-history films do the same.
- **Body motion:**
  - Mesosoma vertical bob is about 1–2 % of body height, **twice per stride** (once per tripod stance).
  - Roll ±1–2°, pitch ±1°.
  - The head leads by 1–2 frames. The gaster follows with a damped spring lag of 2–4 frames through the petiole and postpetiole.
- **Antennae:** they never stop.
  - Each antenna sweeps on its own rhythm (for example 1.3 Hz and 1.7 Hz plus noise). They are never in sync.
  - Tips tap the ground ahead at about 1–2 body lengths.
  - When the ant pauses, sweep faster and wider.
- **Path:** real ants do not walk at constant speed on straight lines.
  - Add heading jitter of ±5–10°.
  - Add speed changes of ±20 %.
  - Add micro-stops of 0.3–1 s with antennal checks.
  - Turns happen by stepping, not by spinning the sprite in place.
- **Never** rotate a lateral cutout by more than about ±10° to fake a turn: the lighting and perspective break. Cut to a different view instead (dorsal or 3/4).

### A.4 Compositing so it sits in the plate
- **View must match camera:** lateral cutouts go only on **ground-level macro plates**; dorsal cutouts go on top-down plates. A lateral ant on a top-down soil photo is the classic fake.
- **Light direction:** the key light in the source photo must come from the same side as in the plate. Flip horizontally if needed; never rotate a lit cutout by more than about 10°.
- **Contact shadows**, as 3 layers, all multiply:
  1. A soft ambient-occlusion blob under the body: 30–50 %, very blurred, darkest at the centre.
  2. A small dark contact dot under each tarsus **in stance only**. It fades during swing.
  3. A cast shadow matching the plate's sun direction and hardness. In full sun it is sharp and long; see the real shadow in iNat photo 251736714. In Blender, the shadow catcher does all of this.
- **Edges:**
  - Choke the matte 1 px, then feather 0.5–1 px.
  - Decontaminate edge colour (remove the old background tint).
  - Use **premultiplied alpha** end to end (Remotion `<Img>` on PNG is fine; do not double-premultiply).
  - Add light wrap: 2–4 px of blurred plate bleeding into the edge at 10–20 %.
  - **No white or green halo.** Check by placing the ant over pure black and pure white.
- **Grade to the plate:**
  - Match black point, white point and gamma first, then white balance, then saturation.
  - Cutouts from flash-lit macro photos are usually too saturated and too contrasty. Lower both.
  - Match colour per scene: a *P. californicus* worker is orange, while *P. barbatus* is darker red-brown. Grade to the species named on screen, or label the shot as *Pogonomyrmex* sp.
- **Sharpness and focus:** macro plates have millimetre depth of field. Match the plate's focus falloff: far legs slightly softer, and the ant soft if it is off the focal plane. A razor-sharp ant on a soft plate looks pasted on.
- **Grain:** add the **same** grain to the whole composite after layering. Never leave a clean cutout on a grainy plate.
- **Motion blur:** use a 180° shutter (Blender: Motion Blur, shutter 0.5). Swinging legs blur; planted feet stay sharp. In Remotion, `@remotion/motion-blur` `<CameraMotionBlur samples={8-10}>` is expensive, so use it only on walk shots.
- **Scale cues:** match the plate's scale. A 6–9 mm worker is about 3–5 sand grains long. Keep grain size consistent between plate and ant.

### A.5 Pitfalls that read as "fake" or "AI"
- Feet sliding.
- All 6 legs swinging in perfect sine sync.
- Legs moving while the body glides at constant speed.
- The body never bobbing.
- Antennae frozen or swinging in mirror symmetry.
- Hard, perfectly clean silhouettes with no hairs.
- A halo or a 1 px light edge.
- No contact shadow, or one dark ellipse that never changes.
- Lighting direction that contradicts the plate.
- A cutout over-sharpened against a soft background.
- Missing grain.
- The same cutout cloned in a crowd. Vary each copy's scale ±8 %, hue ±3°, gait phase and path. Use at least 3 different source photos for crowds.
- Lateral ant on a top-down plate.
- Rotating the sprite to turn.
- A perfectly looped 1-second cycle that repeats visibly. Add noise to stride timing (±5 %).

---

## B. Free, legally reusable *Pogonomyrmex* source photos

**How the licences were verified:**
- **iNaturalist:** the per-photo `license_code` from the iNat API v1 on 2026-12-12. Only `cc0` and `cc-by` are used. Attribution text is the `attribution` field. Credit "© Author, CC BY 4.0, via iNaturalist (observation link)".
- **AntWeb:** images are **CC BY 4.0**. Confirmed in the AntWeb API licence block: "Images and data on AntWeb are licensed under CC BY 4.0 … Cite AntWeb and the photographer". GBIF media records also show "CC BY 4.0, California Academy of Sciences".
  - Credit format: "Photographer / AntWeb.org, CC BY 4.0", with a link to the specimen page `https://www.antweb.org/specimen.do?code=<code>`.
  - The antweb.org website itself is behind a Cloudflare challenge. Images download fine from `static.antweb.org`.
  - The largest public size is `_high` (about 1000×808). `_full` and `_orig` return 403.
- **AntWeb view codes:** `_p_` = profile (lateral), `_d_` = dorsal, `_h_` = head.

### B.1 Top picks: live ants, lateral (cutout tested with rembg isnet-general-use)
| # | Species | View | Author / licence | Full-res URL | Notes |
|---|---|---|---|---|---|
| 1 | *P. californicus* worker | lateral, live | iNat user, **CC0** (obs 208382597) | https://inaturalist-open-data.s3.amazonaws.com/photos/368685051/original.jpg | **Best.** Tested: clean cutout, all 6 legs + both antennae, sharp, even light. 1 mm scale bar bottom-left; crop or inpaint it. Orange species: grade darker for barbatus. |
| 2 | *P. californicus* worker | lateral, live | iNat user, **CC0** (obs 167807585) | https://inaturalist-open-data.s3.amazonaws.com/photos/290745258/original.jpg | Tested: clean cutout, legs mid-stride (good second gait pose), antennae extended. Scale bar to remove. |
| 3 | *P. barbatus* worker | lateral, live | Jake Nitta, CC BY (obs 99824074) | https://inaturalist-open-data.s3.amazonaws.com/photos/166486175/original.jpg | Correct species and colour (red-brown), very sharp body and head. Tested: far legs lost, so use for body, head and gaster pieces; borrow legs from #1. |
| 4 | *P. barbatus* worker | lateral/3-4, live | Jake Nitta, CC BY (obs 143455292) | https://inaturalist-open-data.s3.amazonaws.com/photos/246023263/original.jpg | Shallow depth of field, warm soil. Good colour reference and second barbatus body. |
| 5 | *P. occidentalis* alate queen | lateral, live | Will Pearce, CC BY (obs 334237708) | https://inaturalist-open-data.s3.amazonaws.com/photos/606929341/original.jpg | **Queen with wings, on a black background**, so the matte is very easy. Best free queen photo found. |
| 6 | *P. californicus* worker | lateral, live | iNat user, **CC0** (obs 146945286) | https://inaturalist-open-data.s3.amazonaws.com/photos/252757968/original.jpg | Dragging a bee: a foraging or "carrying" pose. Legs clear and the head is clean. |
| 7 | *P. rugosus* workers | lateral 3/4, live | Jake Nitta, CC BY (obs 153607949) | https://inaturalist-open-data.s3.amazonaws.com/photos/265323445/original.jpeg | Two workers digging at the nest entrance. Good digging pose and plate reference. |
| 8 | *P. barbatus × rugosus* worker | lateral 3/4, live | Jonghyun Park, CC BY (obs 240900436) | https://inaturalist-open-data.s3.amazonaws.com/photos/429264081/original.jpeg | Sharp, natural sand background. Yellowish gaster (hybrid), so the colour is not typical. |
| 9 | *P. occidentalis* worker | lateral 3/4, live | Jake Nitta, CC BY (obs 187580472) | https://inaturalist-open-data.s3.amazonaws.com/photos/328049559/original.jpeg | Pebbles, carrying an item. Good secondary pose. |
| 10 | *P. californicus* worker (callow) | lateral, live | Evrytte Carlson, CC BY (obs 239126672) | https://inaturalist-open-data.s3.amazonaws.com/photos/425833082/original.jpeg | Pale callow (newly emerged) worker. Useful for a "new workers" beat. Grass and seed background. |
| 11 | *P. occidentalis × maricopa* | lateral, live | Emmett Collins-Sussman, CC BY (obs 394302607) | https://inaturalist-open-data.s3.amazonaws.com/photos/722840696/original.jpg | Plain white background (easy matte), but two ants overlap. Tested: the front ant cuts out OK. |

### B.2 Dorsal (top) views, live
| # | Species | Author / licence | URL | Notes |
|---|---|---|---|---|
| 12 | *P. californicus* | **CC0** (obs 146424946) | https://inaturalist-open-data.s3.amazonaws.com/photos/251736714/original.jpeg | Dorsal on pale concrete with a **hard, real sun shadow**. Use it as the reference for shadow shape and offset. |
| 13 | *P. californicus* | W Rao, CC BY (obs 142343910) | https://inaturalist-open-data.s3.amazonaws.com/photos/244018481/original.jpg | Dorsal on granite, legs spread, good for a top-down walk cycle. |
| 14 | *P. occidentalis* ×2 | Jake Nitta, CC BY (obs 136094229) | https://inaturalist-open-data.s3.amazonaws.com/photos/232209126/original.jpg | Two workers, top and 3/4 view, on a light rock. Sharp. |
| 15 | *P. rugosus* | Catherine C. Galley, CC BY (obs 193353433) | https://inaturalist-open-data.s3.amazonaws.com/photos/339648500/original.jpeg | Dorsal-oblique on red sand. |

Observation pages are at `https://www.inaturalist.org/observations/<obs id>`.

### B.3 AntWeb pinned specimens (CC BY 4.0): clean grey background, for body-part pieces and anatomy accuracy
URL pattern: `https://static.antweb.org/images/<code>/<code>_<p|d|h>_1_high.jpg`
| # | Specimen | Caste | Photographer | Profile URL | Notes |
|---|---|---|---|---|---|
| 16 | *P. barbatus* casent0006297 | worker | April Nobile | https://static.antweb.org/images/casent0006297/casent0006297_p_1_high.jpg (dorsal `_d_`) | Classic profile with excellent hair detail. Legs stiff from pinning, so use pieces and re-pose them. |
| 17 | *P. barbatus* casent0006306 | worker | April Nobile | https://static.antweb.org/images/casent0006306/casent0006306_p_1_high.jpg | Legs spread wider; dorsal `_d_` is very symmetric, good for a top-down rig. |
| 18 | *P. barbatus* casent0914095 | queen (alate) | Michele Esposito | https://static.antweb.org/images/casent0914095/casent0914095_p_1_high.jpg | Barbatus queen with wings, for the queen anatomy shot. A label is visible; mask it out. |
| 19 | *P. badius* casent0104422 | queen (alate) | April Nobile | https://static.antweb.org/images/casent0104422/casent0104422_p_1_high.jpg | Same species as the Tschinkel nest casts (C.3). |
| 20 | *P. badius* antweb1041486 | queen (alate) | Noah A. Norman | https://static.antweb.org/images/antweb1041486/antweb1041486_p_1_high.jpg | 1600×1200, ethanol-preserved, so the colour is natural and lifelike. Black background. |
| 21 | *P. badius* casent0103056 | worker | April Nobile | https://static.antweb.org/images/casent0103056/casent0103056_p_1_high.jpg | Badius worker profile. |
| 22 | *P. rugosus* casent0914107 | queen (alate) | Michele Esposito | https://static.antweb.org/images/casent0914107/casent0914107_p_1_high.jpg | Dark rugosus queen. |

### B.4 Cutout test results (rembg 2.0.92, `isnet-general-use`, 1024 px inputs)
- #1 and #2 (CC0 *P. californicus*): **near-perfect**. Every leg segment and both antennae survive; hair is kept.
- #3: body is excellent; the far-side legs and part of the near legs are lost. Use it for body pieces only.
- #11: the main ant is fine; the second ant and the prey have to be masked by hand.
- **Faint ghost residue** shows next to legs in all tests. Always threshold alpha below about 8 % and choke 1 px.
- Run on `original.jpg` (2048 px), not `large`.
- **Recommended rig source:** #1 legs + antennae, combined with #3 body if the shot must read as *P. barbatus* (match the grade). For a queen, use #5 (live) or #18 (specimen).

### B.5 Other sources (not exhausted)
- **Wikimedia Commons:** the API returned 429 (rate limit) from this IP. Retry with a backoff and a proper User-Agent; `tools/commons.py` exists. Check the licence per file.
- **USGS Bee Inventory & Monitoring Lab (Flickr `usgsbiml`):** public-domain focus-stacked insect photos. Mostly bees, with a few ants; *Pogonomyrmex* was not confirmed.
- **iNat:** query `photo_license=cc0,cc-by` (CC BY-NC is not acceptable for a monetised channel). There are 3,060 research-grade *Pogonomyrmex* observations with suitable licences. Search notes such as "queen" or "dealate" with `&q=queen`.

---

## C. Realistic soil and nest cross-section

### C.1 CC0 PBR textures (both sites are CC0: no attribution required, commercial use OK)
**Poly Haven** (`https://polyhaven.com/a/<id>`; files via `https://api.polyhaven.com/files/<id>`):
- `excavated_soil_wall`: **the main one.** A real excavation wall with cracks and sand; this is literally a soil profile. Already in `/opt/nest_tex/`.
- `gravelly_sand`: arid sandy gravel, matches harvester-ant habitat. Already local.
- `red_mud_stones`: compact soil with stones. Already local.
- `red_laterite_soil_stones`: red-brown soil with small stones, good for a lower stratum.
- `cliff_side`: eroded **layered** rock face, a strata reference and deep layer.
- `dry_ground_rocks`, `brown_mud_dry`, `dirt_floor`, `rocky_trail`, `mud_cracked_dry_03`: surface layer and the nest disc (the cleared area around the entrance).
- **Models (CC0):** `root_cluster_01`, `root_cluster_02`, `single_root`, `pine_roots` (roots crossing the section); `namaqualand_stones_01`, `sand_rocks_small_01` (embedded pebbles).

**ambientCG** (`https://ambientcg.com/view?id=<id>`; zip via `https://ambientcg.com/get?file=<id>_4K-JPG.zip`):
- `Ground048`: dark humus or topsoil.
- `Ground104`: crumbly, granular earth with visible layering. Good for the section wall.
- `Ground103`, `Ground109`, `Ground066`: brown dirt variants for strata.
- `Ground082S`: soil with organic debris, for the top 5 cm.
- `Ground054`: sand.
- `Gravel022`: pebbles, for a gravel lens.

### C.2 Building it in Blender 4.5 (installed), CPU-friendly
- **Geometry:**
  - The soil block is a box sliced by a plane at the camera.
  - Build the nest as a mesh: shafts are curves with a bevel (about 1 cm, helical near the top); chambers are flattened, lobed blobs (a metaball or a displaced, scaled sphere).
  - Subtract the nest with a **Boolean** modifier (Exact), or the Geometry Nodes *Mesh Boolean* node.
  - Then add **displacement** (Subdivision Surface + Displace with a noise texture, or the texture's height map) so the cavity edges are irregular.
- **Material:**
  - Mix 3–5 textures by Z height with a noisy, wavy mask to make the strata: a darker humus top 5–15 cm, lighter sandy middle layers, a redder clay or caliche lower layer, and an occasional gravel lens.
  - Cavity interiors: same soil, slightly darker and smoother (compacted by ants), plus AO darkening.
- **Detail:**
  - Scatter rootlets (the root models, or thin curves) and pebbles across the cut face with Geometry Nodes *Distribute Points on Faces* plus *Instance on Points*.
  - Put a few seeds in the upper chambers, which hold the seed caches.
- **Light:**
  - **One key light from the side or top** (an Area light, large and soft) at a grazing angle across the cut face, so grain and pebbles cast micro-shadows.
  - Fill at about 1/8 of the key.
  - Cavities must fall into real soft shadow. Optionally add a faint warm bounce inside them.
- **Camera:** a long lens (85–135 mm equivalent) or orthographic for the diagram feel. Add slight depth of field (f/5.6-equivalent) on close shots. Optional faint volumetric dust (Volume Scatter, density about 0.002) only in close-ups.
- **Render:**
  - Cycles CPU at 128–256 samples with OpenImageDenoise. A 1080p still is minutes on 4 cores.
  - **Render stills or large plates (for example 4K) and do camera moves, zooms and parallax in Remotion.** Do not render long animations here.
  - Render separate passes as layers (soil, nest interior, ants, dust) so Remotion can composite the parallax.
- **Free add-ons and techniques:** built-in *Import Images as Planes*; built-in *Node Wrangler* (Ctrl+Shift+T loads a whole PBR set); Geometry Nodes for the Boolean and scatter. No paid add-ons are needed.

### C.3 Scientific reference: harvester-ant nest structure
Source: Tschinkel 2004, *J Insect Sci* 4:21, PMC528881. Copyright stays with the author, so use it as a **reference only**; do not reuse the figures without permission.
- Nests are built from 2 units: **descending shafts** and **flat, horizontal chambers**.
- Mature *P. badius* colonies are usually **2.5–3.0 m deep** (deepest 3.06 m). Incipient nests are about 30–50 cm.
- **Shafts:**
  - They form helices 4–6 cm across, with a diameter a bit under 1 cm (up to about 2 cm near the top).
  - They descend at about 15–20° near the surface and about 70° below about 50 cm.
- **Chambers:**
  - Flat floor, height about **1 cm** whatever the size.
  - Small chambers are near-circular; large ones are **multi-lobed**. Upper-third chambers have perimeters 2–7× that of a circle of the same area.
- **Top-heavy:**
  - Average chamber size near the surface is **5–6×** that near the bottom; each tenth of depth has about half the area of the one above.
  - About **half of all chamber area is in the top quarter**.
  - Chambers are spaced 2–4 cm apart near the surface and 20–30 cm apart deeper down.
- **Size:** 5–150 chambers per nest. One large nest had 135 chambers and 12 m of shafts.
- **Contents:** seeds are stored in chambers **40–100 cm** deep; brood and callows are mainly in the **bottom third**.
- Superficial chambers (< 15 cm deep) are modified, shallow-angled shafts and form looping networks in large nests.
- **Reusable cast photo (CC BY 3.0):** Tschinkel 2010, "Methods for casting subterranean ant nests", *J Insect Sci* 10:88, PMC3383426. Fig. 2B is an aluminium cast. Credit "Walter R. Tschinkel, CC BY 3.0".
- Shows like this must keep the on-screen label "Illustrative reconstruction" (as decided in PRODUCTION_LOG).

### C.4 What makes a section read as real, and what reads as AI or vector
**Real:**
- One clear light direction; grazing light that reveals grain.
- **Soft shadows inside the cavities**: the ceiling of each chamber is darker, the floor catches light.
- **Layered strata** with wavy, uneven boundaries and gradual colour transitions.
- Pebbles of mixed sizes embedded and cut through.
- Rootlets crossing at random angles.
- Fine grain at every scale.
- **Imperfect cavity edges**: crumbly lips, loose grains on chamber floors.
- Chambers flat-floored and lobed, not ovals.
- Shafts thin compared with chambers.
- A **scale cue**: real ants inside, a seed, or a ruler or cm scale on the side.
- The top 1–3 cm is the surface: crater or disc, gravel, plant debris.

**AI or vector tells:**
- Symmetric, tree-like branching.
- Egg-shaped, evenly spaced chambers.
- Uniform tunnel width.
- Clean, smooth outlines with an outline stroke.
- Flat fill with a gradient.
- No shadows in the cavities.
- Repeating texture tiles (break tiling with a noise-rotated mapping or *Texture Coordinate > Object* + noise).
- Glowing rim light.
- Everything equally sharp.
- Too saturated an orange-brown.

**Compositing ants into the section:** ants in a chamber must share its light, so they sit **darker** inside the cavity and get a contact shadow on the chamber floor. Keep them small: 6–9 mm ants in 1 cm-high chambers fill most of the height.

**Real-footage alternative:** formicarium footage. "Ant farm" style sand or soil between glass is the most real option. Use only CC0, CC BY or public-domain clips (NPS gallery, Commons, Pexels/Pixabay with a licence check). Grade them to match the Blender section and inter-cut.

---
**Sources used:**
- iNaturalist API v1 (per-photo licence).
- AntWeb API v3.1 licence block and GBIF occurrence media (CC BY 4.0).
- Poly Haven API and ambientCG API v2 (asset IDs verified on 2026-12-12).
- Tschinkel 2004 (PMC528881) and Tschinkel 2010 (PMC3383426).
- Reinhardt & Blickhan 2014, *J Exp Biol* 217:2358 (grounded running, tripod gait).
- Wahl et al. 2015, *J Comp Physiol A* (Cataglyphis gait transitions).
