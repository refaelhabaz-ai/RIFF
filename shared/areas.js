import { TOWNS } from './towns.js'
import { HOODS } from './hoods.js'

// The only places a musician can be: a town, or (Beer Sheva only) a neighbourhood. Nothing finer exists in the data.
export const TOWN_IDS = { 'באר שבע': 't-bs', 'עומר': 't-omer', 'מיתר': 't-meitar', 'להבים': 't-lehavim', 'אופקים': 't-ofakim', 'נתיבות': 't-netivot' }

const hashStr = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)
const avg = ring => [ring.reduce((a, p) => a + p[0], 0) / ring.length, ring.reduce((a, p) => a + p[1], 0) / ring.length]

/** An approximate, slightly irregular outline (not a perfect circle) of radius rKm around a centre. Closed ring of [lon, lat]. */
export function blob(lon, lat, rKm, seed, n = 28) {
  const h = hashStr(seed), phase = (h % 628) / 100, k = 2 + (h >>> 8) % 3
  const ring = Array.from({ length: n }, (_, i) => {
    const a = 2 * Math.PI * i / n, r = rKm * (1 + 0.16 * Math.sin(k * a + phase))
    return [lon + Math.cos(a) * r / (111 * Math.cos(lat * Math.PI / 180)), lat + Math.sin(a) * r / 111]
  })
  return [...ring, ring[0]]
}

/** Convex hull (monotone chain) of [x, y] points, closed. */
export function convexHull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = list => { const h = []; for (const q of list) { while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q) } h.pop(); return h }
  const hull = [...half(p), ...half([...p].reverse())]
  return [...hull, hull[0]]
}
const grow = (ring, f) => { const [cx, cy] = avg(ring); return ring.map(([x, y]) => [cx + (x - cx) * f, cy + (y - cy) * f]) }

const hoodAreas = HOODS.map(h => ({ id: h.id, level: 'hood', town: h.town, name: h.name, ring: h.ring, center: avg(h.ring.slice(0, -1)) }))
const hasHoods = town => hoodAreas.some(h => h.town === town)
export const TOWN_AREAS = Object.entries(TOWNS).map(([town, t]) => {
  // Beer Sheva: the hull of its neighbourhoods. Other towns: an approximate blob around the centre.
  const ring = hasHoods(town) ? grow(convexHull(hoodAreas.filter(h => h.town === town).flatMap(h => h.ring)), 1.06) : blob(t.lon, t.lat, t.r * 1.15, town)
  return { id: TOWN_IDS[town], level: 'town', town, name: town, ring, center: avg(ring.slice(0, -1)), always: !hasHoods(town) }
})
export const HOOD_AREAS = hoodAreas
export const AREAS = [...TOWN_AREAS, ...HOOD_AREAS]
export const areaById = id => AREAS.find(a => a.id === id)
export const hoodsOf = town => HOOD_AREAS.filter(h => h.town === town)
export const hoodName = id => HOOD_AREAS.find(h => h.id === id)?.name ?? null
