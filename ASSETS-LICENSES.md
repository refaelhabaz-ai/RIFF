# Assets and licenses

Every image, icon, font or sound in the repo is listed here with its license. Nothing goes in without a license that allows commercial use.

## Photos

| File(s) | Source | Author | License | Changes |
|---|---|---|---|---|
| `design/assets/start.webp`, `design/assets/finish.webp`, `design/assets/empty.webp` | [Wikimedia Commons: "A well-equipped drum set featuring a bass drum, snare, and cymbals sits in a cozy rehearsal studio"](https://commons.wikimedia.org/wiki/File:A_well-equipped_drum_set_featuring_a_bass_drum,_snare,_and_cymbals_sits_in_a_cozy_rehearsal_studio.jpg) | Shixart1985 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) (commercial use and changes allowed, with credit) | Cropped (three crops), converted to a duotone (orange on near-black) and to WebP |

- **Content:** the photo shows instruments only, with no people.
- **Credit:** must appear wherever these images ship, for example an "about / credits" screen: "Drum set photo: Shixart1985, CC BY 2.0, cropped and recoloured".
- **License check:** done through the Wikimedia Commons API (`LicenseShortName`, `Artist`) on 2026-12-18.

### Round 4 photos (owner-supplied, source pending)

The owner downloaded these 10 photos from Unsplash or Pexels. Both licenses allow free commercial use, with no credit required. **The URL and photographer of each photo are not known yet.** They are used only on the design page (`design/round4-photo-first.html`). **None may ship in the app until each source is confirmed and recorded in this table.**

| Original file | Content | Derived files in `design/assets/round4/` | Source URL | Photographer | License |
|---|---|---|---|---|---|
| 01-guitars-wall | classical guitars on a wall | `guitar.webp` | pending | pending | Unsplash or Pexels (to confirm) |
| 02-acoustic-guitar-hand | hand playing acoustic guitar | `cover.webp`, `t9.webp` | pending | pending | Unsplash or Pexels (to confirm) |
| 03-guitar-stage-drummer-purple | guitar on stage, drummer blurred | `hero.webp`, `t2.webp` | pending | pending | Unsplash or Pexels (to confirm) |
| 04-keys-hands-band-blur | hands on keys, band blurred | `feed.webp`, `t4.webp` | pending | pending | Unsplash or Pexels (to confirm) |
| 05-keys-woman-stage | hands on keyboard, blue curtain | `keys.webp`, `t8.webp` | pending | pending | Unsplash or Pexels (to confirm) |
| 06-drums-teal-stage | drum kit in stage light | `drums.webp`, `t1.webp` (also the avatar) | pending | pending | Unsplash or Pexels (to confirm) |
| 07-drums-closeup-sticks | drums close-up with sticks | `drums-wide.webp`, `t3.webp` | pending | pending | Unsplash or Pexels (to confirm) |
| 08-electric-guitar-drumsticks | electric guitar and sticks, faces cropped | `finish.webp`, `t7.webp` | pending | pending | Unsplash or Pexels (to confirm) |
| 09-bass-red-lights | bassist in red light | `bass.webp`, `t5.webp` | pending | pending | Unsplash or Pexels (to confirm) |
| 10-concert-bw-crowd | black-and-white crowd silhouette | `crowd.webp` (unused for now), `t6.webp` | pending | pending | Unsplash or Pexels (to confirm) |

- **Changes:** the source files were screen captures. White margins and rounded corners were trimmed automatically, then each photo was cropped. All share one grade: red +4%, blue −5%, contrast ×1.08, saturation ×1.04. They are WebP at quality 70 (thumbnails at 62), each with a 16 px blur-up placeholder.
- **Grain:** a fine-grain overlay is added in CSS on the page, generated with SVG `feTurbulence`. It is our own and is not stored as a file.
- **People:** no recognisable faces are used as avatars.
- **Still to source:** voice or microphone, violin, trumpet and saxophone.
- **Mood images:** the owner's Pinterest mood images are unlicensed and were not visible to me in this round. They are not stored, embedded or traced.

## Team assets from RIFF-code (owner-supplied)

| Asset | Used in | Source | Notes |
|---|---|---|---|
| RIFF logo (the "I" is a guitar neck) | `design/round5-red-black.html` (loading screen) | `RIFF-code/site/home/su/art/logo.svg`, the team's own logo | Embedded as one SVG path, unchanged |
| Illustrated nav icons (spotlight, map, drum, chord book, backstage pass) | `design/round5-red-black.html` (bottom nav) | `RIFF-code/site/app/art.js` (`RiffArt.nav-*`), the team's own art | Unchanged 96 px WebP |
| Spinning instruments (24-frame sprites and stills: guitar, drums, bass, keys, mic) | `design/round5-red-black.html` (signup, poster, map pins) | `RIFF-code/site/home/su/art/spin/`, the team's own art | Downscaled to 1200 px wide |
| The translucent bear (knob, mixer, tune, drums) | `design/round5-red-black.html` (signup companion) | `RIFF-code/site/home/su/art/freetime/`, the team's own art | Resized to 240 px |
| 3D models: Piki, rock-star Piki (sunglasses), the treasure chest (GLB); the venues are built in code with drawn textures | `design/round5-red-black.html` (learn world and encore) | `RIFF-code/site/home/piki/piki-model.js` and `RIFF-code/site/app/models.js`, the team's own models | Embedded unchanged; compress before production |
| Song covers (11), practice icons (note, amp, drums, microphone, metronome, chord), Piki on guitar, Piki pointing, guitar tuner | `design/round5-red-black.html` (songs and practice tabs) | `RIFF-code/site/home/covers/` and `RIFF-code/site/app/art.js`, the team's own | Resized to 300 px (covers) and 128 px (icons). The songs are public domain or RIFF originals. |
| Signup screenshots (RIFF-code and our dark design) | `design/signup-compare/*.jpg` | Screenshots of the team's own RIFF-code app and of `design/round5-red-black.html` | For the comparison document only |
| three.js r187 | `design/round5-red-black.html` (3D rendering) | npm `three`, MIT licence | Bundled and minified |
| Piki (the red guitar-pick mascot) | `design/round5-red-black.html` (learn screen only) | `RIFF-code/site/home/su/art/piki-guitar.webp`, the team's own mascot | Resized to 220 px WebP. Per the owner's decision, used only in learn and empty states |

These were drawn here in SVG and CSS:

- the background outlines (a fretboard and a speaker cone);
- the line icons;
- the fire;
- the knob, the meter, the fader and the pedals;
- the poster layout.

## Generated by us (no third-party rights)

| File | What |
|---|---|
| `design/assets/grain.webp` | 128 px film-grain noise tile, generated procedurally (Pillow `effect_noise`) |

## Fonts

| Font | Use | License |
|---|---|---|
| Heebo | App and design pages (round 4 uses Heebo only) | SIL Open Font License 1.1 |
| Karantina, Secular One | Round-1 art-direction page only (`design/art-directions.html`) | SIL Open Font License 1.1 (checked in google/fonts METADATA) |
| Gveret Levin (AlefAlefAlef) | Round-3 page, annotations only (`design/round3-sketchbook.html`); Hebrew subset + a digits/punctuation subset, embedded | SIL Open Font License 1.1 (checked in google/fonts `ofl/gveretlevin/METADATA.pb`, 2026-12-18); all 27 Hebrew letters present |

## Round 3 doodles

The doodle kit in `design/round3-sketchbook.html` was drawn here as SVG paths: 8 instruments, music marks, UI icons, tape, stickers, the paper texture and the wobble filter. No third-party art. The owner's mood images (Pinterest, not licensed) were used as mood only: they are not stored, embedded or traced. No character packs (Open Peeps, Open Doodles) were used.

## Icons

The UI icons in `design/round2-amp.html` (back, close, search, heart, comment, share, the note, and the nav icons) were drawn by us as simple strokes. They are not taken from a set.

The UI icons in `design/round4-photo-first.html` were also drawn by us as plain strokes: check, back, search, heart, comment, share, home, map, plus, user, message and play. No set was used and no brand marks were copied.
