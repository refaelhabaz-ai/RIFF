export const reducedMotionQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)')
export const reducedMotion = () => reducedMotionQuery().matches
