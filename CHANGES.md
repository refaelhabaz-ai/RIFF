# CHANGES — Profile build PR 1: the data model (no screens yet)

Nothing visible changes. This lays the ground for the Card flow (PROFILE-SPEC §1, §3–§5).

## New
- **`shared/profile.js`**: the profile as pure data.
  - `cleanProfile` keeps an **allow-list** of fields, so a position, an age, a school or an address can never be stored. It names the missing Card fields.
  - Nickname rules: 2–20 characters; no phone number, @handle, email or link.
  - Levels (beginner / mid / advanced → the existing Hebrew words) and lookingFor `jam | band | players`.
  - `tonightEnds(now)`: the next **03:00 in Israel**, correct in winter and summer time. `isTonight` checks it.
  - `asPerson(profile)`: the profile in the same shape the map and list already use (`id: 'me'`, `self: true`, neighbourhood level at most). It returns nothing when the profile is not listed.
  - Depth holds only what the owner approved: `genres`, `needs` and `about` (one of 3 prompts with a 1–80 character answer; contact details are refused). No weekly grid, duels or songs.
  - `completeness`: basic (the Card) / good (+ genres, + needs for "players") / great (+ "about").
- **`src/profile/store.js`**: `ProfileStore` (option A, on the device only).
  - `load`, `save` and `remove`, plus a draft that expires after 7 days.
  - The area is read from and written to `riff-area` only, so there is one "my area".
  - Delete removes the profile, the draft and the sound choice, and keeps `riff-area` and the 3D choice.
  - When storage is refused (private mode) it reports the failure instead of crashing.

## Changed
- **One person can have up to 2 instruments** (`instruments[]`).
  - The instrument filter, the pill icons (`topInstruments`) and the row line all read them through `instrumentsOf`, which also accepts old one-instrument records.
  - The row line joins two instruments as "בס ושירה". The new lookingFor value `players` reads "מחפש/ת נגנים ללהקה".
- **Fixtures:** `instrument` → `instruments: [..]`, and **`age` removed** (we don't collect age).
  - `scripts/gen-fixtures.mjs` regenerates the same file byte for byte (the age draw is kept, so nothing else moves).
- The instrument list now lives in one place (`shared/profile.js`).

## Tested
- `npm test`: **86/86**. 18 are new: the profile model, the store, "about", and the instrument filter with two instruments.
- Served build: map e2e **38/38**, sheet e2e **90/90**, no regressions (run before the "about" change, which touches only `shared/profile.js`, which no screen uses yet).
- Budget: shell **70.3 KB** gzip (≤ 72), map chunk **312.3 KB** (≤ 350). Both are unchanged.
- No standalone build: this PR has no screens. It comes with the Card flow.
