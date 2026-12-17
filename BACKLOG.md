# Backlog (deferred, nothing deleted)

Items come from the old RIFF app (`app/`, read-only reference). A feature leaves this list only through `FEATURE-PROTOCOL.md`.

## Map (decided to be outside the core map; Phase 1 will confirm)
- Teachers on the map
- Clips on the map
- Close friends and live location sharing
- Matching
- Publishing a show
- Business card
- Heat map layer, day/night map themes
- Venue invitations; real RIFF-partner places (spotlight towers on real businesses need an actual partnership)
- Close friends / live location: reuse the old `server/near.mjs` privacy design (off by default, fuzzed circles for non-friends, delete on switch-off)

- Neighbourhoods for the other five towns (none exist in OSM today; revisit if they get added)
- Re-fetch neighbourhood outlines periodically (`scripts/fetch-areas.mjs`, then `build-areas.mjs`)

## Profile (deferred by owner decision, 2026-12-17)
- Weekly availability grid (7 days × morning / afternoon / evening) and its use in ranking: until real people exist
- This-or-that duels and the "player type" result: until real people exist
- Songs I can play, influences, an avatar choice
- The `fit()` list ordering (PROFILE-SPEC §1): until real people exist
- Profile accounts (storage option B): auth, database, legal review for minors

## Other tabs
- בית (home feed)
- הלהקה (band room, chat, weekly board)
- Show the הלהקה tab only to band members (requested 2026-12-15; not now)
- לומדים (learning paths, homework, league)
- אני (profile, activity)

## Pre-launch hardening
- Pre-warm the map tile cache for the pilot area (716 tiles, z7–14, bbox 34.5–35.0E / 31.15–31.55N); measure its size
- Self-hosted tiles (local tile folder or a PMTiles extract) behind the same `/api/map` route, with `MAP_ORIGIN` made configurable

## Platform
- Auth, SQLite/database, payments, notifications (explicitly not before the features that need them)
- Business/venue accounts and invitations
- Design extras: illustrations, animations, themes (none requested)
- **Design phase**: richer instrument art (3D) and richer instrument sounds for the Card flow; today it uses the existing icons and short generated tones

## Pre-launch decisions (must be decided before real users)
- **Nickname moderation**: filter offensive words (Hebrew, Arabic, English, and common spellings around a filter) before any shared or backend step. Today a nickname is only seen on its own device.
- **MIN_GROUP** (`shared/groups.js`): now 1, so a neighbourhood with a single musician is drawn and named. Decide the real minimum before real people are on the map (privacy of a lone teenager in a small neighbourhood).
- **Ages**: fixtures show ages 13–17; decide what is shown, to whom, and any parental-consent rules.
- **Tile hardening**: OpenFreeMap direct from the standalone file; proxy cache + serve-stale on the server. Decide self-hosting / pre-warm / rate limits before launch.

## Design phase (deferred by owner decision, 2026-12-17)
- The map's functionality is closed; its look stays "comfortable, not beautiful". A dedicated design phase (visual polish of every feature) will be started explicitly by the owner at the end. Do no design polish before then.
