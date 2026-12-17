import { places as allPlaces } from '../shared/places.js'
import { HOOD_AREAS } from '../shared/areas.js'

// Dataset sizes count musicians + bands. 0 and 5 are fixed subsets (deterministic tests); 40 is the demo default.
const SPLIT = { 0: [0, 0], 5: [4, 1], 40: [34, 6] }
const INSTRUMENTS = ['גיטרה', 'בס', 'תופים', 'קלידים', 'שירה', 'כינור', 'חצוצרה', 'סקסופון']
const LEVELS = ['מתחיל/ה', 'ממשיך/ה', 'מתקדם/ת']
const TOWN_POOL = [...Array(11).fill('באר שבע'), ...Array(3).fill('עומר'), 'מיתר', 'מיתר', 'להבים', 'אופקים', 'אופקים', 'נתיבות']
const HOODS = HOOD_AREAS.map(h => h.id)

/** Deterministic synthetic extras for the 2,000-point performance test. Same shape as the fixtures: a town and a neighbourhood id, never coordinates. */
export function generate(n) {
  let seed = 7
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
  const pick = a => a[Math.floor(rnd() * a.length)]
  const where = () => { const town = pick(TOWN_POOL); return { town, neighborhood: town === 'באר שבע' && rnd() < 0.85 ? pick(HOODS) : null } }
  const nb = Math.round(n / 7), np = n - nb
  const people = Array.from({ length: np }, (_, i) => ({ id: `g${i}`, name: 'נגן לדוגמה', instrument: pick(INSTRUMENTS), level: pick(LEVELS), lookingFor: rnd() < 0.4 ? 'band' : rnd() < 0.4 ? 'jam' : null, ...where(), availableTonight: rnd() < 0.2, synthetic: true }))
  const bands = Array.from({ length: nb }, (_, i) => ({ id: `gb${i}`, name: 'להקה לדוגמה', genre: 'רוק', ...where(), lookingFor: [pick(INSTRUMENTS)], members: 3, synthetic: true }))
  return { people, bands }
}

/** Picks the dataset for ?points=N out of the loaded fixtures. Places are always all of them; shows too. */
export function buildDataset(fixtures, points = 40) {
  let people, bands
  if (points === 2000) ({ people, bands } = generate(2000))
  else { const [np, nb] = SPLIT[points] ?? SPLIT[40]; people = fixtures.people.slice(0, np); bands = fixtures.bands.slice(0, nb) }
  return { people, bands, shows: fixtures.shows, places: fixtures.places ?? allPlaces }
}
