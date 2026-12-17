// Camera moves for a selection. People are only ever centred on their AREA, never on a point of their own.
const bbox = ring => ring.reduce(([a, b, c, d], [x, y]) => [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)], [Infinity, Infinity, -Infinity, -Infinity])

/** `bottom` = px of the map the sheet covers, so the target ends up in the visible part. `reduced` = no animation. */
export function focusOn(map, target, { bottom, reduced }) {
  if (!map) return
  const padding = { top: 76, bottom: bottom + 20, left: 24, right: 24 }, duration = reduced ? 0 : 600
  if (target.ring) {
    const [w, s, e, n] = bbox(target.ring)
    // fitBounds ADDS its padding to the map's own (the home view sets one for the controls and the sheet); asking for the full
    // amount again overflows a phone-sized map and MapLibre silently refuses to move. Ask only for what the map does not have yet.
    const cur = map.getPadding(), extra = Object.fromEntries(Object.entries(padding).map(([k, v]) => [k, Math.max(0, v - (cur[k] ?? 0))]))
    map.fitBounds([[w, s], [e, n]], { padding: extra, maxZoom: target.level === 'town' ? 12.4 : 14.8, duration })
  } else map.easeTo({ center: target.center, zoom: Math.max(map.getZoom(), 15), padding, duration })
}
