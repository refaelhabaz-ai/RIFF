# RIFF design system: notes (round 2, direction "מגבר", pending owner choice)

These are notes for the code foundation (`src/tokens.css`, `src/motion.js`). Nothing here is wired into the app until the owner picks the direction.

## Principles
- **Colour:** near-black stage, one ink colour, one hot accent (amp orange). Hierarchy comes from size and ink opacity, not weight.
- **Type:** Heebo only. Headlines 24–28 px at 600–700, normal letter-spacing. Body 15–16 px.
- **Boxes:** few. Separate with spacing and 1 px hairlines. At most one raised or filled element per screen, usually the primary action.
- **Graphics only with a job:**
  - **duotone instrument photo crops**, in three places only: the questionnaire start, the finish screen and empty states;
  - **film grain** on photos and video;
  - **LED and equalizer** for state.
  - Everything else stays clean.
- **Motion:** derived from music:
  - the equalizer settles on the chosen level;
  - an LED switches on;
  - entrances are staggered;
  - the background photo moves in slow parallax.
  - Only `transform` and `opacity` animate, at 60 fps. Reduced motion makes changes instant.

## Tokens (proposed)
| Token | Value |
|---|---|
| bg | `#0d0b0a` |
| ink / ink-2 / ink-3 | `#f3ede5` at 100% / 64% / 40% |
| hair | ink at 12% |
| amp / amp-ink | `#ff6a2b` / `#1c0b03` |
| type | h1 600/26, h2 600/20, body 400/16, ui 500/15, small 400/13 |
| motion | ease `(.2,.8,.2,1)`, settle `(.3,1.4,.5,1)`, entrance 500 ms, stagger 45 ms, EQ 700 ms, LED 200/350 ms |
| ratio-video | `9 / 16` |
| rail | 48 px (feed action targets) |

## Components
| Component | Status | Notes |
|---|---|---|
| Steps | for Phase A | honest "שלב N מתוך M", where M = 4 + number of instruments; updates live |
| ChoiceList | for Phase A | hairline rows, radio semantics, EQ meter for levels |
| ChannelGrid | for Phase A | 2-column hairline grid with an LED per item (instrument choice, max 2) |
| LED, EQ meter | for Phase A | the only places the accent appears besides the primary action |
| Tabs | for Phase A | sliding underline, arrow keys |
| PrimaryButton | for Phase A | the one filled element per screen |
| **VideoThumb** | **planned** | 9:16 via `--ratio-video`; caption, view count, "pinned"; placeholder background + grain; one number formatter (1.1K) |
| **FeedCard** | **planned** | full-screen 9:16 video; top and bottom scrims; 48 px action rail; caption up to 3 lines; progress line; fixed layers: video < scrim < text/actions < nav; safe-area insets |
| **SearchField** | **planned** | search by name, translucent over video, 44 px, labelled |

The tokens and components must leave room for the video grid and the feed. Specifically:
- the ratio token;
- scrim tokens;
- the rail size;
- z-layers;
- a single number formatter.

---

# Round 3 candidate: "rehearsal-room sketchbook" (pending owner choice)

Page: `design/round3-sketchbook.html`. It is light, playful and hand-made, and replaces the dark round-2 look if chosen.

## Tokens
| Token | Value | Use |
|---|---|---|
| paper / paper-2 | `#f7f0e3` / `#fffaf1` | background / stickers and raised paper |
| ink / ink-2 | `#1f1b17` / `#5b524a` | text and lines / secondary text |
| hot / hot-text | `#ff4a1c` / `#c4320e` | fills, primary button, stamps / red text (5.3:1 on paper) |
| blue / blue-text | `#4d9de0` / `#1f5f99` | secondary fills / focus ring |
| yellow | `#ffe36e` | highlighter, tape, blobs |
| line | ink at 16% | dashed separators |
| type | Heebo: h1 700/26, body 15–16, small 13. Gveret Levin: annotations only (19–26 px) | the hand face never carries a question or an answer |
| radius | `--r-blob` (uneven corners) | buttons, stickers |
| motion | spring `(.3,1.5,.5,1)`, ease `(.2,.8,.2,1)`; every move ≤ 600 ms | the idle "breathe" is the only loop; it stops under reduced motion |
| paper texture | inline SVG feTurbulence tile | page, phone and nav backgrounds |

## Doodle kit
- **Format:** inline SVG `<symbol>`s, reused with `<use>`.
- **Instruments:** guitar, bass, drums, keys, mic, violin, trumpet, sax.
- **Extras:**
  - music and gear: note, notes, star, spark, amp, headphones, cassette, lightning bolt, bulb, calendar;
  - drawn marks: arrow, underline, loop, check, wobbly dot, story ring, fader track, blob;
  - interface icons: heart, comment, share, search, home, pin, band, book, user, back, close, gear, play.
- **Structure:** each symbol has an optional fill shape (`style="fill:var(--f)"`, offset about 2.5 px like a risograph misregister) and a `g.l` line group in `currentColor` with round caps.
- **Draw-in:** every line gets `pathLength="1"`, so any doodle can draw itself in with `stroke-dashoffset` (`.draw` + `.in` or `.go`).

## Wobble filter
- **`#wob`:** feTurbulence `baseFrequency .045`, 2 octaves, then feDisplacementMap `scale 1.8`. Used for small doodles.
- **`#wob-lg`:** frequency `.02`, scale 4. Used for big background doodles.
- **Why:** the filter makes clean paths look hand-drawn without hand-tuning each one.

## Stickers and tape
- **`.sticker`:** paper-2, 1.5 px ink line, uneven radius, a small paper lift (no glow), and a tilt of ±2–4° via `--rot`.
- **`.tape`:** translucent yellow or blue, with jagged ends from `clip-path`.
- **Stamp:** the loop and check in hot, popping on with a spring.

## Component mapping
- **Steps:** wobbly dots.
- **ChoiceList → fader:** used for levels. The radio semantics are kept, and the fader is decoration.
- **ChannelGrid → sticker grid:** used for instruments.
- **Tabs:** the underline draws itself in.
- **VideoThumb:** coloured paper with a big cropped doodle, a hand caption and "דמו".
- **FeedCard:** the dark video, with chrome in the sketchbook language: a search "note", hand-drawn icons, the "ג׳אם?" sticker and a torn-paper nav.
