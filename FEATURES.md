# Features

| Feature | Status | What's left |
|---|---|---|
| App shell (mobile frame, RTL, tokens, Heebo) | Done (Phase 0) | Nothing planned |
| Bottom nav, 5 tabs (aria-current, 44px targets, arrow/Home/End keys) | Done (Phase 0) | Tabs other than גילוי are empty pages by design |
| Tile proxy + disk cache (`/api/map/*`) | Ported (Phase 0) | Serve-stale-on-error and a fallback upstream: Phase 1 |
| Synthetic fixtures (40 people, 8 bands, 6 shows, 7 places) | Done (Phase 0) | Scale to 2,000 points for the performance test: Phase 1 |
| **גילוי — the map feature (Phase 1)** | **Done** (1a audit → 1b spec → 1c build → 1d independent review + fixes; closed 2026-12-16; rev. 5 follow-up: my area by neighbourhood, area picker, MIN_GROUP 1, distance words) | Nothing in scope. Verified here: 59 unit tests; e2e 38 map + 72 sheet on the served build, 36 + 71 on the standalone file; 360 / 320 / landscape layouts; 44px targets; RTL + Hebrew labels; privacy (town + neighbourhood only); keyboard + focus; reduced motion; offline/error/denied states; budget 70.3 / 312.3 KB. **Not verified**: a real phone (Android, iPhone Safari), a real screen reader (VoiceOver/TalkBack), real-GPU frame times (sandbox software GL misses the 16.7/33 ms targets), the thin scrollbar's look, a real flaky network. Stubs by design: messaging, invites, "be the first", availability data |
| Bundle split + budget check (`npm run budget`) | Done | Initial 70.3 KB gzip, map chunk 312.3 KB |
| Map audit (`MAP-AUDIT.md`) | Done (Phase 1a) | — |
| Map spec (`MAP-SPEC.md`) | Approved (rev. 4) | — |
| Map 1c-1: anchors, Hebrew labels, 3D scene (auto fall-back, toggle), loading/error states, dev switch | Done |
| Map 1c-1b: neighbourhood/town areas instead of person points (towns always shown, neighbourhoods ≥3, pills ≤2 icons, same look in 3D and flat, no glow), dev frame-time readout, pin-on-tower | Done |
| Map 1c-2 + polish + 1d review fixes: bottom sheet (3 snaps, default half), hidden summary line for screen readers, filters incl. "זמינים הערב", list, cards (musician, band, show, place, area), sparse states + CTAs (stubs), location button, offline banner, skip link, keyboard/focus | Done | Not yet: real messaging, real invites, real availability (all stubs); speed targets on real hardware |
| Proxy serve-stale-on-error | Done | — |
| **Profile & sign-up (Feature 2)** | Spec approved by the owner on 2026-12-17 (`PROFILE-AUDIT.md`, `PROFILE-SPEC.md`). **Done: PR 1 data model; PR 2 Card flow + payoff; PR 3 profile page** (my card, tonight switch, 3-state meter, About/When tabs, one edit screen, listed/sound settings, delete with a dialog, dev step counter). | PR 4 Depth cards one at a time (genres, needs, "about"). Not verified: a real phone, a real screen reader, real sound on a phone. |
| Home, band, learning, me | Not started | Deferred, see BACKLOG.md |

## Product decision (2026-12-17)
- **The map's functionality is closed.** Visual design is intentionally kept "comfortable, not beautiful" and is **deferred to a dedicated design phase that the owner starts explicitly at the end.** No design polish on any feature until the owner says so.
- **Update 2026-12-18:** the owner started the design phase. Phase A = profile, questionnaire, location step + design foundation (PROFILE-REDESIGN-SPEC.md, awaiting approval). Phase B = map and list, later (BACKLOG).
