# CHANGES — Profile redesign: research + three art directions (no app changes)

**What to open:** `design/art-directions.html`. It is one standalone file that works offline and on a phone.

**Three directions**, each on two screens: the level question for drums (step 2 of 6, two instruments chosen) and the profile header. You can tap the answers and the "פנויים לנגן הערב" switch.
- **א · מגבר:**
  - look: a dark backstage with one amp-orange accent, heavy Heebo, grain and a speaker grille;
  - motion: an equalizer burst that settles at the chosen level, an amp glow on the selected answer;
  - profile: the avatar is a speaker cone that "thumps" when the switch turns on.
- **ב · פוסטר:**
  - look: a gig poster or zine, with paper grain, black ink and one hot pink-red, and Karantina for the headings;
  - motion: a hand-drawn underline, the answer is stamped "זה אני", and the buttons press like print;
  - profile: built like a gig ticket, with a "פנויים הערב" stamp.
- **ג · במה:**
  - look: light and comfortable, with one electric orange, Secular One headings, and Duolingo-style buttons that press down;
  - motion: a waveform that sounds calmer or busier with each level;
  - profile: a signature waveform built from the nickname, and a completeness ring.
- **All three:**
  - instruments shown in type only, with no drawings yet;
  - neutral Hebrew with no gender slashes;
  - tap targets of 44 px or more;
  - reduced motion respected, and a button on the page previews it.

**Research** (inside the page):
- 9 sites opened at phone width on 2026-12-18: Duolingo, SoundCloud, Discord, Splice, Bandcamp, Hinge, Strava, Spotify and the Wilde Weide festival.
- Each one has what it does well and the pattern worth borrowing. Patterns only: nothing was copied.
- Yeyeyeah did not load.

**Instrument visuals:**
- **The three options:** licensed photos (Unsplash/Pexels), an open icon set, or a commissioned set.
- **What was checked:** the licenses and which of our 8 instruments each set actually has. No open set covers all 8.
- **Recommendation:** a commissioned set in the chosen direction. Until then, type only.

**Fonts:** Karantina and Secular One are SIL OFL 1.1, so commercial use is allowed (checked in google/fonts).

**Checks:**
- No app code changed. Unit tests and the budget were re-run (below).
- The page opens with no errors at 1180 px and 390 px (no sideways scroll).
