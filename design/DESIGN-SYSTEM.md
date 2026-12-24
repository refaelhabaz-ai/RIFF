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

---

# Round 4 candidate: "photo-first" (pending owner choice)

Page: `design/round4-photo-first.html`. It replaces round 3 entirely: no doodles, stickers, tape or hand fonts.

## Principles

- **Coolness comes from three things only:** real photography, restrained type and the quality of the motion.
- **One vivid accent.** Everything else is neutral.
- **Photos are large.** They are either full-bleed or 18 px rounded cards. Text sits on a photo only with a scrim, and only where needed.

## Tokens

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#f5f4f1` | `#0d0d0f` |
| `--surface` | `#ffffff` | `#18181b` |
| `--sunk` | `#ebe9e4` | `#222226` |
| `--line` | `#dedbd4` | `#2e2e33` |
| `--tx` / `--tx2` | `#111112` / `#5c5a55` | `#f3f2ef` / `#a7a49d` |
| `--ac` (accent) | `#5b3cf5` (white text 6.2:1) | `#6c50ff` (white text 5.0:1) |
| `--r-card` / `--r-sheet` | 18 px / 24 px | same |

**Type** (Heebo only):

| Use | Size | Weight |
|---|---|---|
| Headline | 28–32 px, letter-spacing −0.01em | 700 |
| Section | 20–24 px | 700 |
| Body | 16 px | 400 |
| Meta | 13–15 px | 600 |

Hierarchy comes from contrast in size and weight, never from big, heavy blocks.

## Layout rules

- **Primary button:** pinned in the thumb zone (dock), 56 px high, with a 16 px radius. One per screen.
- **Progress:** a sticky top bar with back, a 4 px bar and an "n/T" count, where T = 4 + the number of instruments. The bar fills from the right, for RTL.
- **Instrument choice:** two columns with varied crop heights. Selected = a 3 px accent ring inside a 2 px white hairline, plus a check badge. Instruments without a photo yet become 44 px pills with the same checkbox semantics.
- **Level questions:** three full-width rows with radio semantics and a level meter of 3 rising bars. The descriptions are per instrument.
- **Bottom sheet:** for the one-tap "פנויים לנגן הערב?" after finishing.
- **Profile:**
  - a 190 px cover with parallax;
  - a 92 px avatar that gets an accent ring while "available tonight" is on;
  - stats, bio, instrument chips with their levels, and a switch row;
  - sticky tabs with a sliding indicator;
  - a 3-column 9:16 grid with 2 px gaps.

## Motion

All motion uses transform and opacity only, at 500 ms or less. `prefers-reduced-motion` and the page toggle remove it.

| Name | Spec |
|---|---|
| Press | scale .97 in 120 ms, release with spring `cubic-bezier(.34,1.4,.64,1)` over 280 ms |
| Shared element | FLIP of the chosen instrument photo into the next step's header, 440 ms `cubic-bezier(.22,1,.36,1)`, then a 160 ms crossfade |
| Photo reveal | a blurred 16 px placeholder sits under the image; the image fades in over 460 ms, staggered 60 ms |
| Progress | `scaleX` over 460 ms; the step count pops (scale 1.35) when the total changes |
| Parallax | the cover moves at 0.35× scroll; the hero moves up to 10 px with the pointer |
| Skeleton | a shimmer bar on 9:16 thumbnails until they load |
| Sheet | `translateY` from 105% over 460 ms |

## Component mapping (for Phase A, after a choice)

- **PhotoChoiceCard:** the instrument card with `role="checkbox"`.
- **LevelList:** a radiogroup with arrow keys and roving tabindex.
- **StepHeader:** back, bar and count.
- **BottomSheet:** a dialog.
- **ProfileHeader**, **Tabs**, **VideoThumb** (9:16, "דמו" label, play count, skeleton).
- **FeedCard:** full-bleed video, search pill, action rail with the accent "ג׳אם?", bottom nav.

---

# Round 5: "red and black", keeping what makes RIFF special (pending approval)

Page: `design/round5-red-black.html`. This is the candidate for the RIFF-code base.

**Owner's rule:** keep the special parts and redesign them; never replace them with generic patterns.

- **Mood:** dark, young and modern rock, with the energy of a live show. Not gloomy.
- **Atmosphere:**
  - a soft spotlight from above;
  - faint instrument outlines at 5%;
  - fire and embers used only at moments of payoff (the opening, the poster, the streak).

## Kept, redesigned

| Special part | Before | Round 5 |
|---|---|---|
| Opening | the logo full width on white, about 3.5 s | a spark drops from the "I" (the guitar neck); a fire line spreads under RIFF and lights the letters; the line then opens the screen. About 1.6 s, cold start only |
| Illustrated nav (spotlight, map, drum, chord book, backstage pass) | the same icons in a light bar | the same team icons on black; inactive ones dimmed; the active one lifts and stands in a red floor glow and a stage-light cone; a hop when tapped |
| Spinning instrument (24-frame sprite, drag with inertia) | in a popup | on a lit podium with a red floor; swaps with a spring |
| Profile-building controls | a knob, a gauge, a fader and light switches | an amp GAIN knob with LEDs (grade); a VU meter for the level per instrument; a mixer fader with a level meter (hours a week); a pedalboard of stomp switches (free evenings) |
| The translucent bear | in the signup | kept as the signup companion: its red core glows on black |
| The poster at the end | on a beige wall | a gig poster that drops in on a cable, swings and settles, with a light sweep and a burst of red and white picks. It then becomes the profile header, with marquee bulbs that chase when "free tonight" is on |

## Tokens

| Token | Value |
|---|---|
| `--bg` / `--s1` / `--s2` / `--line` | `#0B0B0C` / `#161618` / `#212124` / `#2E2E32` |
| `--tx` / `--tx2` / `--tx3` | `#F5F3F0` / `#A8A4A0` / `#77736F` |
| `--red` | `#D9202A` (white on it 5.0:1); `--red-tx` `#FF5257` (6.2:1 on bg); `--red-press` `#B51A22` |
| fire | `#FFD27A` → `#FF7A2E` → `--red`, for fire moments only |
| radii | 12 / 18 / 24 px, pills 999 px |

## Rules

- **One primary action per screen,** in full red.
- **Full screens with back,** no popups.
- **Honest progress:** the bar counts real steps, and a second instrument adds a step.
- **Accessible controls:**
  - every custom control is a real `slider`, `radio`, `checkbox` or `switch`, with arrow keys and value text;
  - targets are at least 44 px;
  - reduced motion turns every animation off.
- **Piki:** learn and empty states only. The bear is the signup companion.

## Learn: tabs at the top (מסלול · שירים · תרגול)

- **The tab bar:**
  - a dark pill sits at the top of the learn screen, with a white knob that slides to the chosen tab on a spring;
  - targets are 44 px and arrow keys move between tabs;
  - while another tab is open, the 3D world pauses and stops rendering.
- **מסלול (Path):** the 3D world below.
- **שירים (Songs):** built like RIFF-code, in our colours:
  - a greeting and the instrument chip, then search;
  - a "continue where you stopped" card with a cover, the step and a progress bar;
  - the song of the day as a big cover card;
  - shelves: easy to start (up to 4 chords), the weekly RIFF chart with big outlined numbers, Hebrew songs, and classics;
  - every song shows its chords as chips;
  - songs are public domain or RIFF originals.
- **תרגול (Practice):** built like RIFF-code:
  - a red card for today's workout, with Piki on guitar;
  - a grid of more workouts: song practice, smart review, a minute of chord changes, rhythm trainer, ear training;
  - tools: tuner, a working metronome, chord library.

## Learn: a 3D world (the מסלול tab)

It is built with three.js and the team's own 3D models (Piki, rock-star Piki, the small stage, the treasure chest).

- **World map:**
  - floating round stages climb into fog under a night sky, over a faint red stage grid;
  - done stages are red, with warm LEDs and a red halo; the current one is white and pulsing; locked ones are dark;
  - the path between stages is a line of ember dots, orange where already travelled.
- **The world opens (on entering the tab):**
  - the camera dives from a wide shot to Piki;
  - the stages rise out of the dark in a wave of light, and the rooms switch on;
  - Piki drops from above onto the stage;
  - energy pulses run along the travelled path, and a white light shows the next step;
  - at the edge of the known world there is mist with a red glow, which pulls back at every step forward while the new stages rise;
  - the camera glances at a room when it is reached, and drifts slightly all the time;
  - the stages float gently.
- **Piki:**
  - stands on the current stage, breathing, swaying and turning toward the camera, under a soft spotlight;
  - jumps to the next stage with anticipation squash, a full spin in the air, a landing squash and a spark burst;
  - the camera follows.
- **Venues:**
  - each milestone has a detailed miniature room built in code, with real materials: the rehearsal room has acoustic foam, the garage corrugated metal, a raised roll-up door, a concrete floor, a workbench and string lights, the café a brick wall, the club black walls with red strips and a truss, and the festival a big truss with amp stacks on both sides;
  - each room has an amp with a grille and a gold panel, a drum kit with a RIFF drum head, a mic stand and a monitor wedge;
  - the AI stage model is no longer used, with a 3D neon sign that is off until reached, then flickers on with beams and a red light;
  - the festival is a big stage at the end.
- **Treasure chest:** bobs on its stage; when Piki lands there it spins up, shrinks away and bursts into gold.
- **Interaction:**
  - drag (or the wheel) to travel through the world, and tap a stage to open the lesson card;
  - the card shows the next step, done (repeat) or locked (what unlocks it);
  - "חזרה לפיקי" appears when you wander;
  - a hidden list of steps gives keyboard and screen-reader access;
  - reduced motion switches the hops to instant moves and stops idle motion and particles.
- **Step complete:** a serious stage moment, with no confetti or chest.
  - **3D:**
    - the camera pulls back slowly from a low close-up of Piki in a red backlight;
    - a hard top spot comes on;
    - Piki jumps and lands on the hit;
    - two spark fountains fire at the front corners of the stage, and the side washes open.
  - **Results card (lower half):**
    - a check that draws itself;
    - accuracy, BPM and playing time count up;
    - the XP bar fills toward the next level;
    - the streak goes up by one day;
    - the next step's lock opens;
    - one primary action: "לתחנה הבאה".
- **Song route (screen 12):** unchanged. It is the practice screen with the strum lane in tempo.

**Before production:**

- compress the models (Draco or meshopt meshes, KTX2 textures);
- lazy-load the learn 3D chunk (three.js is about 170 KB gzip);
- cap the pixel ratio on weak phones and show a static fallback when WebGL is missing.
