# Feature protocol

Every feature goes through the same loop, in order:

1. **Audit** what exists: the old code (read-only) and the market. Write a short, concrete audit: what is good and kept, what is bad, what is dropped, what is deferred to BACKLOG.
2. **Spec** — half a page: the feature's single job, what is inside and outside, privacy, and a measurable **Definition of Done**.
3. **Build** — small components in separate files. Nothing that wasn't requested: no extra features, animations or design.
4. **Tests** — unit tests for pure functions, e2e for the main flow, no console errors. Run only the relevant tests; one full run per change.
5. **Independent review** — a separate subagent that has not seen the work checks it against the Definition of Done and returns a list of gaps. Fix them.
6. **Delivery** — standalone HTML + `CHANGES.md` (what changed, what was tested with numbers, what was not tested). Attach to a GitHub Release, or to the conversation if Releases are blocked.

A new feature starts only after the previous one is approved.

Efficiency: targeted reads (offset/limit or grep), one build per phase, few screenshots, small separate changes, don't re-research settled decisions.
