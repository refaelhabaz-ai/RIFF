// Pure sheet math. Three resting heights; a release snaps to the nearest one after projecting the finger's velocity.
export const SNAPS = ['peek', 'half', 'full']
export const SNAP_LABEL = { peek: 'מצומצם', half: 'חצי', full: 'מלא' }
export const PEEK = 64 // just the grip (the summary line is for screen readers only)

/** Pixel heights of the three snaps for a map `containerH` px tall. */
export function snapSizes(containerH) {
  const full = Math.max(PEEK + 168, containerH - 64)
  return { peek: PEEK, half: Math.round(Math.min(full - 60, Math.max(PEEK + 148, containerH * 0.52))), full }
}
/** Which snap a release lands on: `h` = current height, `v` = velocity in px/s (positive = moving up), projected 180 ms ahead. */
export function nearestSnap(sizes, h, v = 0) {
  const p = Math.min(sizes.full, Math.max(sizes.peek, h + v * 0.18))
  return SNAPS.reduce((best, s) => Math.abs(sizes[s] - p) < Math.abs(sizes[best] - p) ? s : best)
}
/** Keyboard: one step up or down the snaps, stopping at the ends. */
export const stepSnap = (snap, dir) => SNAPS[Math.min(2, Math.max(0, SNAPS.indexOf(snap) + dir))]
/** The grip button's own cycle: peek -> half -> full -> peek. */
export const cycleSnap = snap => SNAPS[(SNAPS.indexOf(snap) + 1) % 3]
