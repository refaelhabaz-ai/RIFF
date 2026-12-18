# CHANGES — Profile redesign, PR 1: design foundation + keyboard-only focus rings

**What you will see**
- **No more red boxes after a tap.** Focus rings show only when someone uses the keyboard (Tab, arrows), and then in dark ink rather than red. A tap or click never leaves one. Question headings that receive focus for screen readers never show one.
- Everything else looks the same: this PR lays groundwork only.

**Foundation (for the redesign, used once the owner picks an art direction)**
- `src/tokens.css`:
  - a 4-step type scale (display 28, title 20, body 16, small 13);
  - a 48 px space step;
  - motion durations and easings;
  - reduced motion shortens movement to a short fade.
- `src/motion.js`: `play()` runs an animation once with a motion token. Under reduced motion it plays only the fade, at most 150 ms, or nothing. Also `stepFrames()` for RTL screen slides.
- `src/inputModality.js`: sets `<html data-input="pointer|keyboard">` for the whole app. It replaces the old trick that worked only for the filters.

**Spec**
- PROFILE-REDESIGN-SPEC.md is approved, with these changes:
  - research and art direction come first, and the instrument drawings wait for the chosen direction;
  - progress shows the real total (one level screen per instrument).
- The profile budget is now 35 KB.

**Checks** (all passed)
- Unit tests: 99/99.
- Map e2e: 38/38 served, 36/36 standalone.
- Sheet e2e: 90/90 served, 79/79 standalone.
- Profile e2e: 54/54 served and standalone (+4 focus-ring checks).
- Budget: shell 71.1 KB (+0.4) of 72, map 317.4 of 350, profile 18.5 of 35.
