# Profile redesign — Phase A spec

Status: **approved by the owner on 2026-12-18, with these changes:**
- **(a) Research and art direction come first.** 6–8 high-craft reference sites and apps (patterns only, nothing copied), then 2–3 art directions as a small standalone HTML page, each on two screens: one questionnaire screen and the profile header.
  - The feel: "live, rock, kicking, but comfortable", human-made, not AI-generated. Bold type, one hot accent, controlled texture, expressive motion. Imagery only where it has a job.
  - The owner chooses a direction before the flow is built.
  - The 8 instrument illustrations are **not** drawn until then. §2.5 is replaced by a choice among realistic sources (licensed photos, an open-license icon set, or a commissioned set). Every image or icon must have a license that allows commercial use, recorded in the repo.
- **(b) Honest progress.** The level is one screen per instrument, so the total is 4 + the number of instruments (5 or 6; 5 until a second instrument is picked). The progress always shows the real number, e.g. "שלב 3 מתוך 6".
- **(c) PR 1** (design foundation and keyboard-only focus rings) starts now.
Owner decisions (2026-12-18) this spec follows:
1. Two phases.
   - **Phase A (this spec):** the profile, the questionnaire, the location step and a small reusable design foundation.
   - **Phase B (later):** apply the foundation to the map and the list. The map issues are listed in BACKLOG.
2. **Neutral Hebrew.** Rules:
   - no gender question and no slashes;
   - "פרופיל", never "כרטיס";
   - singers get a proper label.
3. **"Available tonight"** leaves the questionnaire. It becomes a one-tap offer after finishing, and the switch stays on the profile.
4. **Budget.** The profile chunk goes from 20 KB to **35 KB gzip**, with illustrations and animations loaded lazily. Shell (72 KB) and map (350 KB) budgets do not change.
5. The owner may send screenshots of the old profile or of apps they like. If none arrive, work continues without them.

Goals:
- the highest-quality UX, comfort and function;
- real graphics and motion: hand-drawn consistent vector instruments, no heavy libraries, reduced motion respected;
- colour kept minimal: not a priority now;
- level asked **per instrument**, in words that fit the instrument;
- focus rings for the keyboard only.

This supersedes the parts of PROFILE-SPEC.md that it changes:
- §1, the six-screen Card flow;
- §5, the payoff wording;
- the "tonight" screen.

Everything else in PROFILE-SPEC.md still holds: storage on the device only, the privacy allow-list, 03:00 expiry, listed by default, at most 2 instruments, and Depth = genres + needs + about.

---

## 1. Problems this fixes (found in the 2026-12-18 review)

| # | Problem | Where |
|---|---------|-------|
| P1 | "כרטיס" everywhere ("עוד אין לך כרטיס", "עריכת הכרטיס", "הכרטיס: בסיסי") | MePage, EditCard, flow.js, map toast/CTA copy |
| P2 | Level words are written for guitar ("כמה אקורדים"). They are wrong for drums, vocals, violin, trumpet, sax and mostly bass | flow.js `LEVEL_WORDS` |
| P3 | One level for two instruments (guitar advanced and vocals beginner can't be said) | `profile.level` |
| P4 | "על מה את/ה מנגן/ת?" is wrong for singers, and the payoff says "נגן/ית שירה" | CardFlow, `payoffLine` |
| P5 | Nickname chips are odd: "תופים מרמות", "שירה מרמות", and "המתופף/ת" with the slash (it can even be saved with the slash) | `nicknameExamples` |
| P6 | Slashes everywhere, mixed with plural "תופיעו" | all profile copy, `LEVELS` |
| P7 | "פנוי/ה לנגן הערב?" is a status for the moment, not identity, yet it sits in the creation flow | step 6 |
| P8 | "איפה מנגנים?": a small map-style button, then "או לבחור מהרשימה", then two selects defaulting to "כל העיר". Confusing and not touch-friendly | step 4 |
| P9 | "נגנים ללהקה שלי" assumes a band exists | `LOOK_WORDS` |
| P10 | No graphics or motion: plain list buttons, no illustrations, no transitions, no "moment" on finishing | the whole flow |
| P11 | The profile page reads like a settings list: no header or identity, as in TikTok | MePage |
| P12 | Editing is one long form of checkboxes and radios | EditCard |
| P13 | Red focus boxes on headings and the nav tab after a tap or a programmatic focus | `.step h1:focus-visible`, `:focus-visible` in app.css |
| P14 | After finishing, the payoff is a small text strip, and the sheet stays collapsed and clipped | Shell payoff + map |

---

## 2. Design foundation (reusable; Phase B uses it for the map and the list)

The foundation lives in `src/ui/`:
- `tokens.css`
- `motion.js`
- `illustrations/`
- a few components

Every rule here is something the profile screens use. Nothing is speculative.

### 2.1 Type
- Heebo, as now. The scale has 4 steps only:
  - **display** 28/34, weight 800: screen questions and the profile name;
  - **title** 20/26, weight 700;
  - **body** 16/24, weight 400;
  - **small** 13/18, weight 500.
- Tokens: `--rf-font-display|title|body|small`.
- Hebrew line length ≤ 34 characters for questions. No text under 13 px.

### 2.2 Spacing and shape
- 4-px grid. Tokens `--rf-space-1..8` = 4, 8, 12, 16, 20, 24, 32, 48.
- Radii: `--rf-radius-s` 10 (chips), `--rf-radius-m` 16 (tiles, inputs), `--rf-radius-l` 24 (sheets, the profile header).
- One elevation token, `--rf-shadow-1`, for raised tiles. Everything else is flat.

### 2.3 Colour (minimal, not a priority now)
- Keep the existing palette: cream background, ink text, the RIFF red as the single accent.
- Add only two tokens: `--rf-surface` (tile) and `--rf-line` (hairline).
- No new hues. Illustrations use ink + one accent + one muted tone, so colour can be re-themed later in one place.

### 2.4 Controls (`src/ui/`)
| Component | Use | Notes |
|---|---|---|
| `Button` | primary (filled), secondary (outline), quiet (text) | height 52 primary / 44 others; full-width on phone; press state scale .97 |
| `ChoiceTile` | big selectable tile with illustration + label + optional subline | role radio/checkbox; selected = accent border + check badge + small "pop" |
| `Chip` | small toggle (genres, neighbourhoods, nickname ideas) | ≥ 44 px tall hit area |
| `Segmented` | 3-way level choice per instrument | role radiogroup; arrow keys |
| `Sheet` | bottom sheet for editing one section | focus trap, Esc, swipe-down, returns focus |
| `Toggle` | the "tonight" and "listed" switches | role switch |

The existing shared `controls.css` classes are kept for the map and the list until Phase B.

### 2.5 Illustration style (`src/ui/illustrations/`)
- **One consistent set of 8 instrument drawings, hand-drawn as inline SVG:** guitar, bass, drums, keys, microphone (vocals), violin, trumpet, sax.
- Style rules:
  - **Grid:** 96×96 viewBox, 3 px rounded stroke in ink, so every drawing shares one line weight.
  - **Colour:** one accent fill and one muted fill per drawing, from CSS variables.
  - **Perspective:** a slight 3/4 view, the same for all eight.
  - **Detail:** no text and no fine detail below 2 px, so they read at 40 px.
  - **Hidden parts:** each drawing has named parts that can move (strings, drum heads, keys, mic grille, bow, valves). The motion in §2.6 animates these.
- **Small mark:** a 24 px version with a simplified outline, for chips, the profile tags and (in Phase B) the map pins, replacing the current canvas glyph style.
- **Scenes:** two small backdrops: an empty-state stage with a spotlight, and the "you're on the map" finishing scene.
- Loaded lazily, as their own chunk (`illustrations-*.js`), when the questionnaire or profile opens. The first screen shows simple outlines until the chunk arrives; nothing is blocked.

### 2.6 Motion (`src/ui/motion.js`, no library)
CSS transitions and the Web Animations API only.

| Token | Duration / easing | Used for |
|---|---|---|
| `tap` | 120 ms, ease-out | press feedback |
| `select` | 220 ms, spring-like `cubic-bezier(.34,1.56,.64,1)` | tile pick "pop", check badge |
| `step` | 320 ms, `cubic-bezier(.2,.8,.2,1)` | screen-to-screen slide, RTL aware: forward moves leftwards |
| `reveal` | 480 ms, staggered by 40 ms | tiles entering, the profile header |
| `celebrate` | ≤ 1.6 s, once | finishing scene |

Instrument "life" on select, one short loop of ≤ 900 ms, then still:
- strings vibrate;
- a drum head bounces and the sticks hit;
- keys press in sequence;
- mic sound waves;
- the bow moves;
- valves press;
- the sax bell sends notes.

Rules:
- Animate only `transform` and `opacity`.
- Nothing loops forever.
- Nothing blocks input, and the next tap always wins.
- **`prefers-reduced-motion: reduce`:** every movement becomes an instant state change or a ≤ 150 ms fade, and the instrument loops and the celebration are skipped.
- The optional sound (riff-sound, off by default) stays as now: one short tone per instrument on select.

### 2.7 Focus (fixes P13)
- **Keyboard only:** focus rings show only for keyboard use. A global `data-input="pointer|keyboard"` on `<html>` is set by the last input type, extending the existing filters trick to the whole app. Rings show only under `keyboard`.
- **Headings:** headings that receive programmatic focus for screen readers (`tabIndex=-1`) never show a ring.
- **Taps:** the nav tab shows no ring after a tap.
- **Ring style:** one ring, `2px solid ink + 2px offset`, so it is visible on the accent too.

---

## 3. The questionnaire ("יצירת פרופיל"): 5 screens, about 30 seconds

The structure stays the same:
- full screen;
- a thin progress bar with the real total (4 + number of instruments, see (b) at the top) and back "→ חזרה" and "יציאה";
- the sound toggle becomes an icon button labelled "צליל" with aria-pressed (it no longer looks like a label).

The **live profile preview** sits at the top of every screen: a mini version of the real profile header (§5), filling in as answers arrive. It replaces "הכינוי שלך".

Screens slide (`step`); the question heading is focused for screen readers without a visible ring. A draft resumes as today (7 days).

### Screen 1 — "על מה מנגנים?"
- Subline: "אפשר לבחור עד שניים. שירה נחשבת."
- A 2-column grid of 8 `ChoiceTile`s, each with its illustration and the name.
- Selecting plays the instrument's "life" motion and adds the instrument tag to the preview.
- A third pick is refused gently: the tile shakes 2 px and a line appears: "עד שני כלים. אפשר להחליף בלחיצה."
- The primary button "המשך" is enabled after one pick.

### Screen 2 — "מה הרמה?" (per instrument; fixes P2, P3)
- **Changed by (b): one screen per chosen instrument** ("מה הרמה בתופים?"). The blocks described next become one block per screen. Original text, superseded:
- One block per chosen instrument: its small illustration, its name and a 3-way `Segmented` choice.
- Each option has a short label and a one-line example written for that instrument (table below).
- Auto-advance after the last block is answered. With one instrument, the screen holds one block.

Level labels (neutral, replacing `LEVELS` "מתחיל/ה / ממשיך/ה / מתקדם/ת"): **"בהתחלה" · "באמצע הדרך" · "מתקדמים"**.

| Instrument | בהתחלה | באמצע הדרך | מתקדמים |
|---|---|---|---|
| גיטרה | אקורדים ראשונים | שירים שלמים מההתחלה עד הסוף | סולואים, אלתור והופעות |
| בס | קווי בס פשוטים | גרוב יציב לאורך שיר שלם | קווים משלי, אלתור והופעות |
| תופים | קצב בסיסי | שיר שלם עם מעברים | פילים, מקצבים מורכבים והופעות |
| קלידים | מנגינות ואקורדים ראשונים | שירים שלמים בשתי ידיים | עיבודים, אלתור והופעות |
| שירה | שירה לבד, בשביל הכיף | שירים שלמים עם ליווי | הרמוניות, אלתור והופעות |
| כינור | סולמות ומנגינות פשוטות | שירים ויצירות שלמים | אלתור, הרכבים והופעות |
| חצוצרה | צלילים ראשונים וסולמות | מנגינות ושירים שלמים | סולואים, אלתור והופעות |
| סקסופון | צלילים ראשונים וסולמות | מנגינות ושירים שלמים | סולואים, אלתור והופעות |

The level graphic is a 3-step meter that reads **right-to-left** in RTL, low to high. It replaces the bars that looked descending.

### Screen 3 — "מה מחפשים?" (fixes P9)
Three `ChoiceTile`s with small scene drawings:
- **ג׳אם:** "לנגן ביחד, בלי התחייבות" (`jam`);
- **להצטרף ללהקה:** "להקה קיימת שמחפשת אותך" (`band`);
- **להקים או להשלים להקה:** "למצוא נגנים להרכב" (`players`).

Auto-advance on pick.

### Screen 4 — "איפה מנגנים?" (fixes P8)
- **Locate button:** a big secondary button, "📍 למצוא אותי", using the existing location logic. On success it selects the town and neighbourhood and shows them selected. On error it shows the existing friendly messages inline and the lists stay usable.
- **Town tiles:** 6 `ChoiceTile`s in a 2-column grid (באר שבע, עומר, מיתר, להבים, אופקים, נתיבות), each with a tiny skyline/outline mark.
- **Neighbourhood chips (באר שבע only):** after picking באר שבע, a second row slides in, "באיזו שכונה? (לא חובה)", with 15 chips plus a "כל העיר" chip. A neighbourhood picked here is what shows on the map. For the other towns the town is the area and the step auto-advances.
- **Privacy line**, always visible: "רואים רק את השכונה או היישוב, אף פעם לא כתובת." with a small lock icon.
- **Preview:** shows the area tag live.
- The two selects disappear from this screen. The same choice is reachable by keyboard through the tiles and chips, in tab order.

### Screen 5 — "איך קוראים לך?" (fixes P5)
- One large input, labelled "כינוי במה (לא שם מלא)". The live preview shows the name large as it is typed.
- **Idea chips, neutral, never with slashes, deterministic for the same answers.** One chip from each of three patterns:
  - an instrument word plus the place: גיטרה→"אקורד", בס→"גרוב", תופים→"ביט", קלידים→"קליד", שירה→"קול", כינור→"קשת", חצוצרה→"נשיפה", סקסופון→"ג׳אז", giving e.g. "ביט רמות" or "קול עומר";
  - "ריף" + place;
  - the instrument word alone.

  Every chip passes `nicknameProblem`.
- **Validation:** unchanged (2–20 characters, no contact details). Slashes are also refused in the nickname, with the message "בלי לוכסן".
- **Primary button: "סיום"** (not "המשך").

### Finish — "זה הפרופיל שלך" (fixes P7, P10, P14)
- **The `celebrate` moment:** the preview grows into the full profile header, the chosen instrument illustration plays its life loop, and a few notes rise (≤ 1.6 s; reduced motion gives a simple fade).
- **The line under the header:** "כך רואים אותך במפה: נגינה בתופים · שכונת רמות". It is built per instrument, and for vocals it reads "שירה · שכונת רמות".
- **The one-tap tonight offer** (fixes P7): a card, "פנויים לנגן הערב?" / "מופיעים עם סימון ׳הערב׳ עד 03:00", with "כן, הערב" (sets `tonightUntil`) and "לא עכשיו". Either choice continues. It is never asked again in the flow; the switch remains on the profile.
- **Primary button: "לראות אותי במפה"**. It goes to the map payoff: the existing grow-in pill, plus the sheet opening to peek height with self first, so it is no longer clipped. A secondary "לפרופיל שלי" opens the profile page.

### Data changes (schema v2)
- **New field `levels`:** `{ [instrument]: 'beginner'|'mid'|'advanced' }`, one entry per chosen instrument. It replaces `level`.
- **Migration:** a v1 `level` is copied to every instrument, inside `cleanProfile`. Unknown keys are dropped by the allow-list as before.
- **Validity:** the profile is valid when every chosen instrument has a level.
- **`asPerson`:** keeps `level` (the label for the first instrument), so the map needs no change, and adds `levels` for the profile view.
- **`LEVELS`:** the labels become the neutral words above. The map's person lines change wording only.
- **`tonightUntil`:** unchanged. It is now set from the finish card or the profile switch.

---

## 4. Copy changes (fixes P1, P4, P6)

**"כרטיס" → "פרופיל" in all user-facing text:**
- "עוד אין לך פרופיל";
- "ליצור פרופיל · חצי דקה";
- "עריכת הפרופיל";
- the meter "הפרופיל: בסיסי / טוב / מצוין";
- the next-step lines;
- the map toast link "לפרופיל שלי";
- "להיות הראשונים באזור".

**Code names** (`CardFlow`, `EditCard`, `onStartCard`) are renamed to `ProfileFlow`, `ProfileEdit` and `onStartProfile`, so that copy and code agree.

**Neutral Hebrew rules,** written into the spec and enforced by a unit test that fails on `/` between Hebrew letters in profile copy:
- plural or impersonal questions: "מה מחפשים?", "על מה מנגנים?";
- second-person forms that are the same for every gender: "אותך", "שלך", "לך";
- nouns and infinitives instead of gendered verbs: "שליחת הודעה", "עריכה".

The map and the list are copy-only touched in Phase A, only where they show profile words: the toast, the CTA and the person lines. Their other slashes, such as "שלח/י הודעה", are Phase B and listed in BACKLOG.

---

## 5. Profile page ("אני") — TikTok-style (fixes P11, P12)

### Empty state
- A stage illustration with a soft spotlight, and instruments floating gently (reduced motion: static).
- "עוד אין לך פרופיל"
- "חצי דקה, בלי סיסמה ובלי מייל — ומופיעים במפה".
- Primary button: "ליצור פרופיל".

### With a profile
1. **Header** (radius-l, centred):
   - **Avatar:** an avatar circle built from the first instrument's illustration on a muted disc. A second instrument is a small badge on the circle. There is no photo or upload, by design. Avatar choice stays in BACKLOG.
   - The name in display type.
   - One line, area + what they look for: "שכונת רמות · מחפשים ג׳אם".
   - **Instrument tags:** illustration mark + name + level label, e.g. "🥁 תופים · באמצע הדרך".
   - **A row of 3 small stats-like facts,** instead of TikTok's counts, which we don't have:
     - "הערב": on/off;
     - "במפה": on/off;
     - "הפרופיל": the meter word.
2. **Primary actions:**
   - "עריכת הפרופיל" (secondary);
   - "לראות במפה" (secondary);
   - the **"פנויים הערב"** toggle as a prominent row with the moon illustration and the time it ends ("עד 03:00").
3. **"להשלים את הפרופיל":** shown when not "מצוין". One card with the single next step (genres → needs → about), plus a progress ring. Tapping opens that section's edit sheet directly.
4. **Tabs "אודות" / "מתי":** kept as now. "מתי" stays an honest placeholder; the weekly grid is still in BACKLOG.
5. **Settings** move to a quiet "הגדרות" row at the bottom that opens a sheet:
   - "מופיעים במפה" (listed);
   - "צליל";
   - "מחיקת הפרופיל" (the existing dialog, renamed).

### Editing (fixes P12)
- No long form. Each header part is tappable and opens a `Sheet` editing only that section, with the same controls as the questionnaire (tiles, segmented levels, town tiles + chips, nickname with ideas).
- Sections: name · instruments + levels · looking for · area · genres · needs · about.
- Save is explicit ("שמירה"), and so is cancel. The existing validation and messages are reused, and errors focus the first wrong field.
- After save: a short `select` pulse on the changed part, and the polite live-region text "נשמר".
- **Dev only:** the existing Metrics panel stays, unchanged.

---

## 6. Performance and budget

| Chunk | Limit (gzip) | Note |
|---|---|---|
| shell (initial) | **72 KB, unchanged** | must not grow by more than 0.5 KB. Allowed additions: the `data-input` focus script and the shared tokens CSS |
| map | **350 KB, unchanged** | Phase A must not add to it except shared helpers already counted (`profile.js`, copy) |
| profile (ProfileFlow + MePage + their CSS + `src/ui`) | **35 KB** (was 20 KB) | `scripts/budget.mjs` limit updated, pattern extended to the new chunk names |
| illustrations (lazy) | counted inside the 35 KB | loaded on opening the flow or the profile, never on the map path |

Runtime targets:
- screen transition ≤ 320 ms;
- no animation on the main thread longer than 50 ms;
- no layout shift when illustrations arrive (fixed-size placeholders).

---

## 7. Accessibility
- **Choices:** every tile is a real `radio`/`checkbox` (or a button with `aria-pressed`) with its text label. Illustrations are `aria-hidden`.
- **Levels:** `radiogroup` per instrument, named "הרמה בגיטרה", and so on.
- **Targets:** ≥ 44×44 px everywhere, including the neighbourhood chips.
- **Screen readers:** on each screen change the question heading is focused (no visible ring) and progress is announced ("שלב 2 מתוך 5").
- **Reduced motion:** honoured everywhere (§2.6). Sound stays off by default.
- **Contrast:** text ≥ 4.5:1 and the accent border on a selected tile ≥ 3:1. Selection is never shown by colour only: there is also a check badge.
- **Layout:** works at 320 px width, landscape and 200% text zoom without clipping.

---

## 8. Out of scope for Phase A (recorded in BACKLOG)
- **Phase B (map and list):**
  - apply the foundation;
  - clipped area labels at the screen edge;
  - the filter row cut mid-word;
  - "דוגמה" on every row (replace with one notice);
  - the empty "גילוי" header;
  - text-only people and bands (use the avatar);
  - the person view's "שלח/י הודעה" stub;
  - map pins using the new instrument marks;
  - the remaining slashes in map copy.
- Unchanged in BACKLOG: avatar choice or photos, weekly grid, duels, songs, influences, fit(), accounts, nickname moderation.

---

## 9. Suggested PRs (each merged into dev only when all tests and the budget pass)
1. **Foundation:**
   - `src/ui` tokens, the motion helpers and the components;
   - the keyboard-only focus fix (P13), which ships immediately;
   - budget script update.
2. **Data and copy:**
   - schema v2 (`levels` + migration);
   - neutral `LEVELS` and per-instrument level words;
   - payoff and nickname ideas;
   - "פרופיל" everywhere, plus the renames;
   - the no-slash test.
3. **Illustrations:** the 8 instruments, the small marks and the 2 scenes, lazy chunk, reduced-motion behaviour.
4. **Questionnaire:** the 5 screens, the location step and the finish screen with the tonight offer and the map payoff.
5. **Profile page and section-sheet editing.**

Each PR includes the relevant unit and e2e updates. One full run per PR. The standalone build and CHANGES.md are delivered at the end of Phase A.

---

## 10. Definition of Done (Phase A)

**Function**
- [ ] The questionnaire has 5 screens: instruments → level per instrument → looking for → area → nickname, then a finish screen. "Tonight" is not a step.
- [ ] Each chosen instrument gets its own level, worded with that instrument's words (§3 table). Two instruments mean two levels, stored in `levels`.
- [ ] v1 profiles (single `level`) load and migrate without loss. The map still shows them.
- [ ] The location step:
  - towns as tiles and באר שבע neighbourhoods as chips;
  - "למצוא אותי" selects them;
  - errors are inline;
  - the privacy line is visible;
  - no selects.
- [ ] The finish screen shows the profile, the per-instrument map line (vocals → "שירה"), and the one-tap tonight offer. "כן, הערב" sets expiry to the next 03:00, and the switch on the profile reflects it.
- [ ] "לראות אותי במפה" shows the payoff pill, and the sheet opens to peek with self first, not clipped.
- [ ] Profile page:
  - header with avatar, name, area line, instrument + level tags and the 3 facts;
  - the tonight toggle;
  - the next-step card;
  - tabs;
  - the settings sheet;
  - delete still works.
- [ ] Editing goes by section sheets. Every field is editable, validation is unchanged, and Esc or cancel restores focus.
- [ ] Draft resume, listed on/off, sound, the 03:00 expiry and the storage allow-list all behave as before. No coordinates, age or address are stored.

**Copy**
- [ ] No "כרטיס" in any user-facing text, checked by a unit test over the profile and shared copy.
- [ ] No gender slashes in profile copy, checked by a unit test (Hebrew letter + "/" + Hebrew letter).
- [ ] No nickname idea contains a slash or fails `nicknameProblem`, for every instrument × area combination (unit test).

**Look and motion**
- [ ] 8 instrument illustrations plus small marks in one consistent style (§2.5), and 2 scenes.
- [ ] Tile select pop, instrument life loop, RTL screen slide and the finish celebration all work.
- [ ] With reduced motion, no movement beyond ≤ 150 ms fades. Verified by e2e with `reducedMotion: 'reduce'`.
- [ ] Only `transform`/`opacity` are animated, and nothing loops indefinitely.

**Accessibility**
- [ ] Focus rings appear only after keyboard use, never after a tap or on programmatically focused headings. Verified by e2e: mouse path has no ring, Tab path has a ring.
- [ ] All choices are reachable and operable by keyboard. Radiogroups support the arrow keys.
- [ ] Targets ≥ 44 px, and no clipping at 320 px or at 200% zoom.
- [ ] Screen-reader names for tiles, levels and the progress announcement.

**Quality gates**
- [ ] `npm test` passes, including the new tests above.
- [ ] Map e2e and sheet e2e pass, served and standalone.
- [ ] Profile e2e is updated to the new flow and passes, served and standalone.
- [ ] Budget: shell ≤ 72 KB, map ≤ 350 KB, profile ≤ 35 KB gzip. Illustrations are not on the map's initial path.
- [ ] Standalone HTML + CHANGES.md delivered. A few screenshots: the questionnaire screens, finish, profile and edit sheet, at 390 px.

**Not verified here (stated honestly at delivery):** a real phone, a real screen reader, real-GPU frame times.
