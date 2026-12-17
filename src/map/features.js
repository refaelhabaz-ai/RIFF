import { pillKey } from '../../shared/groups.js'
import { isMusicPlace } from './scene.js'

const fc = features => ({ type: 'FeatureCollection', features })
const feature = (geometry, properties) => ({ type: 'Feature', properties, geometry })

/** Areas only. One polygon and one pill point per area. Properties hold counts and a pill key, never anyone's id or position. */
export function areaFeatures(areas, { selectedId = null, filtered = false, mineId = null } = {}) {
  const out = []
  for (const a of areas) {
    const props = { id: a.id, level: a.level, always: a.always ? 1 : 0, name: a.name, n: a.members.length, tonight: a.tonight > 0 ? 1 : 0, focus: a.id === selectedId || a.id === mineId ? 1 : 0, pill: pillKey(a, { selected: a.id === selectedId, filtered, mine: a.id === mineId }) }
    out.push(feature({ type: 'Polygon', coordinates: [a.ring] }, props), feature({ type: 'Point', coordinates: a.center }, props))
  }
  return fc(out)
}

export const placeIconOf = p => ['stage', 'practice', 'shop', 'learn', 'community'].find(c => p.categories.includes(c))

/** Anchors: places and shows. Never grouped, never hidden. `music` marks the places that get a tower in 3D. */
export function anchorFeatures({ places = [], shows = [] }) {
  return fc([
    ...places.map(p => feature({ type: 'Point', coordinates: [p.lon, p.lat] }, { id: p.id, kind: 'place', icon: 'pin-' + placeIconOf(p), label: p.demo ? `${p.name} (דוגמה)` : p.name, music: isMusicPlace(p) ? 1 : 0 })),
    ...shows.map(s => feature({ type: 'Point', coordinates: [s.lon, s.lat] }, { id: s.id, kind: 'show', icon: 'show' })),
  ])
}
