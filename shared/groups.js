import { TOWN_IDS, TOWN_AREAS, HOOD_AREAS, areaById } from './areas.js'
import { inArea } from './where.js'
import { instrumentsOf } from './profile.js'

/** THE one place the minimum group lives. 1 for now: every neighbourhood with at least one person is drawn.
    A pre-launch decision (BACKLOG "pre-launch decisions"); raise it and fewer neighbourhoods are drawn, their people roll up to the town. */
export const MIN_GROUP = 1
const plural = (n, one, many) => n === 1 ? one : `${n} ${many}`

/** Top instruments among the people of a group (by count, ties by name), at most `n` (the pill shows 2 icons). */
export const topInstruments = (members, n = 2) => {
  const c = new Map()
  for (const m of members) if (m.kind === 'person') for (const i of instrumentsOf(m)) c.set(i, (c.get(i) || 0) + 1)
  return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'he')).slice(0, n).map(x => x[0])
}

/**
 * Turns musicians and bands into the areas the map draws. No individual ever becomes a map feature.
 *  - town area: ALWAYS drawn, with its real count (0 included)
 *  - hood area: drawn only with >= `min` members; fewer roll up into the town (they are still counted in the town area)
 * `shownHoods` is the set of neighbourhood ids that got their own area. `keep` = area ids drawn even when empty (the user's own area).
 */
export function groupAreas({ people = [], bands = [] }, min = MIN_GROUP, keep = []) {
  const items = [...people.map(p => ({ ...p, kind: 'person' })), ...bands.map(b => ({ ...b, kind: 'band' }))]
  const make = (cat, members) => ({
    ...cat, members,
    people: members.filter(m => m.kind === 'person').length, bands: members.filter(m => m.kind === 'band').length,
    tonight: members.filter(m => m.availableTonight).length, instruments: topInstruments(members, 2),
  })
  const areas = [], shownHoods = new Set()
  for (const h of HOOD_AREAS) {
    const members = items.filter(m => m.neighborhood === h.id)
    if (members.length >= Math.max(1, min)) { areas.push(make(h, members)); shownHoods.add(h.id) }
    else if (keep.includes(h.id)) areas.push(make(h, [])) // shown, but nobody is placed in it (its few members still roll up)
  }
  for (const t of TOWN_AREAS) areas.push(make(t, items.filter(m => m.town === t.town)))
  return { areas, shownHoods }
}

/** Where a musician or band is, in words: "בשכונת רמות" / "בשכונה א" when the neighbourhood is shown on the map, else "ב<town>".
    Never "באזור <town>" for someone whose neighbourhood is known (with MIN_GROUP = 1 every known neighbourhood is shown).
    `withTown` adds ", באר שבע" (cards). Never anything finer than a neighbourhood. */
export function placeLine(item, shownHoods, { withTown = false } = {}) {
  if (!item.neighborhood || !shownHoods.has(item.neighborhood)) return `ב${item.town}`
  return inArea(areaById(item.neighborhood)) + (withTown ? `, ${item.town}` : '')
}

/** The text on an area's pill: "שכונה א · 5 נגנים · להקה אחת"; an empty area says so (or "אין התאמה" while a filter is on).
    The user's own area starts with "האזור שלי" (in words, not only the pill's outline). */
export function pillText(a, filtered = false, mine = false) {
  const name = mine ? `האזור שלי · ${a.name}` : a.name
  if (!a.people && !a.bands) return `${name} · ${filtered ? 'אין התאמה' : 'אין עדיין נגנים'}`
  const parts = [name]
  if (a.people) parts.push(plural(a.people, 'נגן אחד', 'נגנים'))
  if (a.bands) parts.push(plural(a.bands, 'להקה אחת', 'להקות'))
  return parts.join(' · ')
}
/** Cache key for the pill image: changes whenever anything drawn on it changes. */
export const pillKey = (a, { selected = false, filtered = false, mine = false } = {}) => `pill|${a.id}|${pillText(a, filtered, mine)}|${a.instruments.join(',')}|${a.tonight > 0 ? 1 : 0}|${mine ? 1 : 0}|${selected ? 1 : 0}`
export { TOWN_IDS }
