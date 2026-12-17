# CHANGES — Profile PR 3: the profile page ("אני"), one edit screen, delete

Delivery: `riff-core-standalone.html` (opens from disk) + this file. Spec: `PROFILE-SPEC.md` §5–§7.

## The "אני" page (with a Card)
- **My card:** the same card component as anyone's card on the map (nickname, instrument icons, instruments · level · what I'm looking for, "בשכונת רמות, באר שבע"), never "דוגמה".
- **"זמין/ה הערב" switch** right under it. Turning it on saves an end time of 03:00 Israel time and shows "עד הלילה (03:00)". An expired one shows as off.
- **Completeness meter:** "הכרטיס: בסיסי / טוב / מצוין" plus 3 segments, with no points. It offers the one next step, which opens the edit screen at that field:
  - "השלמת הכרטיס: באילו סגנונות?"
  - "…איזה כלי חסר לכם?" (only for someone looking for players)
  - "…כמה מילים עליך"
- **Tabs "אודות" / "מתי"** (arrow keys move between them):
  - אודות: what I'm looking for, genres, the missing instrument (for players), the "about" answer. An empty field shows "+ הוספה".
  - מתי: tonight only.
- **"עריכת הכרטיס"** opens the one edit screen. "עריכה" on my own card on the map opens it too.
- **Settings:**
  - "להופיע ברשימה ובמפה": off hides me from the list and from my area's count.
  - "צליל בכרטיס".
  - "לראות במפה".
  - "מחיקת הכרטיס שלי".
  - The storage notice.

## The one edit screen
- A plain form, not the animated flow: nickname, instruments (up to 2), level, what I'm looking for, where (town → neighbourhood), genres (up to 3), the missing instrument (only for "players"), and "about" (one of 3 prompts, an answer of up to 80 characters, example chips).
- **"שמירה"** checks everything first. A bad nickname or "about" answer, or no instrument, shows the reason under the field and moves focus there. After saving, "נשמר" shows and focus returns to "עריכת הכרטיס".
- **"ביטול"** or Escape discards the changes.

## Delete
- A real dialog asks "למחוק את הכרטיס? אי אפשר לשחזר.", with focus on "ביטול" (the safe choice).
- **"מחיקה"** removes the profile, the draft and the sound choice. "My area" and the 3D choice stay. The page then says "הכרטיס נמחק" and shows "עוד אין לך כרטיס".

## Also
- **On-device step counter** (spec §7), with `?dev=1` only: on "אני" it shows how many Cards were finished, how long the last one took, and each screen's finished/entered count. Nothing is sent anywhere.
- **Budget fix:** the profile went over its 20 KB budget (23.0 KB), so two shared pieces were split out so the profile no longer loads the map's list and grouping code:
  - the shared controls (buttons, chips, tags, the area picker) are their own small stylesheet (`src/controls.css`);
  - the card text helpers moved out of the list code.
- `npm run budget` counts the right files: a chunk shared with the map is counted in both, and only the flow's own CSS is profile-only.

## Tested
- `npm test`: **92/92**.
- Map e2e: **38/38** served, **36/36** standalone.
- Sheet e2e: **90/90** served, **79/79** standalone.
- Profile e2e: **50/50** served and standalone (17 new). They cover:
  - my card and an expired tonight;
  - the tonight switch and its saved end time;
  - the meter and its next step;
  - the tabs with arrow keys;
  - editing: the 3-genre limit, a refused nickname with focus, a saved change (nickname, two instruments, a new area, "about"), the meter going to "מצוין";
  - "ביטול" discarding, with focus returned;
  - "listed" off removing me from the list and the count;
  - the delete dialog (focus on "ביטול") and what delete removes and keeps;
  - "עריכה" from the map;
  - the dev counter.
- Budget: shell **70.7 KB** (≤ 72), map **317.6 KB** (≤ 350), profile **18.5 KB** (≤ 20).
- One screenshot of the page at 360 px.

## Not verified
- A real phone and a real screen reader (switches, tabs, the native delete dialog).
- Depth cards one at a time (the "השלמת הכרטיס" rail) are PR 4. Today the meter's step opens the edit screen.
