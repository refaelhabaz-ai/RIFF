/** Hebrew-only base-map labels: name:he first, the local name only when there is no Hebrew one. */
export const HEBREW = ['coalesce', ['get', 'name:he'], ['get', 'name']]

/** Applied to the base style BEFORE MapLibre uses it (setStyle transformStyle), so the first tiles are already parsed right:
    - road-shield layers are removed, not hidden. The upstream filter ["<=", ["get", "ref_length"], 6] meets roads without
      ref_length and MapLibre's worker warned "Expected value to be of type number, but found null" while parsing the first tiles,
      before a load handler could hide them;
    - every label uses name:he. */
export function transformBaseStyle(style) {
  const layers = style.layers.filter(l => !/shield/.test(l.id)).map(l =>
    l.type === 'symbol' && l.layout?.['text-field'] ? { ...l, layout: { ...l.layout, 'text-field': HEBREW } } : l)
  return { ...style, layers }
}
