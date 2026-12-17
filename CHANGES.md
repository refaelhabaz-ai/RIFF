# CHANGES — Feature 2 (Profile & sign-up): audit and spec only

No code changed. Delivery: `PROFILE-AUDIT.md`, `PROFILE-SPEC.md`, this file.

- **PROFILE-AUDIT.md**:
  - What in the repo the profile touches: `riff-area`, the area picker, on-device location, the fixtures, cards, "tonight", the empty אני tab, `motion.js`, the budget.
  - 10 gaps and risks, most important first. The top one: on-device storage means only you see yourself.
- **PROFILE-SPEC.md**:
  - Where I disagree with the research, with reasons (7 points).
  - Card vs Depth fields and which ones feed ranking.
  - The 6-screen flow with motion, sound and reduced-motion behaviour per screen, and the map payoff.
  - Storage: A (on the device) is recommended, with a `ProfileStore` that B replaces later.
  - No age collected, and legal questions listed for a lawyer.
  - Privacy defaults, the profile page, Hebrew copy, accessibility, metrics.
  - 14 Definition of Done items, a test plan and the budget.
  - 7 open questions.
- **FEATURES.md**: a new row, "Profile & sign-up: 1a + 1b awaiting approval".

Tests: none run (documents only). The last full run was 68/68 unit and 79/79 sheet e2e.
