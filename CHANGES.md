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
- **Owner's answers (2026-12-17)** recorded in PROFILE-SPEC §9: on-device storage; Depth = genres + needs + "about"; no `fit()` yet; tonight ends 03:00; listed on by default; the payoff wording OK; at most 2 instruments. The spec's fields, profile page, completeness meter, copy and suggested PRs now match.
- **FEATURES.md**: the Profile row says "approved by the owner on 2026-12-17 with these answers".
- **BACKLOG.md**:
  - A new "Profile" section: the weekly grid, the duels, songs, influences, an avatar choice, `fit()`, accounts.
  - **Nickname moderation** (offensive words) under pre-launch decisions, before any shared or backend step.
  - **Richer instrument art (3D) and sounds** for the design phase.

Tests: none run (documents only). The last full run was 68/68 unit and 79/79 sheet e2e.
