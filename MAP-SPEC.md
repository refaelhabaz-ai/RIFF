# MAP-SPEC — גילוי (rev. 5: my area by neighbourhood, MIN_GROUP 1, distance words) — map feature DONE 2026-12-16, rev. 5 follow-up

## The one job
**"I'm a musician. I open the map and within 5 seconds I see who plays near me and what's missing, and I can reach out in one tap."**
"Near me" means the town I chose: the six pilot towns, default באר שבע, remembered on this device only. My own location is optional (see Privacy).
"What's missing" means bands looking for a player and musicians looking for a band or a jam.

## Inside the map
| Layer | What | Shown as |
|---|---|---|
| Musician areas | Neighbourhood areas (Beer Sheva) and town areas, built from musicians **and** bands | A soft tinted area with a dashed outline and a **name pill**: "שכונה א · 5 נגנים" plus up to 3 small instrument icons. **No pin for any individual.** Zoomed out: one area per town. Zoomed in (z ≥ 12): neighbourhoods. Tap an area → it highlights and a panel lists its musicians |
| Shows (anchors) | Tonight and the next 7 days | Symbol at the venue. **Never clustered or filtered out** |
| Places (anchors) | Shops, rehearsal rooms, stages, community (`shared/places.js`) | Symbol by category. **Never clustered or filtered out.** Demo places labelled "דוגמה" |
| 3D scene | Raised buildings + spotlight towers | See "3D scene" |

Point markers use `circle-pitch-alignment: viewport` and upright symbols, so they stay round and readable when the camera is tilted.
Icons come from `map.addImage` (drawn on a canvas, no image files). Base-map labels are Hebrew: `coalesce(name:he, name)` on every symbol layer, POI and shield layers hidden (from the old `brand()`).
**Filters**, in one row of chips and one select:
- *Show*: הכול · **זמינים הערב** · מחפשים להקה · להקות שחסר בהן נגן · הופעות השבוע.
- *Instrument* ("אני מנגן/ת על…", optional): shows musicians who play it **and** bands missing it.
Filters never hide anchors. A filter with no results shows the empty state below plus a "ניקוי הסינון" button.

## 3D scene (on by default)
Ported from the old `map-scene.js` and `add3d`, but as its own module (`scene.js` with pure functions + a `useScene` hook), not mixed into the map component.
- **Camera**: pitch **50°**, bearing −16°. Drag-rotate stays off. Pitch is fixed by the toggle, not by gestures.
- **Raised buildings**: a `fill-extrusion` layer on the base style's `building` source-layer, **minzoom 13**. Height comes from `render_height`/`height` (default 7 m, capped at 170 m), growing from 0 at z13 to full at z14.5 so they never pop. Neutral warm grey from the tokens, opacity ~0.85, placed under the label layers.
- **Orange spotlight towers**: an 8-sided `fill-extrusion` column (~15 m footprint, ~43 m tall, `#ff9c48`) plus a soft halo `circle` at the base, from z12. They mark **music places**: real places from `places.js` whose categories include a stage or a rehearsal room (`stage` / `practice`: תמוז, פידבק סטודיו), plus the demo places. Shops and learning-only places get no tower. Nearest 12 to the camera centre (the old `spotlightsOf` rule).
  - **No partnership claim anywhere.** The old "partner" wording is dropped. A tower means only "a place for music". The place card says **"מקום מוזיקה"** (demo places: "דוגמה · מקום מוזיקה"). Real partnerships are a later decision (BACKLOG).
- **Automatic fall-back to flat**, decided once on startup:
  1. If the GPU is software or very weak (WebGL renderer reports SwiftShader/llvmpipe, or `deviceMemory ≤ 2`), start flat.
  2. Otherwise start in 3D and **measure** once the map is loaded and idle: the initial view is repainted for 90 frames and the frame times are recorded. **The camera is not moved.** (Watching renders passively doesn't work, because an idle map renders nothing.) If p95 > 33 ms, or fewer than 40 frames arrive in 20 s, there is no switch unless p95 is over the limit: too few frames means no decision. A slow result switches to flat and shows a one-line, dismissable notice: "עברנו למפה שטוחה כדי שהמפה תזוז חלק".
- **Manual toggle** "תלת־ממד / שטוח": a 44px button with `aria-pressed`. An explicit choice is stored on the device and **overrides** the automatic decision.
- **Reduced motion**: 3D stays (a tilt is not motion), but switching between 3D and flat and every camera move are instant (`duration: 0`), and buildings and towers don't grow in.
- Test overrides: `?scene=3d|flat` forces a mode; `?scene=measure` skips the weak-GPU check and runs the meter; `?fakeSlow=<ms>` adds that many ms to each measured frame (tests only). Headless browsers use software GL and would otherwise always start flat.

## Areas (replaces per-person points)
- **Levels**: *town* (zoom < 12) and *neighbourhood* (zoom ≥ 12), crossfading between z11.5 and z12.5. **Nothing finer than a neighbourhood** exists in the data or on screen.
- **Beer Sheva** has 15 neighbourhoods with approximate outlines taken from OpenStreetMap (שכונות א–ו, יא, רמות, נווה זאב, נווה נוי, נאות לון, נחל בקע, העיר העתיקה, נווה מנחם, מרכז העיר; fetched once into `shared/hoods.js`, ODbL, "© OpenStreetMap" is in the map attribution). **עומר, מיתר, להבים, אופקים, נתיבות** have no neighbourhoods in OSM, so each is **one area**. Beer Sheva's town area is the hull of its neighbourhoods; the other towns' areas are an approximate blob around the town centre.
- **Look: every area is the same.** The same warm tint and the same thin dashed outline (dashed = approximate), whatever the area holds, **in 3D and flat alike**. There is **no glow, no inner wash and no red outline on any area**, and 3D does not change how areas look (the buildings and towers rise above them, nothing else). The map carries the caption **"אזורים משוערים, לא גבולות רשמיים"** and cards say "אזור משוער".
- **Selection** is shown only by the area's **pill turning inverted** (dark fill, white text). A person or band card selects the pill of the area they belong to.
- **Minimum group = the constant `MIN_GROUP` (`shared/groups.js`), set to 1 for now** (a pre-launch decision, see BACKLOG): every neighbourhood with ≥ 1 member is drawn. If it is raised, a neighbourhood below it rolls up into its town (still counted there) and its people read "ב<town>". **A town is ALWAYS drawn as an area with its pill and real count, even 0** ("<town> · אין עדיין נגנים"; "· אין התאמה" under a filter). The user's own area is drawn even when empty. A town with neighbourhoods thins its tint once they fade in; at neighbourhood zoom a town pill yields to a colliding neighbourhood pill.
- **Tapping a town area opens its list** (a card with its members). Below z12 a tap picks the town, from z12 the neighbourhood; a pill beats the pins under it, and a pin beats an area fill. **Tapping any list row (or pin) inverts the pill of ITS area and moves the camera to that area** (people: their area; places and shows: the neighbourhood they stand in, else their town).
- **Pills**: name + count, **at most 2 instrument icons** (the most common), and a small **red dot** when at least one member is available tonight. Instrument **names** appear in the card/list rows, never only as icons. Pills have **higher collision priority than place pins**: layers are ordered pins, then town pills, then neighbourhood pills (top), so pills are placed first and place labels yield; pins are never hidden (they keep allow-overlap).
- **Available tonight** (stub data from the fixtures) is shown **only** as the red dot on the pill **plus text**: the line **"N זמינים הערב"** in the area card and list rows, "זמין/ה הערב (נתון לדוגמה)" on each musician, and the summary line. It is never colour-only and never drawn on the area itself.
- **Area card (1c-2)**: title, "אזור משוער", counts, "N זמינים הערב", the leading instruments by name, and its members (name, "דוגמה", instrument, level, **"בשכונת <name>, <town>"** or **"באזור <town>"**); an empty town says "אין עדיין נגנים" with "להיות הראשון/ה באזור", which opens the Card flow (PROFILE-SPEC; shown only to someone without a Card).

## Fixtures
## Fixtures
- **Synthetic** musicians and bands: invented names (first name + initial), no photos or avatars of people at all, **labelled "דוגמה"** on every card and list row. They carry **only a town and a neighbourhood id** (chosen from the list above; `null` in towns without neighbourhoods): **no coordinates, no hashed point inside an area, nothing finer.** `spotOf` is deleted.
- **Places are real**, from `shared/places.js`, with their existing `demo` flags. Real places get no invented facts (no fake partnership, events or availability).
- **Shows are synthetic and held only at demo places**, so no real venue appears to host an invented event. Labelled "דוגמה".
- **Dev switch**: `?points=0|5|40|2000` picks the dataset (default 40). `?dev=1` shows a small panel to switch 0 / 5 / 40 / 2000 and 3D / flat at runtime, plus a **live frame-time readout** (median, p95, fps over the last 60 rendered frames). Both work in the served build and in the standalone file (`riff-core-standalone.html?dev=1`). The 0 and 5 sets are fixed subsets, so tests are deterministic. The 5-set is built to show the rule: 3 in Ramot (an area), 2 more in Beer Sheva that roll up to the town. The 40-set contains areas at both levels, a rolled-up neighbourhood and towns below the minimum. 2,000 is generated on the fly for the performance test.

## Outside the map (BACKLOG, nothing deleted)
Teachers, clips, close friends and live location, matching, publishing a show, the business card, venue invitations, real partner places, heat map, day/night themes. Real chat: "שלח/י הודעה" is a stub.

## Layout
The map fills the page. A bottom sheet has three snaps (peek 64px = just the grip, half ≈52% = **the default**, full; on a map box under 420px tall, e.g. a landscape phone, it starts at peek), using the snap math from the old `useSnapSheet` as a pure tested function. It holds the filters, then the **list**. The **summary line is not visible**: it is a visually hidden live region (`role=status`) for screen readers, which also names the areas on the map with their counts. Sparse and empty messages stay visible through the town pills ("אין עדיין נגנים" / "אין התאמה") and the call-to-action block ("עוד אין נגנים ב<town>", "אין התאמה ב<town>"). The sheet scrollbar is thin and quiet (no arrow buttons); the chip row runs to the sheet edge, a part-chip peeks and the clipped edge fades; "דוגמה" is a small, quiet badge. The list is the accessible alternative to the map and shows the same items in the same order. Selecting an area, a place, a show or a list row opens its **card** in the sheet and centres the map on it, with padding for the sheet and accounting for pitch. Back returns to the list with focus restored to the row. The 3D toggle and "המיקום שלי" sit in a small control column on the map.
**Cards**, each with exactly one primary action:
- Musician: first name + initial, "דוגמה", instrument, level, **"בשכונת <name>"** ("בשכונה א" without a doubled word) or **"ב<town>"** for a town without neighbourhoods / an unknown neighbourhood — never "באזור <town>" — plus the distance from my area: **"באותה שכונה" / "שכונה סמוכה" / "~N ק״מ"** ("באותו יישוב" for a town), from neighbourhood centroids (adjacent = outlines within 300 m). Cards add ", <town>".
- Band: name, "דוגמה", genre, "חסרים: …", members. Action: **שלח/י הודעה** (stub).
- Show: title, "דוגמה", day and time, place. Action: **ניווט** (opens the place's coordinates in a maps app).
- Place: name, address (public business), categories, description, "נבדק ב־…", and "מקום מוזיקה" when it has a tower. Action: **לאתר** if it has a URL.

## Sparse map: exactly what shows at 0, 5 and 40 points
"Points" means musicians and bands. Anchors (7 places, the week's shows, the music-place towers in 3D) are always there, so the map is never blank. **Neighbourhood areas need ≥ 3 members, so with very few musicians the map shows fewer neighbourhoods, not weaker privacy; towns are always there.**

| | 0 points | 5 points | 40 points |
|---|---|---|---|
| Map | Anchors, and the six town areas, each "<town> · אין עדיין נגנים" | The six town areas (Beer Sheva says 5) and, zoomed in, one neighbourhood (רמות, 3). The other 2 roll up to the town | Town areas with their real counts (some 1–2); neighbourhood areas for the ones with ≥ 3; the rest roll up |
| Camera | Fits the anchors around the town | Town view | Town view, zoom ~11.5 |
| Summary line (screen readers only) | "עוד אין נגנים ב<town>, אבל יש כאן 3 מקומות והופעה ביום ה׳" | "4 נגנים ולהקה אחת באזור · להקה אחת מחפשת נגן · זמין/ה אחד/ת הערב" | "31 נגנים ו־5 להקות באזור · 5 להקות מחפשות נגן · 4 זמינים הערב" |
| List (1c-2) | Shows and places first, then **"הכי קרוב אלייך"** (the nearest towns that have people, none here), then the areas | All 5 as full rows, same neighbourhood → adjacent → the rest, tonight first inside each; anchors under them | "מה חסר" first, then musicians (same neighbourhood → adjacent neighbourhoods → the rest by km; tonight first inside each group); every musician is in the list **even when the area is hidden** |
| Call to action | **"להיות הראשון/ה באזור"** (opens the Card flow) + "לראות נגנים באזור קרוב" | Primary per card; footer "מכירים עוד נגנים ב<town>? להזמין" (stub) | Primary per card |
| Filters (1c-2) | People chips disabled | Enabled | Enabled |

## Privacy
- **Exact addresses are never shown or stored.** A musician or band carries **only a town and a neighbourhood id** picked from a list. There is **no coordinate, no hashed or derived point, and nothing finer than a neighbourhood**, in the fixtures, the code or the map data. A test asserts this.
- **MIN_GROUP (1 for now)** decides when a neighbourhood is drawn; nothing finer than a neighbourhood is ever shown. A town is always drawn (with its real count).
- Area outlines are approximate public geography (OpenStreetMap), not a person's location, and are labelled "אזור משוער".
- Cards say "בשכונת <name>, <town>" or "ב<town>", never anything finer. Distances for people are from AREA centroids only.
- **"המיקום שלי"** asks for permission **only when tapped** (off by default). The single reading is turned **on the device** into a neighbourhood id (point-in-polygon against the shipped outlines), else a pilot town (inside its outline), else "outside the pilot". **Only the area id is kept, in localStorage `riff-area`; the coordinates are dropped at once, never stored or sent.** The result is confirmed in a toast (a thin strip at the top of the map, cream, small text, one line that wraps to two on a narrow screen or a large font, never clipped, gone after ~5 s; "אתם ברמות, באר שבע" / "אתם בעומר"), marked on the map as "my area" (its pill: thick outline + the words "האזור שלי", always drawn), the camera flies to it, and the list is sorted by proximity to it. A page that is not https (or localhost), e.g. a file: or content: page opened from a chat app, is **blocked before asking**: "כדי להשתמש במיקום, פתחו את האתר בדפדפן" (never "אין הרשאה"). Denied, unsupported, failed or outside: a short plain line. Each has a small "בחירת אזור" link that opens the **area picker** (the area chip "רמות, באר שבע ▾" at the start of the sheet's chip row → town → neighbourhood, saved on the device). Picking an area does the same as locating.

## Tile resilience (this phase)
- Proxy: **serve stale on error**. If upstream fails and any cached copy exists, return it whatever its age. Unit tested.
- Client states: **loading** (text status; the list is usable at once because the data is local); **error** (the style hasn't loaded in 8 s or failed: "המפה לא נטענה" + retry, **and the list and cards keep working**); **offline** (the `offline` event or a burst of tile errors after load: a banner "אין חיבור — מוצג מה שנשמר", and the map stays); **location denied** (above).
- Pre-warming the 716 pilot tiles and self-hosting are in BACKLOG (pre-launch hardening).

## Build order (1c, re-split)
- **1c-1, first delivery: the map and the 3D scene.**
  - Regenerated fixtures.
  - Hebrew base map.
  - GeoJSON sources and `addImage` icons (person points and clusters, later replaced by areas in 1c-1b).
  - The 3D scene (buildings, demo spotlight towers, toggle, automatic fall-back, reduced motion).
  - Loading and error states, the dev switch.
  - Proxy serve-stale.
  - The attribution tap target.
  - Performance numbers for 3D vs flat.
- **1c-1b (done)**: areas instead of person points (data, rules, layers, panel), the dev frame-time readout, and the tower-pin fix (the pin sits on top of the tower in 3D).
- **1c-2 (this step)**: the sheet, list and cards, filters (including tonight), sparse states and CTAs, location, the offline banner, keyboard and screen-reader work.
- **1d**: independent review against the Definition of Done, then fixes.

## Definition of Done (measurable)
1. At 360px: no horizontal overflow, and no interactive control under 44×44px, **including the MapLibre attribution button** (it stays visible; the target is enlarged with CSS) and the 3D toggle.
2. Full RTL. Base-map labels are Hebrew (`name:he`) at zooms 8, 10, 12, 14 and 16, **in both 3D and flat**, checked by screenshot. Hebrew shapes correctly in the served build and in the standalone file.
3. **Performance with 2,000 points** (areas are a handful of polygons, so this now mostly measures the base map and 3D): the same scripted pan and zoom in a mobile emulation profile (Pixel-class viewport, 4× CPU throttle), run **in flat and in 3D**: at town zoom ~11.5, and at z15 with buildings raised. Report median and p95 frame time and long tasks for each of the four runs. Targets: flat median ≤ 16.7 ms and p95 ≤ 33 ms; 3D p95 ≤ 33 ms (the auto-fall-back threshold). The software-GL caveat is reported with the numbers. Also test that the automatic fall-back triggers when frames are slow (simulated) and doesn't when they are fast.
4. States work and are tested: loading, empty (0 points), filter-empty, error (style failed, list still works), offline banner, location denied, automatic switch to flat (with its notice).
5. Keyboard and screen reader: a "דלג/י לרשימה" skip link. Every point is reachable as a list row, and every row, chip, card action, snap control and the 3D toggle is keyboard operable. Focus goes back to the row after a card closes. Areas are announced in the summary line and every musician is reachable as a list row, including those in hidden areas. The sheet grip is a button with a state. Tonight status is in the text, not only the colour.
6. With `prefers-reduced-motion`: instant camera moves and mode switches, no grow-in of buildings or towers, no sheet animation.
7. Tests: unit tests (area grouping and the ≥3 rule, filters including tonight, summary/sparse logic, nearestSnap, spotlight selection, the fall-back decision, stale-cache proxy); e2e (playwright-core) for 0 / 5 / 40 points, select → card → back, filters, the error state, 3D toggle, and the standalone file; zero console errors.
8. Budget: shell ≤ ~72 KB gzip, map chunk ≤ ~350 KB gzip (`npm run budget`).
9. Code shape: MapView, scene (3D), MapSheet, PersonCard (and the band/show/place cards), Filters, DevPanel and hooks in separate files. No component over ~200 lines.
10. Fixture honesty: every synthetic person, band and show shows "דוגמה"; no person images exist anywhere; no place is called a partner or given an invented event.
11. **Privacy tests**: no person or band in the fixtures or the generated 2,000-set has a coordinate field; the only location fields are `town` and `neighborhood` (an id from the catalog or null); every NEIGHBOURHOOD area built from the 0, 5, 40 and 2,000 sets has ≥ 3 members, **every town is always an area** (any count, including none), and no map feature has a person's id.
12. **Areas**: pills show name + count + at most 2 instrument icons (+ the red dot for tonight); every area has the same tint and outline in 3D and flat (a test compares the paint) and **no layer draws a glow, wash or red outline**; the selected area's pill is inverted; "N זמינים הערב" is text in the card and rows; a town area opens its list; pills sit above pins in layer order; zoom switches between town and neighbourhood level.
13. **Dev panel** shows a live frame-time readout; in 3D the place pin sits on top of its tower.
