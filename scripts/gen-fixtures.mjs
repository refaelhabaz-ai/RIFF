// Generates synthetic fixtures (deterministic). No real people, no photos, NO coordinates for people or bands:
// a person/band carries only a town and a neighbourhood id (Beer Sheva only, otherwise null). Run: node scripts/gen-fixtures.mjs
import { writeFile, mkdir } from 'node:fs/promises'
import { places } from '../shared/places.js'
import { HOOD_AREAS } from '../shared/areas.js'

let seed = 20261217
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
const pick = a => a[Math.floor(rnd() * a.length)]

const INSTRUMENTS = ['גיטרה', 'בס', 'תופים', 'קלידים', 'שירה', 'כינור', 'חצוצרה', 'סקסופון']
const GENRES = ['רוק', 'פופ', 'ג׳אז', 'בלוז', 'מטאל', 'פולק', 'היפ הופ', 'מזרחי']
const LEVELS = ['מתחיל/ה', 'ממשיך/ה', 'מתקדם/ת']
const FIRST = ['נועם', 'מאיה', 'איתי', 'שירה', 'יובל', 'תמר', 'אורי', 'ליאור', 'דנה', 'עידו', 'רוני', 'גל', 'נוי', 'אופיר', 'הילה', 'ירין', 'שקד', 'אביב', 'לירון', 'עומר']
const LAST_INITIAL = ['א', 'ב', 'ג', 'ד', 'כ', 'ל', 'מ', 'נ', 'ס', 'פ', 'צ', 'ר', 'ש', 'ת']
const TOWN_POOL = [...Array(11).fill('באר שבע'), ...Array(3).fill('עומר'), 'מיתר', 'מיתר', 'להבים', 'אופקים', 'אופקים', 'נתיבות']
// Skewed over the neighbourhoods, so some are crowded and some are below the minimum group (they roll up).
const HOOD_POOL = HOOD_AREAS.flatMap((h, i) => Array(Math.max(1, 6 - i)).fill(h.id))
const hoodFor = town => town !== 'באר שבע' || rnd() < 0.15 ? null : pick(HOOD_POOL)

// The 5-point set (4 musicians + 1 band) is built to show the rule: 3 in Ramot (an area), 2 more in Beer Sheva that roll up.
const FIXED = [['באר שבע', 'bs-ramot'], ['באר שבע', 'bs-ramot'], ['באר שבע', 'bs-ramot'], ['באר שבע', 'bs-center']]
const people = Array.from({ length: 40 }, (_, i) => {
  const [town, neighborhood] = FIXED[i] ?? (t => [t, hoodFor(t)])(pick(TOWN_POOL))
  const id = `p${String(i + 1).padStart(2, '0')}`, name = `${pick(FIRST)} ${pick(LAST_INITIAL)}׳`
  rnd() // this draw was the age, which is no longer collected (PROFILE-SPEC §4); kept so the rest of the data stays the same
  return {
    id, name,
    instruments: [pick(INSTRUMENTS)], level: pick(LEVELS), genres: [...new Set([pick(GENRES), pick(GENRES)])],
    lookingFor: rnd() < 0.45 ? 'band' : rnd() < 0.5 ? 'jam' : null,
    town, neighborhood,
    availableTonight: rnd() < 0.2, // stub data, not real availability
    synthetic: true,
  }
})

const bandNames = ['הדים', 'קו הרקיע', 'חול נע', 'שעת זהב', 'צליל מדבר', 'שבעה נחלים', 'ליל חמישי', 'פסנתר שבור']
const bands = bandNames.map((name, i) => {
  const [town, neighborhood] = i === 0 ? ['באר שבע', null] : (t => [t, hoodFor(t)])(pick(TOWN_POOL))
  return { id: `b${i + 1}`, name, genre: pick(GENRES), town, neighborhood, lookingFor: [...new Set([pick(INSTRUMENTS), pick(INSTRUMENTS)])].slice(0, 1 + Math.floor(rnd() * 2)), members: 2 + Math.floor(rnd() * 3), note: 'להקה לדוגמה', synthetic: true }
})

// Show times are RELATIVE (days from today + a local hour), so "tonight" and "this week" stay true whenever the page opens.
const WHEN = [[0, 21], [0, 20], [2, 20], [3, 21], [5, 20], [10, 20]]
// Invented shows are held only at demo places, so no real venue appears to host one.
const venues = places.filter(p => p.demo && (p.categories.includes('stage') || p.categories.includes('community')))
const shows = Array.from({ length: 6 }, (_, i) => {
  const v = venues[i % venues.length]
  return { id: `s${i + 1}`, title: `ערב מוזיקה ${i + 1}`, bandId: bands[i].id, placeId: v.id, town: v.city, lat: v.lat, lon: v.lon, dayOffset: WHEN[i][0], hour: WHEN[i][1], synthetic: true }
})

await mkdir('fixtures', { recursive: true })
const out = { people, bands, shows, places }
for (const [k, v] of Object.entries(out)) await writeFile(`fixtures/${k}.json`, JSON.stringify(v, null, 1) + '\n')
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])))
