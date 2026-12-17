# CHANGES — map fixes from the phone test: location on non-https pages, thin toast, compact filters, list order

Delivery: `riff-core-standalone.html` (opens from disk) + this file. `MAP-SPEC.md` is updated to match.

## 1. Location on a page that is not https
- **Any page that is not https or localhost is "blocked" before the browser is asked.** That covers `file:`, `content:` (a page opened from WhatsApp) and plain `http` on a network address.
- The message is **"כדי להשתמש במיקום, פתחו את האתר בדפדפן"**, with a "בחירת אזור" link. It never says "אין הרשאה" in that case.
- "אין הרשאה למיקום" now appears only when a secure page is refused.
- The rule is in `src/sheet/secure.js`, with a unit test covering https, localhost, file:, content: and http on a LAN address or domain.
- The other messages are shortened to fit one line:
  - "אין הרשאה למיקום"
  - "המכשיר לא תומך במיקום"
  - "המיקום מחוץ לאזורי הפיילוט"
  - "לא הצלחנו לאתר מיקום"

## 2. The toast
- **Looks:** one line, 32 px tall, in a cream pill (`--rf-bg`) with a thin border and soft shadow, no black. The text is 12 px; "בחירת אזור" is a small underlined text link.
- **Timing:** it disappears after ~5 s, also when it has the link. It only waits while keyboard focus is inside it. The picker is still in the sheet afterwards.
- **✕:** shown only when the line still fits with it. At 360 px it fits; at 320 px it is left out.
- **Placement:** at the top of the map, 8 px down. While it shows, the 3D and "המיקום שלי" buttons step down below it (top 48 px) instead of being covered. Below the offline banner, both move further down.
- **Measured** in the standalone with the longest message, "כדי להשתמש במיקום, פתחו את האתר בדפדפן" + link, after shrinking the text and padding until it fit:
  - 360 px: fits, with ✕.
  - 320 px: fits without ✕, with **2 px** to spare. A wider phone font would push it into an ellipsis "…".

## 3. Compact filters
- **One scrolling chip row:** area chip, instrument chip, then the show-type chips (unchanged).
- **The area chip** reads "רמות, באר שבע ▾" ("באר שבע ▾" for a whole town).
  - Tapping it opens the town → neighbourhood choice under the row.
  - Choosing a neighbourhood, or a town without neighbourhoods, closes the choice and puts focus back on the chip.
  - "בחירת אזור" in the toast opens it directly.
- **The instrument chip** reads "כלי נגינה ▾", or the chosen instrument (outlined when set). The phone's own list opens over the chip, so it is one tap.
- **At half snap on a 360×740 screen,** the filters take one 44 px row and at least three whole list rows show (a test checks this).
- **The red outline:**
  - What you saw was the global focus ring, which Chrome on Android also shows after a tap.
  - On the filters it now appears only when the keyboard is used (a real focus ring). Touch and mouse leave no ring.
  - Tested both ways: none after a click, solid after Tab.

## 4. List order
- Musicians and bands are grouped: **same neighbourhood → adjacent neighbourhoods → the rest**. Inside each group, **available tonight comes first**, then by km, then by name.
- Rows carry the group (`rank`) next to the distance. A town-level area has no "adjacent", so the order there is same town → the rest.
- New unit test from Ramot: all three groups are present and in order, tonight-first and km order hold inside each group, and the labels are "באותה שכונה" / "שכונה סמוכה" / "~N ק״מ".

## What was tested (numbers)
- `npm test`: **68/68** unit tests. New: the location rule and the grouped list order.
- Sheet e2e: **89/89** served, **78/78** standalone from disk. New or changed checks:
  - **Toast:** one line, ≤ 40 px, cream, controls below it, the link small; it goes away after ~5 s with its link.
  - **Location:** blocked text on the file page and never "אין הרשאה"; "אין הרשאה למיקום" on the served page.
  - **Filters:** the chip row and the rows visible at half; the area chip opens the choice, closes it and returns focus; no ring after a click, a ring after Tab.
- **The standalone runs fewer checks (78 vs 89).** The four checks that locate in Ramot, Omer and outside the pilot run only on the served page, because a file page is now blocked before asking. The error-route check is server-only, as before.
- Map e2e: **38/38** served, **36/36** standalone.
- Budget: shell **70.3 KB** gzip (≤ 72), map chunk **312.3 KB** (≤ 350).
- Screenshots at 320 and 360 px of the blocked message on the file page.

## Not verified
- **A real phone:**
  - opening from WhatsApp (`content:`): the rule is unit-tested, but no content: page was loaded;
  - how Android's and iOS's own pickers look over the instrument chip;
  - whether a real phone font keeps the 320 px line from cutting off.
- A real screen reader on the area chip and the instrument chip, and real-GPU performance.
