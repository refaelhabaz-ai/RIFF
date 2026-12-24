# CHANGES: the RIFF-code audit and design round 5, "red and black" (docs and design only, no app code)

## What's new

- **`RIFF-CODE-AUDIT.md`:**
  - a full review of the new code against the old one;
  - what is worth bringing back from the old app;
  - your decisions from 24.12.
- **`design/round5-red-black.html`:** the red and black design language. Following your feedback, it keeps everything special and redesigns it instead of replacing it.
  - **Opening:** a spark drops from the "I", and a fire line spreads under RIFF, lights the letters and opens the app. About 1.6 s.
  - **Illustrated nav bar:** the same icons. The active tab stands in a red spotlight, and the icon hops when tapped.
  - **Building the profile:**
    - the instrument spins in a drag on a lit stage;
    - the level is a VU meter;
    - the grade is an amp knob;
    - the hours are a mixer fader;
    - the evenings are a pedalboard;
    - the bear stays as the companion.
  - **Poster:** it drops in on a cable and swings, with red picks flying. It then becomes the profile header, with stage-sign bulbs when "free tonight" is on.
  - **Feed and map:** on the new design.
  - **Learn tabs:** מסלול · שירים · תרגול, with a sliding knob. Songs and practice are built like RIFF-code (cover shelves, song of the day, weekly chart; today's workout, workouts grid, tools), in our colours.
  - **The path opens like a new world:** a camera dive, stages that rise in a wave, Piki dropping in, energy along the path, and mist at the edge that pulls back with every step.
  - **Step complete, done seriously:** a stage moment with spark fountains and a results card (accuracy, BPM, time, XP toward the next level, streak, the next step unlocking).
  - **Learn, a real 3D world (three.js and the team's models):**
    - floating stages in a night sky, with the 3D Piki jumping between them in a flip and sparks;
    - detailed venue miniatures built in code (foam, corrugated metal, brick, a truss; amp, drums, mic), with neon signs and light beams that switch on when reached;
    - a treasure chest that Piki collects;
    - drag to travel, and tap a stage to open a lesson card;

## Signup research

- `SIGNUP-COMPARISON.md` and `design/signup-compare.jpg`: RIFF-code compared with ours, screen by screen.

- **Signup research:** `design/SIGNUP-COMPARISON.md` compares RIFF-code's signup with the dark design: what is missing, what is weaker, a recommended merged flow and 3 open questions.

## Checks

- **The page:** no errors; fits a 390 px phone; every control is at least 44 px and works from the keyboard. No gender slashes.
- **Contrast:** white on red 5.0:1, and red text on black 6.2:1.
- **The 3D:** no errors in Chromium (WebGL); keyboard access through a list of the steps.
- **Tests:** unit 99/99, map e2e and sheet e2e pass. Budget 71.1 / 317.4 / 18.5 KB.
