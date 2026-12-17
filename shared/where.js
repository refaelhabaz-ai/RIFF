// "Where" logic, all on-device and pure: which area a position falls in, area centroids, distance wording and place phrases.
// A person is only ever a town + neighbourhood id; positions here are public places' coordinates or the user's own reading, which
// is turned into an area id at once and dropped.
import { TOWN_IDS, TOWN_AREAS, HOOD_AREAS, areaById } from './areas.js'
import { km } from './towns.js'

/** Ray casting: is [lon, lat] inside a closed ring of [lon, lat]? */
export function inRing(lon, lat, ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
/** The area a position is in: a neighbourhood if inside one, else a pilot town if inside its outline, else null (outside the pilot). */
export function locate(lat, lon) {
  return HOOD_AREAS.find(h => inRing(lon, lat, h.ring))?.id ?? TOWN_AREAS.find(t => inRing(lon, lat, t.ring))?.id ?? null
}

const byId = new Map([...TOWN_AREAS, ...HOOD_AREAS].map(a => [a.id, a]))
export const isAreaId = id => typeof id === 'string' && byId.has(id)
export const townAreaOf = town => byId.get(TOWN_IDS[town])
/** The area an item belongs to: its neighbourhood if it has one, else its town. Places and shows: the neighbourhood they stand in, else their town. */
export function areaIdOf(item) {
  if (item.neighborhood && byId.has(item.neighborhood)) return item.neighborhood
  if (Number.isFinite(item.lat) && Number.isFinite(item.lon)) { const id = locate(item.lat, item.lon); if (id) return id }
  return TOWN_IDS[item.town ?? item.city]
}
/** [lon, lat] to measure from: public places and shows use their own point; people and bands only ever their AREA's centroid. */
export const centerOf = item => (item.kind === 'place' || item.kind === 'show') && Number.isFinite(item.lon) ? [item.lon, item.lat] : byId.get(areaIdOf(item)).center

// Two neighbourhoods are "adjacent" when their outlines come within 300 m of each other (OSM outlines share or nearly share borders).
const NEAR_EDGE_KM = 0.3
const adjacency = new Map(HOOD_AREAS.map(h => [h.id, new Set()]))
for (const a of HOOD_AREAS) for (const b of HOOD_AREAS) {
  if (a.id >= b.id || km(a.center, b.center) > 6) continue
  if (a.ring.some(p => b.ring.some(q => km(p, q) < NEAR_EDGE_KM))) { adjacency.get(a.id).add(b.id); adjacency.get(b.id).add(a.id) }
}
export const adjacent = (a, b) => adjacency.get(a)?.has(b) ?? false

/** The user's area as an object: { id, level, town, name, center }. */
export const myArea = id => { const a = byId.get(id) ?? byId.get(TOWN_IDS['באר שבע']); return { id: a.id, level: a.level, town: a.town, name: a.name, center: a.center } }

/** Distance from my area to an item, in km, and in words: "באותה שכונה" / "שכונה סמוכה" / "~N ק״מ" ("באותו יישוב" for a town). */
export function distance(me, item) {
  const there = areaIdOf(item), d = km(me.center, centerOf(item))
  if (there === me.id) return { km: 0, rank: 0, label: me.level === 'hood' ? 'באותה שכונה' : 'באותו יישוב' }
  if (me.level === 'hood' && adjacent(me.id, there)) return { km: d, rank: 1, label: 'שכונה סמוכה' }
  return { km: d, rank: 2, label: `~${Math.max(1, Math.round(d))} ק״מ` }
}

/** "בשכונת רמות" / "בשכונה א" (no doubled word) for a neighbourhood; "בעומר" for a town. */
export const inArea = a => (a.level === 'hood' ? (a.name.startsWith('שכונה ') ? `ב${a.name}` : `בשכונת ${a.name}`) : `ב${a.town}`)
/** The confirmation after "המיקום שלי": "אתם ברמות, באר שבע" / "אתם בשכונה א, באר שבע" / "אתם בעומר". */
export const youAreIn = a => (a.level === 'hood' ? `אתם ב${a.name}, ${a.town}` : `אתם ב${a.town}`)
export { areaById }

/** Where a musician or band is, in words: "בשכונת רמות" / "בשכונה א" when the neighbourhood is shown on the map, else "ב<town>".
    Never "באזור <town>" for someone whose neighbourhood is known (with MIN_GROUP = 1 every known neighbourhood is shown).
    `withTown` adds ", באר שבע" (cards). Never anything finer than a neighbourhood. */
export function placeLine(item, shownHoods, { withTown = false } = {}) {
  if (!item.neighborhood || !shownHoods.has(item.neighborhood)) return `ב${item.town}`
  return inArea(areaById(item.neighborhood)) + (withTown ? `, ${item.town}` : '')
}
