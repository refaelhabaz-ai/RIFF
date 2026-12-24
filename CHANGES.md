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
  - **Learn, rebuilt as a "tour":**
    - a winding night road from the rehearsal room to the festival;
    - neon signs that light up at each venue;
    - lessons as picks on the road, and Piki beside the current stop;
    - the song route, with a strumming pattern that lights up in tempo, spinning vinyl, chords and adjustable BPM;
    - an encore screen with stage lights, a crowd and XP.

## Checks

- **The page:** no errors; fits a 390 px phone; every control is at least 44 px and works from the keyboard. No gender slashes.
- **Contrast:** white on red 5.0:1, and red text on black 6.2:1.
- **Tests:** unit 99/99, map e2e and sheet e2e pass. Budget 71.1 / 317.4 / 18.5 KB.
