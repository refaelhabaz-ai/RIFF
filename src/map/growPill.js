/** The payoff: my area's pill grows in once (icon-size 0.6 → 1 over 300 ms). Nothing moves with reduced motion. */
export function growPill(map, id, reduced, ms = 300) {
  const L = 'area-pill-focus'
  if (reduced || !map?.getLayer(L)) return
  const t0 = performance.now()
  const step = now => {
    const k = Math.min(1, (now - t0) / ms), s = 0.6 + 0.4 * (1 - (1 - k) ** 3)
    map.setLayoutProperty(L, 'icon-size', k < 1 ? ['case', ['==', ['get', 'id'], id], s, 1] : 1)
    if (k < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
