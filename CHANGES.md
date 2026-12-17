# CHANGES — toast robust at 320 px, doc sync, product decision

Delivery: `riff-core-standalone.html` (opens from disk) + this file.

## 1. Toast no longer clips
- The toast text may now **wrap to a second line** (min-height 32 px, grows to ~50 px at 320 px with a 17 px font) instead of being cut with "…". The ✕ is always shown (the measuring code is gone).
- The map controls step down to 64 px (116 px under the offline banner) so they never sit under a two-line toast.
- Verified at **320 px with the toast font forced to 17 px**: not clipped, inside the map, 6 px between the toast and the controls. A new e2e check covers this.

## 2. FEATURES.md
- Map chunk updated 310.1 → **312.3 KB** gzip (current `npm run budget`).

## 3. Product decision (FEATURES.md + BACKLOG.md)
- The map's **functionality is closed**. The look stays "comfortable, not beautiful" and is **deferred to a dedicated design phase the owner starts explicitly at the end**. No design polish on any feature until then.
- MAP-SPEC.md wording for the toast updated to match.

## Tested
- `npm test`: 68/68.
- Sheet e2e on the standalone file: **79/79** (78 before + the new 320 px check).
- Not re-run: served-build e2e, map e2e, `npm run budget` (one build only: the standalone; the change is a few lines of JS/CSS).
- Not verified: a real phone.
