# RIFF core

A social network for young musicians in Israel (Hebrew, RTL, mobile-first), rebuilt one feature at a time.
Status: **Phase 0 — skeleton**. See `FEATURES.md`, `BACKLOG.md`, `FEATURE-PROTOCOL.md`.

## Run

```bash
npm install            # also copies the RTL text plugin to public/maplibre/
npm run build          # -> dist/
npm start              # http://127.0.0.1:8787  (serves dist/, /fixtures/*.json and the /api/map/* tile proxy)
```

Development with hot reload (run both):

```bash
npm start              # API + tile proxy on :8787
npm run dev            # Vite on :5173, proxies /api and /fixtures to :8787
```

Other commands:

```bash
npm test                      # unit + server tests (node:test)
node scripts/gen-fixtures.mjs # regenerate the synthetic fixtures (deterministic)
node scripts/fetch-areas.mjs && node scripts/build-areas.mjs   # one-time: neighbourhood outlines from OpenStreetMap -> shared/hoods.js
npm run build:standalone      # one HTML file: standalone/riff-core-standalone.html (opens from disk)
node tests/map.e2e.mjs [url]      # map e2e (needs playwright-core); a file:// standalone URL also works
node tests/sheet.e2e.mjs [url]    # sheet, list and cards e2e
node tests/profile.e2e.mjs [url]  # the Card flow and its payoff e2e
node tests/perf.mjs               # 3D vs flat frame times with 2,000 points (THROTTLE=4 POINTS=2000 env)
npm run budget                    # bundle budget check (after npm run build): shell, map, profile
```

## Layout

- `src/` — React 19 app (`Shell`, `BottomNav`, `MapView`), `tokens.css` is the whole design.
- `server/` — plain Node HTTP server: static files, fixtures, `mapproxy.mjs` (OpenFreeMap tile proxy with disk cache in `.cache/map`).
- `shared/` — `towns.js` and `places.js`, shared by the app and the fixture generator.
- `fixtures/` — synthetic data only: no real people, no photos.
- URL switches: `?points=0|5|40|2000`, `?dev=1` (dev panel), `?scene=3d|flat`. On the standalone file use `#dev=1`, or tap the title "גילוי" 5 times.
- The standalone page embeds the fixtures and loads tiles straight from OpenFreeMap.
