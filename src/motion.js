// Motion helpers (PROFILE-REDESIGN-SPEC §2.6): Web Animations only, no library. Reduced motion turns movement into a short fade or nothing.
export const reducedMotionQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)')
export const reducedMotion = () => reducedMotionQuery().matches

/** The durations and easings of tokens.css, for script-driven animation. */
export const MOTION = {
  tap: { duration: 120, easing: 'cubic-bezier(.2,.8,.2,1)' },
  select: { duration: 220, easing: 'cubic-bezier(.34,1.56,.64,1)' },
  step: { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' },
  reveal: { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' },
}
const FADE_MAX = 150

/** Keyframes as they play under reduced motion: only opacity is kept; null when nothing is left to animate. */
export function reduceFrames(frames) {
  const kept = frames.map(f => ('opacity' in f ? { opacity: f.opacity, ...(f.offset != null && { offset: f.offset }) } : null))
  return kept.every(Boolean) && kept.some(f => f.opacity !== kept[0].opacity) ? kept : null
}

/** Plays `frames` on `el` with a MOTION token (or {duration, easing}), never looping. Returns the Animation, or null when skipped. */
export function play(el, frames, token = MOTION.select, { reduced = reducedMotion(), delay = 0 } = {}) {
  if (!el?.animate) return null
  const t = typeof token === 'string' ? MOTION[token] : token
  if (!reduced) return el.animate(frames, { ...t, delay, iterations: 1, fill: 'backwards' })
  const fade = reduceFrames(frames)
  return fade ? el.animate(fade, { duration: Math.min(t.duration, FADE_MAX), easing: 'linear', iterations: 1, fill: 'backwards' }) : null
}

/** Screen-to-screen slide direction in RTL: going forward the new screen enters from the left. */
export const stepFrames = (forward, rtl = true) => {
  const from = (forward === rtl ? -1 : 1) * 24
  return [{ opacity: 0, transform: `translateX(${from}px)` }, { opacity: 1, transform: 'translateX(0)' }]
}
