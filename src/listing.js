// The discovery list, as pure data: filters, the summary line, the sections and their order. No React, no map.
import { TOWNS } from '../shared/towns.js'
import { instrumentsOf } from '../shared/profile.js'
import { placeLine } from '../shared/groups.js'
import { distance, townAreaOf, areaIdOf, areaById, inArea, myArea } from '../shared/where.js'
import { isThisWeek, dayWord } from './shows.js'

export const NEAR_KM = 20
export const CHIPS = [['all', 'הכול'], ['tonight', 'זמינים הערב'], ['looking', 'מחפשים להקה'], ['missing', 'להקות שחסר בהן נגן'], ['shows', 'הופעות השבוע']]
export const NO_FILTER = { chip: 'all', instrument: '' }
export { INSTRUMENTS as INSTRUMENT_LIST } from '../shared/profile.js'
export const DEFAULT_AREA = 't-bs'
export const isBand = x => 'genre' in x

/** A chip is disabled when it could never match anything in this dataset (no musicians / no bands at all). "All" and "shows" are always on. */
export function chipEnabled(id, { people = [], bands = [] }) {
  if (id === 'all' || id === 'shows') return true
  return id === 'missing' ? bands.length > 0 : people.length > 0
}

/** Applies a chip and an instrument to the items. Instrument: musicians who play it AND bands that are missing it.
    The "shows" chip hides musicians and bands in the LIST and keeps this week's shows; the other chips leave shows alone. */
export function filterItems({ people = [], bands = [], shows = [] }, { chip = 'all', instrument = '' } = NO_FILTER, now = new Date()) {
  let p = people, b = bands, s = shows
  if (chip === 'tonight') { p = p.filter(x => x.availableTonight); b = [] }
  else if (chip === 'looking') { p = p.filter(x => x.lookingFor === 'band'); b = [] }
  else if (chip === 'missing') { p = []; b = b.filter(x => x.lookingFor?.length) }
  else if (chip === 'shows') { p = []; b = []; s = s.filter(x => isThisWeek(x, now)) }
  if (instrument) { p = p.filter(x => instrumentsOf(x).includes(instrument)); b = b.filter(x => x.lookingFor?.includes(instrument)) }
  return { people: p, bands: b, shows: s }
}
/** What the MAP is fed: the "shows" chip never hides musicians on the map, so for it the chip counts as "all". */
export const mapFilter = f => (f.chip === 'shows' ? { ...f, chip: 'all' } : f)
export const mapFiltered = f => mapFilter(f).chip !== 'all' || !!f.instrument
export const hasFilter = f => f.chip !== 'all' || !!f.instrument

const count = (n, one, many) => (n === 1 ? one : `${n} ${many}`)
const kindOf = x => (x.kind ? x.kind : isBand(x) ? 'band' : 'person')
const byName = (a, b) => (a.name ?? a.title).localeCompare(b.name ?? b.title, 'he')

/** Distance from my area to anything (km + words). People and bands are measured from their AREA's centroid only. */
export const distOf = (me, item, kind = kindOf(item)) =>
  kind === 'area' ? distance(me, { neighborhood: item.level === 'hood' ? item.id : null, town: item.town }) : distance(me, { ...item, kind })
const near = (me, kind) => (a, b) => distOf(me, a, kind).km - distOf(me, b, kind).km || byName(a, b)

/** The one line for screen readers (the visible sheet has no summary). `data` is the UNFILTERED dataset, `me` = myArea(id). */
export function summaryLine(data, f, me, now = new Date()) {
  const list = filterItems(data, f, now), inScope = x => distOf(me, x).km <= NEAR_KM, town = me.town
  const P = list.people.filter(inScope), B = list.bands.filter(inScope)
  if (f.chip === 'shows') {
    const S = list.shows.filter(x => distOf(me, x, 'show').km <= NEAR_KM)
    return S.length ? `${count(S.length, 'הופעה אחת', 'הופעות')} השבוע ב${town} והסביבה` : `אין הופעות השבוע ב${town}`
  }
  if (!P.length && !B.length) {
    if (hasFilter(f)) return `אין התאמה ב${town}`
    const places = data.places.filter(p => p.city === town).length
    const S = filterItems({ shows: data.shows }, { chip: 'shows' }, now).shows.filter(s => s.town === town)
    const bits = [places && `יש כאן ${count(places, 'מקום אחד', 'מקומות')}`, S.length && `${S.length === 1 ? `הופעה ${dayWord(S[0].startsAt, now)}` : 'הופעות השבוע'}`].filter(Boolean)
    return bits.length ? `עוד אין נגנים ב${town}, אבל ${bits.join(' ו')}` : `עוד אין נגנים ב${town}`
  }
  const K = B.filter(b => b.lookingFor?.length).length, J = P.filter(p => p.availableTonight).length
  const parts = [P.length && count(P.length, 'נגן אחד', 'נגנים'), B.length && count(B.length, 'להקה אחת', 'להקות')].filter(Boolean)
  const who = parts.join(/^\d/.test(parts[1] ?? '') ? ' ו־' : ' ו')
  return [`${who} ב${town} והסביבה`, K && (K === 1 ? 'להקה אחת מחפשת נגן' : `${K} להקות מחפשות נגן`), J && (J === 1 ? 'זמין/ה אחד/ת הערב' : `${J} זמינים הערב`)].filter(Boolean).join(' · ')
}

const row = (me, item, kind = kindOf(item)) => { const d = distOf(me, item, kind); return { key: `${kind}:${item.id}`, kind, item, km: d.km, rank: d.rank, dist: d.label } }
const sec = (id, title, rows) => (rows.length ? [{ id, title, rows }] : [])

/** The list, as sections of keyed rows, ordered by PROXIMITY TO MY AREA (people: their area's centroid; places/shows: their point).
    People nearby:  "מה חסר" (bands missing someone) -> musicians (nearest first; same distance: tonight first) -> "באזורים נוספים" -> shows -> places -> areas.
    Nobody nearby:  shows and places first, then "הכי קרוב אלייך" (the nearest towns that have people), the far ones, then areas.
    Every musician is a row. Nothing is capped here; the view renders it in steps. */
export function buildListing(data, f, me, groups, now = new Date()) {
  const list = filterItems(data, f, now), nearby = x => distOf(me, x).km <= NEAR_KM
  const P = list.people.filter(nearby), B = list.bands.filter(nearby), nr = near(me)
  const far = [...list.people, ...list.bands].filter(x => !nearby(x)).sort(nr)
  const missing = B.filter(b => b.lookingFor?.length).sort(nr)
  // me first (my own Card), then same neighbourhood, then adjacent ones, then the rest; inside each of those groups tonight first, then by km
  const tonight = x => (x.availableTonight ? 0 : 1)
  const musicians = [...P, ...B.filter(b => !b.lookingFor?.length)].map(x => [x, distOf(me, x)])
    .sort(([a, da], [b, db]) => (b.self ? 1 : 0) - (a.self ? 1 : 0) || da.rank - db.rank || tonight(a) - tonight(b) || da.km - db.km || byName(a, b)).map(([x]) => x)
  const shows = sec('shows', 'הופעות השבוע', list.shows.filter(s => isThisWeek(s, now)).sort((a, b) => distOf(me, a, 'show').km - distOf(me, b, 'show').km || a.startsAt - b.startsAt).map(s => row(me, s, 'show')))
  const places = sec('places', 'מקומות', [...data.places].sort(near(me, 'place')).map(p => row(me, p, 'place')))
  const areas = sec('areas', 'אזורים', [...groups.areas].sort(near(me, 'area')).map(a => row(me, a, 'area')))
  const towns = Object.keys(TOWNS).filter(t => t !== me.town).map(t => { const a = townAreaOf(t); return { id: t, town: t, name: t, d: distOf(me, a, 'area'), n: groups.areas.find(x => x.id === a.id)?.members.length ?? 0 } })
    .filter(t => t.n > 0).sort((a, b) => a.d.km - b.d.km)
  const closest = sec('closest', 'הכי קרוב אלייך', towns.map(t => ({ key: `town:${t.town}`, kind: 'nearTown', item: t, km: t.d.km, dist: t.d.label })))
  const farRows = sec('far', 'באזורים נוספים', far.map(x => row(me, x)))
  const nobody = !P.length && !B.length
  const state = !nobody ? 'normal' : f.chip === 'shows' ? 'shows' : hasFilter(f) ? 'noMatch' : 'zero'
  const sections = { normal: [...sec('missing', 'מה חסר', missing.map(b => row(me, b))), ...sec('musicians', 'נגנים ולהקות', musicians.map(x => row(me, x))), ...farRows, ...shows, ...places, ...areas],
    shows: [...shows, ...areas], zero: [...shows, ...places, ...closest, ...farRows, ...areas], noMatch: [...farRows, ...areas] }[state]
  return { state, summary: summaryLine(data, f, me, now), sections, rowCount: sections.reduce((n, s) => n + s.rows.length, 0), nearestMatch: far[0] ?? null }
}

/** Row text for where: people "בשכונת רמות · שכונה סמוכה" / "בעומר · ~6 ק״מ"; places and shows say the area they stand in. */
export function whereLabel(r, shownHoods) {
  const it = r.item
  const base = r.kind === 'show' || r.kind === 'place' ? inArea(areaById(areaIdOf({ ...it, kind: r.kind }))) : r.kind === 'area' ? null : placeLine(it, shownHoods)
  return [base, r.dist].filter(Boolean).join(' · ')
}
export { myArea }
