# PROFILE-SPEC — Feature 2: Profile & sign-up (phase 1b, approved by the owner on 2026-12-17 with the answers in §9)

**The job:** in under 45 seconds, a young musician makes a small "Card" and sees themselves on the RIFF map, in their neighbourhood. Everything else is optional and comes later.

**What it does without messaging:** the profile makes you *findable and describable* (instrument, level, what you want, where, free tonight). It does **not** let anyone reach you. Every "שלח/י הודעה" stays a stub until the messaging feature exists. Your own card shows no message button.

---

## 0. Where I disagree with the research (and why)

1. **"Appear on the map as a real participant" cannot be honest in this phase.** With storage on the device (§3), only you see yourself. The payoff is real, but the copy must say "כך תופיעו במפה" ("this is how you'll appear"), and the profile page says "הכרטיס שמור רק במכשיר הזה". It never says or implies that others can see you.
2. **No musician/business intent screen.** It would have one option, which is a wasted screen. The entry points already say "musician" (the "אני" tab, "להיות הראשון/ה באזור").
3. **No 3D instrument art and no recorded sounds.** Design is deferred, and art plus audio files would cost far more than the profile's budget. We use the existing instrument icons, with motion on plain CSS. Sound is a short tone synthesized with WebAudio (no files), and it is off by default.
4. **No separate "also sings" toggle.** שירה is already one of the 8 instruments. You choose up to **2** instruments, and שירה counts as one.
5. **"Rewarded by visibly better matches" and "N players fit you" are not shown on synthetic data.** With 40 made-up people, a "12 players fit you" line would be a fake reward. The reward for Depth in this phase is a better *description* of you. Match counts appear only once real people exist.
6. **"A player for my band" stays on the person.** There are no band owners yet, so the option is `lookingFor: 'players'`. "Which instrument is missing" is a Depth card, not a seventh Card screen.
7. **Treat everyone as a minor.** Since we don't ask age (§4), the strict defaults apply to everyone. That is simpler and safer than branching on a self-declared age.

---

## 1. The Card (required) and Depth (optional)

### Fields

| Field | Layer | Values | Feeds matching / ranking |
|---|---|---|---|
| `instruments` | Card | 1–2 of the 8 (גיטרה, בס, תופים, קלידים, שירה, כינור, חצוצרה, סקסופון) | **Yes:** the instrument filter, complementary instruments, pill icons |
| `level` | Card | `beginner` "כמה אקורדים", `mid` "שירים שלמים", `advanced` "מאלתר/ת ומופיע/ה" (shown on cards as מתחיל/ה · ממשיך/ה · מתקדם/ת) | **Yes:** level within ±1 ranks higher |
| `lookingFor` | Card | `jam` "ג׳אם", `band` "להקה להצטרף אליה", `players` "נגנים ללהקה שלי" | **Yes:** the "מחפשים להקה" chip, and pairing `band` with `players` |
| `area` | Card | A neighbourhood or town id (the existing `riff-area`) | **Yes:** distance ordering (centroid of the area only) |
| `nickname` | Card | 2–20 characters | No (display only) |
| `tonightUntil` | Card | null, or the time it expires | **Yes:** the "זמינים הערב" chip, the red dot, sorted first |
| `genres` | Depth | Up to 3 of the 8 existing genres | Later (`fit()`, not shipped now); shown on the card |
| `needs` | Depth (only for `players`) | 1–2 instruments the band is missing | **Yes:** shown as "חסר/ה: …" |
| `about` | Depth | One prompt plus a short answer (≤ 80 characters), with example chips (below) | No |
| `avatar` | Not a choice yet | Your first instrument's icon | No |
| `listed` | Setting | true by default | — |

**Depth in this feature (Q2): `genres`, `needs` and `about` only.** The weekly grid, the duels (player type), songs, influences and an avatar choice are in BACKLOG until real people exist.

**"About" (one prompt):** you pick one of 3 prompts and answer it, or tap an example chip to fill the answer and then edit it.
- "הג׳אם של החלומות שלי…": "רוק בחדר חזרות", "אקוסטי בפארק", "לנגן שירים של אחרים"
- "אני מחפש/ת מישהו/י ש…": "מתאמן/ת כל שבוע", "אוהב/ת לאלתר", "רוצה להופיע"
- "השיר שאני הכי אוהב/ת לנגן…": free text only, no chips

**The ranking rule (a pure function `fit(me, other)`). NOT shipped in this feature (Q3): the list stays in distance order until real people exist. It is kept here for later:**
- complementary instrument, +3
- a `band` ↔ `players` pair, +3
- level within ±1, +1
- tonight while you are tonight, +1
- each shared genre, +0.5

Ties then fall back to distance, then name. When it ships it is unit-tested, and *no score or count is ever displayed*.

### The flow: 6 screens, one decision each

A small **live card** sits at the top of every screen and fills in as you answer. The header shows "1 מתוך 6" plus 6 segments (honest progress), a back arrow (→ in RTL) and a sound toggle 🔈.

| # | Screen | The decision | How you advance |
|---|---|---|---|
| 1 | **"על מה את/ה מנגן/ת?"** | 8 instrument tiles, then "ועוד כלי? (לא חובה)" | Choose 1 or 2, then press **המשך** |
| 2 | **"באיזו רמה?"** | 3 options: plain words plus a 1/2/3-bar meter | Tapping one advances automatically |
| 3 | **"מה את/ה מחפש/ת?"** | 3 options | Tapping advances |
| 4 | **"איפה מנגנים?"** | Town → neighbourhood (the picker), or "המיקום שלי" | Choosing a neighbourhood, or a town with no neighbourhoods, advances |
| 5 | **"איך לקרוא לך?"** | A nickname field plus 3 example chips | **המשך** (Enter also advances) |
| 6 | **"פנוי/ה לנגן הערב?"** | "כן, הערב" / "לא הערב" | Tapping finishes |

**Draft:** every answer is saved at once (`riff-profile-draft`). If you close and come back, you land on the first unanswered screen. A draft older than 7 days is dropped.

**The finish ("payoff"):**
1. The Card is saved, the draft is removed and the app switches to **גילוי**.
2. The sheet drops to peek, and the camera flies to your area (≤ 900 ms; a tap stops it).
3. Your area's pill is redrawn with "האזור שלי" and the count includes you. A one-time 300 ms grow-in plays on that pill (the `icon-size` 0.6→1).
4. The toast says **"כך תופיעו במפה: נגן/ית תופים ברמות"**.
5. Focus moves to the toast's "לכרטיס שלי" link.

### Animation and sound per screen (functional, not decoration)

These rules apply to every screen:
- Each step enters 16 px from the left (forward in RTL) with a fade, in **220 ms** with ease-out. Going back mirrors it.
- **Input is live at once.** A tap during an animation counts, and the animation jumps to its end (tap-ahead).
- **Reduced motion:** no movement and no scaling. Steps swap instantly and the live card updates without a highlight. The payoff jumps with no fly (`focusOn` already does 0 ms).
- **Sound** is off by default. The 🔈 toggle reads "צליל כבוי" / "צליל פועל" and is saved in `riff-sound`. When it is on, tones are short (≤ 400 ms), quiet and synthesized. They are **deterministic**: the same answer always gives the same tone. Nothing plays before a tap, and never when the page is hidden.

| Screen | What moves | Time | Sound (only when on) |
|---|---|---|---|
| 1 Instrument | The tiles appear in a stagger (30 ms apart, 240 ms in total). The chosen tile presses (scale 0.96 → 1) and its icon flies into the live card. | ≤ 300 ms | One note per instrument (e.g. a low pluck for בס, a noise burst for תופים) |
| 2 Level | The chosen option's meter fills 1/2/3 bars | 200 ms | A rising pitch: 1, 2 or 3 notes |
| 3 Looking for | The chosen option presses, and its words slide into the live card | 200 ms | A soft click |
| 4 Where | The town list opens downward into neighbourhoods. The live card shows "רמות, באר שבע". | 200 ms | A soft click |
| 5 Nickname | The letters appear in the live card as you type. An example chip fills the field. | none | none |
| 6 Tonight | On "כן", the live card's red dot pops once (scale 1 → 1.3 → 1) | 300 ms | One short two-note chord |
| Finish | The camera flies, and the pill grows in | ≤ 900 + 300 ms | none |

No transition between steps is longer than 300 ms, and no animation blocks input.

---

## 2. Out of scope (this feature)
- Messaging, video and clips, auth providers or any account, payments, notifications.
- Profile themes, colours, covers and headline styling.
- Streaks, stats, calendar, kudos, parent, install or share cards on the profile.
- Business or venue profiles, band ownership and band editing, teachers.
- Real age, school, grade, gender or photos.
- Any analytics sent off the device.

---

## 3. Storage

| | A. On the device only (**recommended for this phase**) | B. Backend with accounts |
|---|---|---|
| What it is | localStorage `riff-profile` (versioned JSON) plus the existing `riff-area` | Server DB, auth, profiles shared with others |
| Others see you | **No.** Only you, on your phone. | Yes |
| Needs | Nothing new | Auth (phone code / Google), a database, moderation and reporting, a privacy policy and terms for minors, legal review, a MIN_GROUP decision, data deletion and retention, hosting |
| Risk | Lost when the browser data is cleared, and tied to one device | Real personal data of minors |
| Fits "no auth, DB, payments, notifications" | Yes | No |

**Recommendation: A.** Behind a tiny interface, so that B replaces one file:

```
ProfileStore = { load(): Profile|null, save(p), remove() }   // A: localStorage. B later: the same 3 calls, against an API
Profile = { v: 1, nickname, instruments[1..2], level, lookingFor, area /* read and written through riff-area */,
            tonightUntil: null|ISO, listed: true, depth: { genres, needs, about: { prompt, answer } },
            createdAt, updatedAt }
```

- One adapter, `asPerson(profile)`, turns the profile into the same person shape the map and list already use (`id: 'me'`, `self: true`, `instrument` = the first of `instruments`, `town` and `neighborhood` derived from `area`). The map code does not learn a second shape.
- **When an account is added later (B), it is the LAST step and replaceable.** After the payoff and only when it is needed (e.g. "to be seen by others" or "to send messages"), one optional screen appears: "שמירת הכרטיס" → a phone code or Google. The on-device profile is uploaded through the same `ProfileStore`. Nothing earlier in the flow changes. Choosing a provider is a separate decision. There is never an up-front password.

---

## 4. Age
- **Not collected in this phase:** no age, birth year, age group, school or grade.
- **Instead:** level describes *musical* ability, and everyone gets the minor-safe defaults (§5). The synthetic `age` field is removed from the fixtures.
- **Legal questions before launch (for a lawyer, not answered here):**
  1. Under Israeli law (the Privacy Protection Law, incl. Amendment 13), is a nickname plus a neighbourhood plus an instrument "personal data" of a minor? What notice and consent does that require?
  2. From what age can a user agree to the terms alone, and when is a parent's consent needed?
  3. Must we verify or estimate age at all, and how without collecting a birth date?
  4. What are the duties to moderate and report, and to keep or delete data, once users can contact each other?
  5. Are there app-store rating and child-safety rules for a social app with users aged 14–17?
  6. Where may the data be hosted, and for how long can an inactive minor's profile be kept?

---

## 5. Privacy defaults and wording

| Item | Default | Wording |
|---|---|---|
| Name | **Nickname only**. A hint suggests a stage name. No surname field exists. Phone numbers, @handles, links and emails are rejected. | "כינוי במה (לא שם מלא)" |
| Picture | **An instrument avatar**. No photo upload exists. | — |
| On the map | You are never a point. You are only counted inside your area's pill (a neighbourhood or town), as everyone is. | — |
| Listed | **On**. You appear in the list and the area card by nickname. Turning it off keeps your Card, but you are left out of the list and counts (on this device). | "להופיע ברשימה ובמפה" |
| Tonight | Off. When turned on it **expires at 03:00 the next morning** (Asia/Jerusalem); then it is off without any action. | "זמין/ה הערב · עד הלילה" |
| Location | Unchanged: on tap, on the device, area id only | (existing) |
| Delete | One button, a confirmation, then `riff-profile`, the draft and `riff-sound` are removed. `riff-area` is kept, because it is the viewer's area and was set before the profile. | "מחיקת הכרטיס שלי" → "למחוק את הכרטיס? אי אפשר לשחזר." · "מחיקה" / "ביטול" |
| Storage notice | Always shown on the profile page | "הכרטיס שמור רק במכשיר הזה. אף אחד אחר לא רואה אותו עדיין." |

---

## 6. The profile page (the "אני" tab)

- **No Card yet:** "עוד אין לך כרטיס" plus a primary button "ליצור כרטיס · חצי דקה" and a line "בלי סיסמה, בלי מייל".
- **With a Card:**
  1. **Identity card.** It is the **same `PersonCard` component** used for others: nickname, instrument icons, level, "רמות, באר שבע", and "זמין/ה הערב" when it is on. It has no "דוגמה" tag and no message button.
  2. **The "tonight" switch** sits right under the card. It is the most-used action.
  3. **Tabs, "אודות" / "מתי":**
     - **אודות** shows what I'm looking for, genres, needs (for `players`) and the "about" answer. An empty field reads "+ הוספה".
     - **מתי** shows tonight only for now. The weekly grid is in BACKLOG.
  4. **One button, "עריכת הכרטיס"**, opens **one edit screen**. It is a plain form with every Card and Depth field, not the animated flow. It saves on "שמירה", and "ביטול" discards.
  5. **Completeness meter: 3 states, no points.**
     - *בסיסי*: the Card is done.
     - *טוב*: plus genres (plus needs, for `players`).
     - *מצוין*: plus the "about" answer.

     It is text plus 3 segments, and the next step is offered as one Depth card ("השלמת הכרטיס: באילו סגנונות?").
  6. **Settings:** "להופיע ברשימה ובמפה", the sound, "מחיקת הכרטיס שלי", and the storage notice.
- **Me on the map and list (on this device only):**
  - I am counted in my neighbourhood's pill, which also carries "האזור שלי".
  - The red dot shows only while `tonightUntil` is in the future.
  - In the list I am the first musician row, titled "<nickname> (את/ה)". Tapping it opens my card with "עריכה" instead of a message button.
  - I never have a finer location than my neighbourhood.

---

## 7. Copy, accessibility, metrics

**Hebrew copy (every state):**

| State | Text |
|---|---|
| Header | "שלב 3 מתוך 6" · back "חזרה" · sound "צליל כבוי" / "צליל פועל" |
| Instrument | "על מה את/ה מנגן/ת?" · "ועוד כלי? (לא חובה)" · "המשך" · error: "בחר/י כלי אחד לפחות" |
| Level | "באיזו רמה?" · "כמה אקורדים" · "שירים שלמים" · "מאלתר/ת ומופיע/ה" |
| Looking for | "מה את/ה מחפש/ת?" · "ג׳אם" · "להקה להצטרף אליה" · "נגנים ללהקה שלי" |
| Where | "איפה מנגנים?" · "המיקום שלי" · "או לבחור מהרשימה" · location problems: the existing 5 lines |
| Nickname | "איך לקרוא לך?" · hint "כינוי במה (לא שם מלא)" · errors: "לפחות 2 תווים" / "עד 20 תווים" / "בלי טלפון, מייל או קישור" |
| Tonight | "פנוי/ה לנגן הערב?" · "כן, הערב" · "לא הערב" |
| Depth | "באילו סגנונות? (עד 3)" · "איזה כלי חסר לכם?" · "כמה מילים עליך" · the 3 prompts and chips in §1 · "עד 80 תווים" · "שמירה" / "דילוג" |
| Payoff | Toast "כך תופיעו במפה: נגן/ית <כלי> ב<אזור>" · link "לכרטיס שלי" |
| Storage refused | "אי אפשר לשמור במכשיר הזה (גלישה פרטית?). הכרטיס יישמר רק עד שתסגרו את הדף." |
| Draft resumed | "ממשיכים מאיפה שעצרת" |
| Profile, tonight on | "זמין/ה הערב · עד הלילה" |
| Deleted | Toast "הכרטיס נמחק" |

**Accessibility:**
- RTL throughout, and "forward" moves left.
- Each step is a `<form>` with an `<h1>` that gets focus on enter.
- Options are a radio group (an instrument is a checkbox group, max 2, and the third is refused with a spoken line).
- Progress is text ("שלב 3 מתוך 6"), not only bars.
- Answers are announced through a `role=status` line ("נבחר: תופים").
- Escape or back goes one step back. Everything works by keyboard alone.
- Targets are ≥ 44 px, and contrast is AA.
- Sound is never the only signal.
- Reduced motion behaves as in §1.

**Metrics** (measured on the device only, nothing is sent):
- An e2e run times the Card from the first screen to the payoff with scripted taps; the target is **< 45 s** for a person, and the script gives a floor.
- In dev mode, a local counter `riff-metrics` records, per step, how many times it was entered and finished, and how long the Card took. The dev panel reads it out.
- Real rates (completion per step, the share who turn on tonight, "טוב" within 7 days) **need the backend** and are listed for B.

---

## 8. Definition of Done
1. From the "אני" tab and from "להיות הראשון/ה באזור", the 6-step flow saves a valid Card. A unit test validates the schema and rejects bad input.
2. Each screen has exactly one decision. Progress reads "N מתוך 6" and is never wrong (e2e at each step).
3. The payoff happens after finishing: גילוי, then the camera at my area, my area's pill marked "האזור שלי" with its count +1, then the toast, with focus on its link (e2e).
4. I appear in the list as "<nickname> (את/ה)", without "דוגמה" and without a message button, and with the red dot only while tonight is on (e2e).
5. `tonightUntil` expires at 03:00 Asia/Jerusalem. A unit test covers before, after and across midnight with a fixed clock.
6. Any profile, draft or storage contains **no coordinates, address, age or school**. Every e2e run checks `localStorage` against an allow-list of keys and fields.
7. One edit screen changes any field, and the map and list follow. Delete removes the profile, the draft and the sound setting, and my count leaves the pill (e2e).
8. `instruments[]` works in the filter, the pill icons and the rows. Existing map tests still pass, with **0 regressions** in the map e2e and the sheet e2e.
9. Draft: closing at step 4 and reopening lands on step 4 (e2e).
10. Reduced motion means no transform animations and no camera fly. With sound off (the default), no AudioContext is ever created (e2e).
11. Keyboard only: the whole flow and the profile page work, and focus is visible and lands on each step's heading (e2e).
12. At 320 px and at 360 px, nothing is clipped at a 17 px font (e2e, like the toast check).
13. Budget: shell ≤ 72 KB gzip (it gains only a lazy import, about +0.3 KB). **The new profile chunk is ≤ 20 KB gzip.** The map chunk is ≤ 350 KB, with growth ≤ +3 KB.
14. The scripted Card run takes < 45 s (it is expected to be far under that).

**Test plan:**
- **Unit (node:test):** the schema, validation and migration; nickname rules; `tonightUntil`; `asPerson`; `instruments[]` in the filter and `topInstruments`; the completeness state. (`fit()` is not shipped, Q3.)
- **e2e:** a new `tests/profile.e2e.mjs`, run served and standalone. Plus one full run of the map and sheet suites per PR, and `npm run budget`.

**Suggested PRs:**
1. The schema, the store and the `instruments[]` migration, plus removing `age` from the fixtures. (Built locally; before it is pushed, its weekly grid is replaced by `about`, and its completeness rule is updated to match §6.)
2. The Card flow plus the payoff.
3. The profile page, edit and delete.
4. Depth cards: genres, needs and "about".

---

## 9. The owner's answers (2026-12-17)

The spec is **approved by the owner on 2026-12-17 with these answers**:
1. Storage: **A, on the device only.** B is a separate, later decision.
2. Depth cards: **genres + needs + "about"** (one prompt with example chips). The weekly grid and the duels move to BACKLOG until real people exist, along with songs, influences and an avatar choice.
3. `fit()`: **not shipped yet.** The list stays in distance order.
4. "Tonight" expires at **03:00** Israel time.
5. "Listed" is **on by default** (to be decided again for B).
6. The payoff wording "כך תופיעו במפה" is **OK**.
7. **At most 2 instruments.**
