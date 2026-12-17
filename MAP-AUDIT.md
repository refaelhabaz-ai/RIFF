# MAP-AUDIT — the old map (read-only audit, Phase 1a)

Sources read (old `app/`): `src/pilot/CommunityMap.jsx` (833 lines), `map-scene.js` (44), `MapSheetShows.jsx` (103),
`smap.css` (310) + `smap-sheet.css` (148), `src/lib/map-markers.js` (24), `server/mapproxy.mjs` (39), `server/near.mjs` (70),
`e2e/map-spotlight.e2e.mjs` (69). Line numbers below refer to `CommunityMap.jsx` unless noted.

## Your hypotheses, checked against the code

| # | Hypothesis | Verdict | Evidence |
|---|---|---|---|
| 1 | Every point is its own DOM Marker; degrades past a few hundred | **Confirmed, and worse than stated** | One `maplibregl.Marker` (a `<button>` with `innerHTML`) per person/show/band/place/clip/teacher (l.499). On every `moveend` (l.561–565) it runs viewport culling (`nearScreen`) and then a hand-written screen-space "stack" pass that calls `map.project()` for every candidate and compares it against every kept marker, which is O(n²) (l.485–497). At regional zoom all points are on screen, so 2,000 points means 2,000 DOM nodes and up to ~2M distance checks per pan. The authors had already hit this ("made moving slow", l.480). The fix stands: a GeoJSON source with `cluster: true` plus circle/symbol layers. |
| 2 | `clusters` layer sits on a `cluster:false` source, so it is dead | **Confirmed** | `addSource('people', { …, cluster: false })` (l.362). The `clusters`/`cluster-count` layers filter on `['has','point_count']` (l.365–366), which never matches. The click handler with `getClusterExpansionZoom` (l.367) and the theme code (l.145) can never fire. The "stack" DOM logic replaced real clustering and left this behind. |
| 3 | One 833-line file, 19 useState, mixing many concerns | **Confirmed. The count is 29 `useState` calls, 19 `useRef`, ~30 effects** | It mixes: people, teachers, clips (with `<video>` autoplay), shows, bands with a status system, places, businesses/venues/partners, close friends and live location, matching (`Why`, `matchPercent`), a heat map, day/night themes, 3D buildings and spotlight beacons, search, a mascot ("Piki") popping up messages, sounds and haptics, a show poster, and a "publish a show" flow. |
| 4 | Bottom sheet and tile-failure handling look solid | **Partly true** | *Sheet* (`useSnapSheet`, l.161–193): good snap math (projected position = height + velocity·200ms, nearest of hidden/half/full), pointer capture, rubber-band past the ends, `inert` + `aria-hidden` on the hidden pane, a keyboard-operable grip (Enter/Space). Worth keeping **as an idea and a pure function**, not as code: it is tied to `buzz`, the 3D mode and list/detail panes, and moves the DOM by hand. *Failure handling* (l.337–383): an 8s timeout, failure only if the **style** fails to load, `webglcontextlost`/`restored`, and a retry via `attempt`. The rule "a tile error must never replace a loaded map with the offline panel" is right and kept. Gaps: no `navigator.onLine`/`offline` signal, and once the style has loaded, a run of failing tiles gives the user no feedback at all (grey map, no message). |
| 5 | Public OpenFreeMap has no SLA; need a fallback | **True, the risk is real** | The proxy caches to disk (7 days for tiles, 6h for the style/TileJSON) but serves nothing once an entry expires and upstream is down. It re-fetches and returns 502. Proposal below. |
| 6 | Hebrew labels via `name:he` + RTL plugin at every zoom | **Mostly right, never tested** | `brand()` (l.119–135) sets every symbol layer's `text-field` to `coalesce(name:he, name)` and hides `shield`/`poi` layers. The RTL plugin loads from our own origin (l.56) with `lazy=false`. The only map e2e test (`map-spotlight`) **replaces the style with a background-only stub**, so labels, tiles and RTL were never covered by a test. Note: the `name` fallback shows Arabic or English for places with no `name:he`. Each zoom level needs checking in 1c. (Phase 0 found and fixed a related standalone bug: under `file://` the plugin must come from a `data:` URL, not a `blob:` one.) |

## Kept (as ideas or ported logic, rewritten small)
- Tile proxy + disk cache + path whitelist (already ported in Phase 0).
- Town-level positions: `spotOf(id, town, spread)` is a stable per-id hash around the town centre that never touches an address (l.61–67). Ported as a pure, tested function.
- `brand()`'s label rule: `coalesce(name:he, name)`, POI/shield layers hidden. Only the label part is kept. The day/night recolouring is dropped.
- Failure rules: a style-load timeout, the style error marks the map failed, tile errors never do, plus a retry button.
- Sheet snap math (hidden/half/full + velocity projection) as a pure `nearestSnap()` with unit tests. Keyboard-operable grip, `inert` on hidden content.
- A list alternative to the map: the old sheet already had a list pane. It becomes a first-class, accessible list.
- Map options worth keeping: `maxBounds` around the Negev, `dragRotate: false`, rotation disabled on touch, `pixelRatio ≤ 2`, `validateStyle: false`.
- `aria-label` wording per point kind ("להקה: … · עיר · מחפשים …") as a model for the list rows and the card.

## Bad, so dropped
- DOM markers with `innerHTML` drawing, `markerKey` caching, `nearScreen` culling and the O(n²) stacking pass (`map-markers.js` exists only to soften this).
- The dead `clusters` layers.
- The heat-map layer, the "arc" animation from you to a player, the day/night themes, the 3D buildings and beacons (`map-scene.js`, `add3d`), sounds, haptics, the mascot popup, illustrated SVG faces and photos on markers.
- A route-wide `role="application"` on the map with no keyboard path into the points.

## Deferred to BACKLOG (not deleted)
Teachers, clips, close friends and live location (`near.mjs`: its privacy design is good, with fuzzed circles for non-friends, off by default and deleted on switch-off, so keep it for later), matching ("why this match", %), publishing a show (`MapSheetShows.jsx` "three steps"), the business card, venue invitations and partner spotlights, 3D, and the heat map.

## Fallback strategy for tiles (proposal)
1. **Serve stale on error** (small change to the proxy): if upstream fails and a cached copy exists at any age, return it, so an outage never removes the map for anyone who has already loaded the area.
2. **Pre-warm the pilot area**: a script fetches z7–14 for the six towns' bounding box (34.5–35.0E, 31.15–31.55N). That is **716 tiles**. Size is estimated at a few tens of MB and still to be measured. One run fills the cache, so the pilot works through an upstream outage.
3. **Self-host when needed**: the same area as a local tile folder, or a PMTiles extract served by our server, with `MAP_ORIGIN` made configurable. No code change in the app, because it only ever talks to `/api/map`.
4. **Client**: if the style still fails, show the error state with a retry *and keep the list working*. The list needs no tiles.

## Market notes (general knowledge, not researched this session)
Musician-finding apps (e.g. BandMix, Vampr) are mostly list or swipe based. Map-first discovery appears in Snap Map, Strava and Meetup-style event maps. The lesson for RIFF is that the map is the overview, and the decision happens in a card or list. A sparse map has to lean on fixed anchors (places, shows) and a clear call to action instead of an empty canvas.

## Test coverage of the old map
One e2e (3D and spotlights, with a stubbed style, Edge by default) plus unit tests for `map-markers`. Nothing covered clustering, labels, failure or offline, keyboard, the list, or performance.
