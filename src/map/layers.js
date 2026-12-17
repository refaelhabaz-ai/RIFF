import { areaFeatures, anchorFeatures } from './features.js'
import { ensurePills } from './icons.js'
import { reducedMotion } from '../motion.js'

const EMPTY = { type: 'FeatureCollection', features: [] }
const TAN = '#c9a26b', TAN_LINE = '#a07a3f', TX = '#22201c'
const POLY = ['==', ['geometry-type'], 'Polygon'], POINT = ['==', ['geometry-type'], 'Point']
export const FADE = [11.5, 12.5] // zoom range where neighbourhood areas fade in over their town
export const HOOD_PILL_ZOOM = 12
const isTown = ['==', ['get', 'level'], 'town'], isHood = ['==', ['get', 'level'], 'hood'], plain = ['==', ['get', 'always'], 1]
const TINT = 0.22

/** Opacity of an area's tint by zoom. EVERY area has the same tint and the same dashed outline, in 3D and flat, whatever it holds
    (nothing about "available tonight" is drawn on an area). Towns never go away; a town that has neighbourhoods only thins its tint
    once they fade in, so the two do not stack. */
export const fillOpacity = ['interpolate', ['linear'], ['zoom'],
  FADE[0], ['case', isTown, TINT, 0],
  FADE[1], ['case', isHood, TINT, plain, TINT, TINT * 0.45]]
export const lineOpacity = ['interpolate', ['linear'], ['zoom'], FADE[0], ['case', isTown, 0.9, 0], FADE[1], 0.9]

/** Ground layers: the tinted areas. Added BEFORE the 3D buildings, so in 3D they simply sit on the ground under them. */
export function addAreaGround(map) {
  const before = map.getStyle().layers.find(l => l.type === 'symbol')?.id
  map.addSource('areas', { type: 'geojson', data: EMPTY })
  const add = layer => map.addLayer({ source: 'areas', ...layer }, before)
  add({ id: 'area-fill', type: 'fill', filter: POLY, paint: { 'fill-color': TAN, 'fill-opacity': fillOpacity } })
  add({ id: 'area-line', type: 'line', filter: POLY, layout: { 'line-join': 'round' }, paint: { 'line-color': TAN_LINE, 'line-width': 1.5, 'line-dasharray': [2, 2], 'line-opacity': lineOpacity } })
}

/** Top layers, in drawing order: anchors (places, shows), then the area pills. Placement runs from the top layer down, so a pill is
    placed before any place label and wins every collision; neighbourhood pills sit above town pills. Pins themselves never hide. */
export function addTopLayers(map) {
  map.addSource('anchors', { type: 'geojson', data: EMPTY })
  map.addLayer({ id: 'places', type: 'symbol', source: 'anchors', filter: ['==', ['get', 'kind'], 'place'], layout: {
    'icon-image': ['get', 'icon'], 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'icon-ignore-placement': true,
    'text-field': ['get', 'label'], 'text-font': ['Noto Sans Regular'], 'text-size': 12, 'text-anchor': 'top', 'text-offset': [0, 0.35], 'text-optional': true, 'text-max-width': 8 },
    paint: { 'text-color': TX, 'text-halo-color': '#faf6f1', 'text-halo-width': 1.6 } })
  map.addLayer({ id: 'shows', type: 'symbol', source: 'anchors', filter: ['==', ['get', 'kind'], 'show'], layout: { 'icon-image': 'show', 'icon-offset': [20, -26], 'icon-allow-overlap': true, 'icon-ignore-placement': true } })
  const pill = (id, filter, extra = {}) => map.addLayer({ id, type: 'symbol', source: 'areas', filter, layout: { 'icon-image': ['get', 'pill'], 'symbol-sort-key': ['-', 0, ['get', 'n']], 'icon-allow-overlap': false, 'icon-padding': 2 }, ...extra })
  const plainPill = ['==', ['get', 'focus'], 0]
  pill('area-pill-town', ['all', POINT, isTown, plainPill])
  pill('area-pill-hood', ['all', POINT, isHood, plainPill], { minzoom: HOOD_PILL_ZOOM })
  // "my area" and the selected area: at every zoom, never dropped by a collision, placed before every other pill and label
  map.addLayer({ id: 'area-pill-focus', type: 'symbol', source: 'areas', filter: ['all', POINT, ['==', ['get', 'focus'], 1]], layout: { 'icon-image': ['get', 'pill'], 'icon-allow-overlap': true } })
  for (const id of ['area-fill', 'area-pill-town', 'area-pill-hood', 'area-pill-focus', 'places', 'shows']) {
    map.on('mouseenter', id, () => { map.getCanvas().style.cursor = 'pointer' })
    map.on('mouseleave', id, () => { map.getCanvas().style.cursor = '' })
  }
}

export const PILL_LAYERS = ['area-pill-focus', 'area-pill-town', 'area-pill-hood']
/** What a tap landed on, top-most first: an area PILL (they draw above the pins), then a place/show pin, then an area fill.
    Among areas: below z12 the town wins, from z12 the neighbourhood. */
export function hitAt(map, point) {
  const wantTown = map.getZoom() < HOOD_PILL_ZOOM
  const rank = f => ((f.properties.level === 'town') === wantTown ? 0 : 1)
  const pill = map.queryRenderedFeatures(point, { layers: PILL_LAYERS }).sort((a, b) => rank(a) - rank(b))[0]
  if (pill) return { type: 'area', id: pill.properties.id }
  const pin = map.queryRenderedFeatures([[point.x - 12, point.y - 12], [point.x + 12, point.y + 12]], { layers: ['places', 'shows'] })[0]
  if (pin) return { type: pin.properties.kind, id: pin.properties.id }
  const fill = map.queryRenderedFeatures(point, { layers: ['area-fill'] }).sort((a, b) => rank(a) - rank(b))[0]
  return fill ? { type: 'area', id: fill.properties.id } : null
}

let token = 0
/** Feeds the area sources. `opts` = { selectedId, filtered, mineId }: the selected area's pill is drawn inverted. Pill images are made first, so a pill never appears without its picture. */
export async function setAreas(map, areas, opts = {}) {
  const mine = ++token
  await ensurePills(map, areas, opts)
  if (mine !== token) return
  map.getSource('areas')?.setData(areaFeatures(areas, opts))
}
export const setAnchors = (map, dataset) => map.getSource('anchors')?.setData(anchorFeatures(dataset))
export { reducedMotion }
