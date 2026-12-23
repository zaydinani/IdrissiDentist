# Images

Every photo comes from **Pexels** (Pexels License: free for commercial use). We still credit
every image, in `apps/web/assets/credits.json` and `CREDITS`. Every demo photo is
`placeholder: true`, so `build:release` fails until the buyer replaces it. Decisions: D-27 to D-29.

## 1. One model per person (D-27)

| Person              | Shoot                                    | Used in                                                   |
| ------------------- | ---------------------------------------- | --------------------------------------------------------- |
| Dr. Salma Idrissi   | Owner-supplied photo (white coat)        | Hero cut-out, team portrait, "in the room", dentist cards |
| Dr. Youssef Bennani | Pavel Danilyuk                           | Team portrait, "with a plan", orthodontics                |
| Imane               | Cedric Fauntleroy (woman in grey scrubs) | Team portrait, check-ups, fillings, home check-up tile    |
| Khadija             | Pavel Danilyuk (same shoot as Bennani)   | Team portrait, clinic reception                           |

The other photos show no identifiable staff face: a child in the chair, an aligner, empty
rooms, a Tangier door and the before/after smiles.

**Retouching.** The Gaibor scrubs carry a real clinic logo and an embroidered name. The image
script paints both out (`retouch` boxes in `assets/images.json`, filled by diffusion plus a little
grain). The Pavel shots that show the "DEK+" wall logo are cropped so it is out of frame.

## 2. The hero cut-out (D-28)

- Source: Gaibor [37458347](https://www.pexels.com/photo/confident-woman-in-burgundy-uniform-smiling-37458347/),
  flipped so she turns toward the headline. In Arabic the page mirrors her back.
- The background was removed once with the `isnet-general-use` model from rembg (Apache-2.0).
  **Change from the plan:** rembg itself would not install on this machine's Python 3.15, so the
  same model ran through `onnxruntime-node` in a throwaway folder outside the repo. Nothing was
  added to the repo or the app. The cut-out PNG sits in `assets/originals/cutout/`, git-ignored.
- `optimize-images.mjs` then cleans the mask (`softAlpha`):
  - softens the edge;
  - fills the holes the model left inside her (forehead shine, teeth);
  - takes the studio-wall colour out of the hair edge, so no grey halo shows on the dark hero;
  - writes WebP with transparency.
- In the hero she stands **in front of** the arch, at 138 % of its height and aligned to its
  bottom, so her head and shoulders rise over its top edge. A clay-tinted `drop-shadow`, made
  from the accent token, sits under her.

## 3. Slot table

| Where                                                     | File (`public/images/…`)          | Ratio       | Source                                                                                               | Author                |
| --------------------------------------------------------- | --------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------- | --------------------- |
| Home · hero cut-out                                       | `home/hero-salma-idrissi`         | 4:5 (alpha) | owner-supplied (cut-out)                                                                             | Site owner            |
| Home · What we do, check-up                               | `home/check-up`                   | 3:4         | [4269363](https://www.pexels.com/photo/dentist-with-a-patient-4269363/)                              | Cedric Fauntleroy     |
| Home · What we do, orthodontics                           | `home/aligners`                   | 1:1         | [28470229](https://www.pexels.com/photo/person-holding-clear-orthodontic-aligner-28470229/)          | Roberto Junior        |
| Home · Visit us card                                      | `home/waiting-room`               | 4:5         | [6809636](https://www.pexels.com/photo/6809636/)                                                     | Pavel Danilyuk        |
| Care + treatment hero · check-ups                         | `care/check-ups`                  | 3:4         | [4269363](https://www.pexels.com/photo/dentist-with-a-patient-4269363/)                              | Cedric Fauntleroy     |
| Care + treatment hero · fillings                          | `care/fillings`                   | 3:4         | [4269360](https://www.pexels.com/photo/4269360/)                                                     | Cedric Fauntleroy     |
| Care + treatment hero · children                          | `care/children`                   | 3:4         | [7800561](https://www.pexels.com/photo/girl-in-purple-hoodie-sitting-on-blue-chair-7800561/)         | Nadezhda Moryak       |
| Care + treatment hero · orthodontics                      | `care/orthodontics`               | 3:4         | [6812508](https://www.pexels.com/photo/dentist-sitting-by-desk-and-showing-teeth-on-screen-6812508/) | Pavel Danilyuk        |
| Care + treatment hero · crowns & implants                 | `care/crowns-implants`            | 3:4         | [6812461](https://www.pexels.com/photo/empty-dentist-office-6812461/)                                | Pavel Danilyuk        |
| Team portrait, home team list, dentist card · Dr. Idrissi | `team/salma-idrissi`              | 3:4         | owner-supplied (cut-out on sand)                                                                     | Site owner            |
| Team portrait, home team list, dentist card · Dr. Bennani | `team/youssef-bennani`            | 3:4         | owner-supplied                                                                                       | Site owner            |
| Team portrait, home team list · Imane                     | `team/imane`                      | 3:4         | [4269271](https://www.pexels.com/photo/a-receptionist-holding-a-tablet-4269271/)                     | Cedric Fauntleroy     |
| Team portrait, home team list · Khadija                   | `team/khadija`                    | 3:4         | [6812426](https://www.pexels.com/photo/6812426/)                                                     | Pavel Danilyuk        |
| Team · Dr. Idrissi in the room                            | `team/salma-idrissi-explaining`   | 4:5         | owner-supplied (cut-out on sage)                                                                     | Site owner            |
| Team · Dr. Bennani with a plan                            | `team/youssef-bennani-plan`       | 4:5         | owner-supplied                                                                                       | Site owner            |
| First visit · children card                               | `first-visit/child`               | 3:4         | [7800561](https://www.pexels.com/photo/girl-in-purple-hoodie-sitting-on-blue-chair-7800561/)         | Nadezhda Moryak       |
| Clinic · waiting room                                     | `clinic/waiting-room`             | 3:4         | [6809636](https://www.pexels.com/photo/6809636/)                                                     | Pavel Danilyuk        |
| Clinic · treatment room                                   | `clinic/treatment-room`           | 4:3         | [6809642](https://www.pexels.com/photo/dental-clinic-with-white-walls-and-gray-floor-6809642/)       | Pavel Danilyuk        |
| Clinic · reception desk                                   | `clinic/reception`                | 4:3         | [6809656](https://www.pexels.com/photo/6809656/)                                                     | Pavel Danilyuk        |
| Clinic · getting here                                     | `clinic/entrance`                 | 3:4         | [39482498](https://www.pexels.com/photo/traditional-moroccan-arch-doorway-in-tangier-39482498/)      | Elmostafa Farouk      |
| Home before/after · pair 1 before                         | `before-after/front-crown-before` | 4:3         | owner-supplied                                                                                       | Supplied by the owner |
| Home before/after · pair 1 after                          | `before-after/front-crown-after`  | 4:3         | owner-supplied                                                                                       | Supplied by the owner |
| Home before/after · pair 2 before                         | `before-after/veneers-before`     | 4:3         | owner-supplied                                                                                       | Supplied by the owner |
| Home before/after · pair 2 after                          | `before-after/veneers-after`      | 4:3         | owner-supplied                                                                                       | Supplied by the owner |

The before/after slider labels these photos "Demo images, not patient results" and keeps the
"results vary" note.

**Slots from the brief that have no place in the approved page designs (not added):**

- the Emergencies photo (the Pavel series also has no shot of Khadija on the phone);
- the team candid shot: D-29 picked one, but the Team design has no slot for it;
- the three First visit photos: the design has only the children card;
- the home first-visit band: the design has no photo there.

**No photo by design:**

- testimonials, which show initials in a small arch instead;
- Contact, Thank you, 404 and 500;
- the map: a tinted frame plus "Open in Maps" (D-23).

The dashboard doesn't exist yet. Its avatars will reuse the four team portraits.

## 4. One look: the warm grade

`optimize-images.mjs` applies the same grade to every photo, with `sharp`:

1. White balance a little warmer (red ×1.04, blue ×0.95).
2. Saturation −6 %, so the shoots meet in the middle.
3. Softer contrast with a touch of cream in the shadows: values ×0.94, lifted toward the page
   cream `#FBF6EF`.

Before/after examples: `apps/web/screenshots/photos/grade-before-after.jpg` (git-ignored).

## 5. Output and how to rebuild

- WebP at 640/960/1440/1920 (only the widths the crop can fill), quality 80, alpha quality 90.
- `npm run images` rebuilds every photo from `assets/images.json` and the originals in
  `assets/originals/` (git-ignored; download them from the links above). It also writes
  `src/lib/data/media-widths.ts` and `assets/credits.json`. Then `npm run credits` updates
  `CREDITS`.
- `node scripts/optimize-images.mjs <part-of-name>` rebuilds only the matching images.
- Components show photos only through `Media`: a fixed ratio per slot, real alt text, the hero
  with `priority`, the rest lazy.
