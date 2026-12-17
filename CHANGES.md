# CHANGES — Profile PR 2: the Card flow and the map payoff

Delivery: `riff-core-standalone.html` (opens from disk) + this file. Spec: `PROFILE-SPEC.md` §1, §5, §7.

## The Card (6 screens, one decision each)
- **Way in:** the "אני" tab ("עוד אין לך כרטיס" → "ליצור כרטיס · חצי דקה", "בלי סיסמה, בלי מייל"). The map's "להיות הראשון/ה באזור" also opens it (it was a stub). That button is shown only to someone without a Card.
- **The screens:**
  1. Instrument (up to 2; a third is refused, and the refusal is said)
  2. Level
  3. What I'm looking for
  4. Where ("המיקום שלי" or town → neighbourhood)
  5. Nickname (3 example chips; phone, email, @handle and links refused)
  6. Tonight
- **Moving through:** a tap answers and moves on. The instrument and nickname screens have "המשך". Escape or "→ חזרה" goes back one screen, and "יציאה" leaves from screen 1.
- **Honest progress:** "שלב N מתוך 6" plus 6 segments.
- **Live card:** a small card at the top fills in as you answer.
- **Draft:** every answer is saved at once. If you close and come back you land on the first unanswered screen, with "ממשיכים מאיפה שעצרת".
- **Motion (CSS only, never blocks a tap):**
  - Screens slide in from the left (from the right when going back) over 220 ms.
  - The instrument tiles stagger in, 30 ms apart.
  - Each answer pops into the live card (200 ms), and the level meter fills.
  - The red dot pops on "כן, הערב".
  - With reduced motion, none of this moves.
- **Sound:** off by default. "צליל כבוי / צליל פועל" is saved on the device. Tones are generated, with no sound files: one note per instrument, 1–3 notes for level, a click, a chord for "tonight". Nothing is created until sound is on and you tap.

## The payoff
- After screen 6:
  - the app returns to גילוי and the sheet drops to peek;
  - the camera goes to your area;
  - your area's pill says "האזור שלי", counts you (+1) and grows in once (300 ms);
  - a toast says "כך תופיעו במפה: נגן/ית תופים בשכונת רמות", and focus moves to its "לכרטיס שלי" link.
- **In the list** you are the first musician, "<nickname> (את/ה)", with no "דוגמה". "זמין/ה הערב" shows without "(נתון לדוגמה)", only while tonight is on (until 03:00).
- **Your card** has no message button. It says it is saved on this device only, and links to "אני".
- **"אני" with a Card:** a short look at it, plus "הכרטיס שמור רק במכשיר הזה. אף אחד אחר לא רואה אותו עדיין." The full profile page (edit, delete, meter) is PR 3.
- If the browser refuses storage, the Card lives in memory until the page is closed, and "אני" says so.

## Under the hood
- The area picker is its own component, used by the map and the flow. The location messages moved to one small module.
- The instrument glyphs are shared by the map pills and the flow.
- The flow and the "אני" page are their own lazy chunks. The shell only knows when to show them.
- `npm run budget` now also counts the profile chunks and any chunk shared with the map, in both places.

## Tested
- `npm test`: **91/91** (5 new: screens, resume, instrument limit, nickname examples, payoff line).
- **Map e2e:** 38/38 served, 36/36 standalone.
- **Sheet e2e:** 90/90 served, 79/79 standalone. One check changed: "להיות הראשון/ה באזור" now opens the flow instead of a stub.
- **New profile e2e:** **33/33** served and standalone. It covers:
  - every screen's title and "שלב N מתוך 6";
  - focus on each heading;
  - the instrument limit, the nickname errors and the chips;
  - Escape and the keyboard;
  - the payoff (tab, toast, focus, pill +1 with the tonight dot, peek, camera on Ramot);
  - me first in the list, and my card;
  - storage holding only allowed keys and no coordinates, age or address;
  - resuming a draft and leaving the flow;
  - no AudioContext while sound is off, and exactly one tone after turning it on;
  - reduced motion;
  - 320 px with 17 px text on screens 1 and 6, plus the toast;
  - the whole Card in under 45 s, scripted.
- **Budget:**
  - shell **70.6 KB** (≤ 72; +0.3 KB);
  - map **316.1 KB** (≤ 350);
  - profile **14.7 KB** (≤ 20).
  - The map grew **+3.8 KB**, which is over the spec's own "≤ +3 KB" target. Most of it is the profile code the map needs ("me" on the map, the payoff), plus splitting a chunk shared with the flow. The 350 KB budget holds.

## Not verified
- A real phone (touch feel, phone fonts, iOS Safari), a real screen reader on the flow, and real sound on a phone speaker.
- The instrument "flying" into the live card from the spec is done as a pop-in at the card instead.
- The on-device `riff-metrics` counter from spec §7 is not built yet (next PR).
