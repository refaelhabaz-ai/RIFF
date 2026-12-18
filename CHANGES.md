# CHANGES: art direction round 3, "מחברת של חדר חזרות" (design/ only, no app code)

**Open:** `design/round3-sketchbook.html`. It is standalone and works offline: 74 KB of page plus 65 KB of embedded fonts, with no libraries.

**What it is:**
- **Look:** light. Warm paper, ink, one hot red-orange, one sky blue, a yellow highlighter.
- **Illustration:** one hand-drawn line style (an SVG doodle kit with a "wobble" filter), with flat fills offset from the line like a risograph.
- **Paper craft:** stickers and tape tilted 2–4°.
- **Type:** Heebo for the interface. Gveret Levin (OFL) for small annotations only.
- **Style tile** at the top: palette, type, the full doodle kit (22 doodles), stickers and tape, and 3 motion demos.

**The 5 screens:**
1. **Drum level:** a drawn mixer fader instead of three boxes. The knob slides to the chosen answer, a drawn underline appears, sparks pop (more for a higher level), and the drums in the background "get hit". Radio semantics and arrow keys are kept.
2. **Instruments:** 8 doodle stickers. Picking one stamps a red loop with a check and wiggles the sticker. A third pick is refused gently, with a hand-written hint. The step count goes from 5 to 6 live, and a new dot pops in.
3. **Finish:** a taped polaroid on a yellow blob, note confetti once, and the "באוויר!" arrow. "כן, הערב" lights the bulb and stamps "הערב!".
4. **Profile:**
   - a drawn story ring and instrument sticker-badges with level dots;
   - tabs with a self-drawing underline;
   - colourful 9:16 doodle thumbnails marked "דמו";
   - an illustrated empty state.
5. **Feed (mock):**
   - the video stays dark;
   - the chrome is in the sketchbook language: a search "note", hand-drawn icons, a taped "ג׳אם?" sticker, and torn-paper nav.

**Checks:**
- No errors. Fits 390 px. Every control is 44 px or more.
- No gender slashes and no "כרטיס".
- Reduced motion: a page toggle plus the system setting.
- Unit tests 99/99; budget unchanged.

**Self-critique (one pass, then fixed):**
- **Found and fixed:**
  - the feed layout was broken (the action rail sat over the search);
  - the fader ticks didn't line up with the answers;
  - the stamp showed as an empty grey circle;
  - the thumbnail captions were invisible (a CSS name clash);
  - the answer descriptions were in the hand font, so they moved to Heebo for readability.
- **Hand-made or templated?** Mostly hand-made in feel: wobble, offset fills, tape, tilts. But the doodles are simple, near-geometric shapes, so up close they read as "a tidy icon set with a wobble" more than an illustrator's hand.
- **Boring or editorial?** No: light, playful, varied rhythm between screens.
- **Would a 15-year-old find it cool?** Probably fun. The risk is that it tips toward "kids' app": stickers and pastel blue need the rock edge from real illustration and humour.
- **UX clear in 2 seconds?** Yes: one question, one primary button, and the progress is always honest.
- **AI tells?**
  - no glow, gradients-as-decoration or glass;
  - the instrument stickers still sit on a regular 2-column grid (softened with tilts, offsets and varied widths);
  - the polaroid scene is fairly centred and symmetric.

**Where it falls short of the mood references, and what a human illustrator would add:**
- **Characters:** band characters with personality (none here; I chose no people over weak people).
- **Humour:** illustrations with jokes, like the astronaut drummer or the Vitruvian guitarist.
- **Line and print:** real line-weight variation, screen-print grain and halftone inside the colour fields, and misregistration on large areas.
- **Lettering:** hand-lettered Hebrew headings for 2–3 hero moments.
- **The doodle kit:** a consistent redraw of all 8 instruments with more character. The kit here is a working placeholder of the language, not final art.
