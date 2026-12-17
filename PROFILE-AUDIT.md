# PROFILE-AUDIT — Feature 2: Profile & sign-up (phase 1a)

The input was `PROFILE-RESEARCH.md`, read as requirements and ideas. The old app is not in this repo and was not consulted. This audit covers only what is in `riff-core` on `dev` today.

## 1. What exists that the feature touches

| Piece | Where | State | Keep / change |
|---|---|---|---|
| **"My area"** | `src/sheet/useMyArea.js` | localStorage `riff-area` holds one neighbourhood or town id, never a position. It migrates the old `riff-town`. `chosen` is false while on the Beer Sheva default. | **Keep as the single source of truth for the profile's area.** The profile must not keep a second copy. |
| **Area picker** | `src/sheet/Filters.jsx` (area chip) | Town → neighbourhood choice, focus returns to the chip, saved on the device. | Reuse it in the Card's "where" step. It is currently embedded in the filter row and needs to become a standalone component. |
| **On-device location** | `src/sheet/LocationButton.jsx`, `shared/where.js`, `src/sheet/secure.js` | One reading on tap, turned on the device into an area id; coordinates are dropped at once. Non-https pages are blocked before asking. | Reuse as is, as the second option of the "where" step. |
| **People fixtures** | `fixtures/people.json` (40), `src/data.js` (2,000 generated) | Fields: `id, name, age, instrument` (one string), `level` (מתחיל/ה · ממשיך/ה · מתקדם/ת), `genres[], lookingFor` ('jam', 'band' or null), `town, neighborhood, availableTonight` (bool), `synthetic`. There are no coordinates. | `age` (14–18) is in the fixtures but **no screen uses it**, so it should be removed. `instrument` must become a list of up to 2. `lookingFor` gains 'players'. |
| **Bands fixtures** | `fixtures/bands.json` | `lookingFor` is a list of instruments, `members` is a count, and there is no owner. | Not touched. "A player for my band" works on the person record until a band feature exists. |
| **Person card / rows** | `src/sheet/Cards.jsx`, `Rows.jsx` | Name, "דוגמה", "זמין/ה הערב (נתון לדוגמה)", `levelLine`, place in words. The message button is a stub ("זו הדגמה: לא נשלחה הודעה"). | Make it the **one component** for both "my card" and someone else's card. "Me" never gets "דוגמה". |
| **"להיות הראשון/ה באזור"** | `AreaCard` in `Cards.jsx` | A stub that saves nothing. | It becomes a real entry point into the Card flow. |
| **Available tonight** | People data, chip "זמינים הערב", red dot on pills, sorted first in an area card | A plain boolean with no expiry. | Add an expiry for "me" (`tonightUntil`). Fixtures keep their boolean. |
| **Grouping** | `shared/groups.js` | `MIN_GROUP = 1`. Only areas are drawn; there is never a person feature. `keep` draws my area even when it is empty. | "Me" enters as one more person in my neighbourhood, and the pill count goes up by 1. |
| **"My area" pill** | `src/map/icons.js` (`mine`), `features.js` | Thick outline plus "האזור שלי". | This is the payoff target. |
| **Camera** | `src/sheet/camera.js` `focusOn` | 600 ms, padded for the sheet, 0 ms with reduced motion. | Reuse for the payoff fly. |
| **Toast** | `src/sheet/Toast.jsx` | A thin strip that wraps to two lines and is gone after 5 s. | Reuse for the payoff line. |
| **The "אני" tab** | `src/Shell.jsx`, `tabs.js` | An empty page. | Becomes the profile page, lazy-loaded like גילוי. |
| **Motion** | `src/motion.js` | `reducedMotion()` and a query. There is no animation library and no sound anywhere. | CSS transitions and the Web Animations API are enough. Any sound is synthesized (WebAudio) with no files. |
| **Budget** | `scripts/budget.mjs` | The shell is 70.3 / 72 KB, leaving **1.7 KB of headroom**, so the Card flow cannot live in the shell. The map chunk is 312.3 / 350 KB. | The profile gets its own lazy chunk. |

## 2. Gaps and risks, most important first

1. **On-device storage means only you see yourself.** The goal says "appear on the map as a real participant". With no backend, the payoff is real only on your own phone. The copy and the spec must say so plainly ("this is how you'll appear"). It must never claim that others can see you. *This is the biggest gap between the goal and what this phase can honestly deliver.*
2. **A lone minor can be identified.** `MIN_GROUP = 1` plus a neighbourhood, an instrument and a red "tonight" dot can point to one teenager ("the drummer in נווה נוי is free tonight"). This is harmless while only the device owner sees it, but it **blocks any shared/backend step** until MIN_GROUP for real people is decided (it is already a BACKLOG pre-launch decision).
3. **Schema change: `instrument` becomes `instruments[]`.** The instrument filter (`listing.js:28`), `topInstruments` (`groups.js`) and `levelLine` (`Rows.jsx`) all read one string. Every reader needs the list, or a derived `instrument` (the first one) kept for compatibility. This must be done in one place, with a test.
4. **Two truths for "where I am".** The viewer's area (`riff-area`) and the profile's area must be the same value. Otherwise the pill marked "האזור שלי" and the neighbourhood the person counts in can disagree.
5. **"Tonight" never expires** in the data model. A stored `true` would stay on for days. It needs an absolute `tonightUntil` time and a check against now in one place.
6. **The shell has only 1.7 KB of headroom.** Any eager import of the flow breaks the budget. The sound and animation code also has to be lazy.
7. **Fixtures carry `age`.** It is unused but sits beside a "no real ages" decision. Removing it keeps the synthetic data from modelling a field we will not collect.
8. **There is no analytics path.** Metrics such as time-to-Card and completion per step can only be measured in e2e runs and in an on-device dev counter until there is a backend. Nothing may be sent anywhere.
9. **The area picker is tied to the filter row.** It must be extracted into a component without changing the map's behaviour, which is a closed feature with 79 sheet e2e checks protecting it.
10. **Private mode / storage refused.** `useMyArea` already survives this "for this visit only". The profile must do the same and say so.

## 3. Carried over / dropped from the research
- **Kept:** one decision per screen; a live card that fills in; draft saved across closing; honest progress; deterministic reactions; strict defaults; one profile object, one edit screen, one card component; identity is not a dashboard.
- **Dropped (see the spec, "Where I disagree"):** the musician/business intent screen (only one option exists now); 3D instrument art and recorded sounds (design is deferred and they are heavy); a separate "also sings" toggle (שירה is already an instrument); "N players fit you" counts on synthetic data.
- **To BACKLOG:** clips, links, teacher/band relations, a business intent, profile themes, accounts.
