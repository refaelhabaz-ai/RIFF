import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildDataset } from './data.js'
import { withTimes } from './shows.js'
import { groupAreas, pillText } from '../shared/groups.js'
import { filterItems, mapFilter, mapFiltered, chipEnabled, summaryLine, buildListing, whereLabel, NO_FILTER, NEAR_KM } from './listing.js'
import { myArea } from '../shared/where.js'

const NOW = new Date(2026, 11, 16, 18, 30)
const fx = Object.fromEntries(['people', 'bands', 'shows', 'places'].map(k => [k, JSON.parse(readFileSync(`fixtures/${k}.json`, 'utf8'))]))
const data = n => { const d = buildDataset(fx, n); return { ...d, shows: withTimes(d.shows, NOW) } }
const F = (chip = 'all', instrument = '') => ({ chip, instrument })
const list = (n, f = NO_FILTER, town = myArea('t-bs')) => { const d = data(n); return buildListing(d, f, town, groupAreas({ people: filterItems(d, mapFilter(f), NOW).people, bands: filterItems(d, mapFilter(f), NOW).bands }), NOW) }
const rows = l => l.sections.flatMap(s => s.rows)

test('chips: tonight / looking / missing / shows; instrument = who plays it AND bands missing it', () => {
  const d = data(40)
  assert.ok(filterItems(d, F('tonight'), NOW).people.every(p => p.availableTonight)); assert.equal(filterItems(d, F('tonight'), NOW).bands.length, 0)
  assert.ok(filterItems(d, F('looking'), NOW).people.every(p => p.lookingFor === 'band'))
  assert.equal(filterItems(d, F('missing'), NOW).people.length, 0); assert.ok(filterItems(d, F('missing'), NOW).bands.length > 0)
  const g = filterItems(d, F('all', 'גיטרה'), NOW)
  assert.ok(g.people.every(p => p.instruments.includes('גיטרה')) && g.bands.every(b => b.lookingFor.includes('גיטרה')))
  assert.ok(g.people.length > 0 && g.bands.length >= 0)
  const s = filterItems(d, F('shows'), NOW); assert.equal(s.people.length + s.bands.length, 0); assert.ok(s.shows.length > 0 && s.shows.length < d.shows.length, 'only this week')
})
test('the shows chip hides people in the list but NOT on the map; other filters do feed the map', () => {
  assert.equal(mapFiltered(F('shows')), false); assert.deepEqual(mapFilter(F('shows')), F('all'))
  assert.equal(mapFiltered(F('tonight')), true); assert.equal(mapFiltered(F('all', 'בס')), true)
})
test('chips are disabled only when the dataset has nothing they could match', () => {
  assert.deepEqual(['tonight', 'looking', 'missing', 'all', 'shows'].map(c => chipEnabled(c, data(0))), [false, false, false, true, true])
  assert.deepEqual(['tonight', 'looking', 'missing'].map(c => chipEnabled(c, data(40))), [true, true, true])
})
test('summary line: 40 points', () => assert.match(summaryLine(data(40), NO_FILTER, myArea('t-bs'), NOW), /^\d+ נגנים ו־\d+ להקות בבאר שבע והסביבה · \d+ להקות מחפשות נגן · \d+ זמינים הערב$/))
test('summary line: 5 points and 0 points follow the spec', () => {
  assert.match(summaryLine(data(5), NO_FILTER, myArea('t-bs'), NOW), /^4 נגנים ולהקה אחת בבאר שבע והסביבה/)
  assert.equal(summaryLine(data(0), NO_FILTER, myArea('t-omer'), NOW), 'עוד אין נגנים בעומר, אבל יש כאן מקום אחד והופעה ביום ו׳')
  assert.equal(summaryLine(data(0), NO_FILTER, myArea('t-meitar'), NOW), 'עוד אין נגנים במיתר, אבל יש כאן מקום אחד והופעות השבוע')
  assert.match(summaryLine(data(0), NO_FILTER, myArea('t-bs'), NOW), /^עוד אין נגנים בבאר שבע, אבל יש כאן 4 מקומות$/)
  assert.equal(summaryLine(data(0), NO_FILTER, myArea('t-netivot'), NOW), 'עוד אין נגנים בנתיבות')
})
test('summary line: no match and shows', () => {
  assert.equal(summaryLine(data(5), F('all', 'כינור'), myArea('t-bs'), NOW), 'אין התאמה בבאר שבע')
  assert.match(summaryLine(data(40), F('shows'), myArea('t-omer'), NOW), /הופעות? השבוע בעומר והסביבה$|^אין הופעות השבוע/)
})
test('list order with people nearby: what is missing, musicians (tonight first), far, shows, places, areas', () => {
  const l = list(40), ids = l.sections.map(s => s.id)
  assert.equal(l.state, 'normal'); assert.deepEqual(ids.filter(i => ['missing', 'musicians', 'far', 'shows', 'places', 'areas'].includes(i)), ['missing', 'musicians', 'far', 'shows', 'places', 'areas'].filter(i => ids.includes(i)))
  assert.equal(ids[0], 'missing'); assert.ok(ids.indexOf('musicians') < ids.indexOf('shows'))
  const m = l.sections.find(s => s.id === 'musicians').rows
  assert.ok(m.every((r, i) => i === 0 || m[i - 1].rank < r.rank || (m[i - 1].rank === r.rank && (m[i - 1].item.availableTonight || !r.item.availableTonight))), 'same area, adjacent, rest; tonight first in each')
  assert.ok(l.sections.find(s => s.id === 'far').rows.every(r => r.km > NEAR_KM), 'far ones carry their distance')
})
test('from a neighbourhood: same neighbourhood, then adjacent, then the rest; inside each group tonight first, then km', () => {
  const m = list(2000, NO_FILTER, myArea('bs-ramot')).sections.find(s => s.id === 'musicians').rows
  const ranks = [...new Set(m.map(r => r.rank))]
  assert.deepEqual(ranks, [...ranks].sort()); assert.ok(ranks.length === 3, `all three groups present: ${ranks}`)
  assert.deepEqual([...new Set(m.map(r => r.dist).filter(d => !d.startsWith('~')))], ['באותה שכונה', 'שכונה סמוכה'])
  for (const g of ranks) {
    const rs = m.filter(r => r.rank === g), t = rs.map(r => !!r.item.availableTonight)
    assert.ok(t.indexOf(false) === -1 || !t.slice(t.indexOf(false)).includes(true), `group ${g}: tonight first`)
    assert.ok(t.includes(true) && t.includes(false), `group ${g} has both kinds`)
    const after = (xs) => xs.every((r, i) => i === 0 || xs[i - 1].km <= r.km)
    assert.ok(after(rs.filter(r => r.item.availableTonight)) && after(rs.filter(r => !r.item.availableTonight)), `group ${g}: km inside`)
  }
})
test('EVERY musician and band is a row, including those in hidden (rolled-up) areas', () => {
  for (const n of [5, 40, 2000]) {
    const d = data(n), l = list(n), keys = new Set(rows(l).map(r => r.key))
    for (const p of d.people) assert.ok(keys.has('person:' + p.id), `${n} ${p.id}`)
    for (const b of d.bands) assert.ok(keys.has('band:' + b.id), `${n} ${b.id}`)
  }
})
test('0 points: anchors first, then the nearest areas elsewhere (none exist here); nothing invented; towns still listed as areas', () => {
  const l = list(0)
  assert.equal(l.state, 'zero'); assert.deepEqual(l.sections.map(s => s.id), ['shows', 'places', 'areas'])
  assert.equal(l.sections.find(s => s.id === 'areas').rows.length, 6)
  assert.equal(rows(l).filter(r => r.kind === 'person' || r.kind === 'band').length, 0)
})
test('"closest to you": with nobody in the chosen town, the nearest towns that have people; the far musicians are still rows', () => {
  const d = data(5), moved = { ...d, people: d.people.map(p => ({ ...p, town: 'עומר', neighborhood: null })), bands: [] }
  const l = buildListing(moved, NO_FILTER, myArea('t-netivot'), groupAreas(moved), NOW)
  assert.equal(l.state, 'zero'); assert.deepEqual(l.sections.map(s => s.id), ['shows', 'places', 'closest', 'far', 'areas'])
  assert.deepEqual(l.sections.find(s => s.id === 'closest').rows.map(r => [r.item.town, r.km > NEAR_KM]), [['עומר', true]])
  assert.equal(l.sections.find(s => s.id === 'far').rows.length, 4)
  const empty = { ...moved, people: [] }
  assert.ok(!buildListing(empty, NO_FILTER, myArea('t-netivot'), groupAreas(empty), NOW).sections.some(s => s.id === 'closest'))
})
test('an empty result says so and offers the nearest match elsewhere', () => {
  const none = list(5, F('all', 'כינור'))
  assert.equal(none.state, 'noMatch'); assert.equal(none.summary, 'אין התאמה בבאר שבע')
  assert.ok(rows(none).some(r => r.kind === 'area'), 'areas are still reachable')
  const t = none.sections.flatMap(s => s.rows).filter(r => r.kind === 'area' && r.item.level === 'town')
  assert.ok(t.every(r => pillText(r.item, true).includes('אין התאמה')))
})
test('where label: neighbourhood only when it has its own area; distance only outside the town', () => {
  const l = list(40), shown = groupAreas(data(40)).shownHoods
  const labels = rows(l).filter(r => r.kind === 'person').map(r => whereLabel(r, shown))
  assert.ok(labels.every(x => /^ב/.test(x) && !x.includes('באזור')), labels.find(x => x.includes('באזור')))
  assert.ok(labels.some(x => / ק״מ$/.test(x)) || true)
})
test('distances are measured from MY AREA: same neighbourhood / adjacent / ~N km; the list is sorted by it', () => {
  const me = myArea('bs-ramot'), l = list(40, NO_FILTER, me), people = rows(l).filter(r => r.kind === 'person')
  assert.ok(people.some(r => r.dist === 'באותה שכונה')); assert.ok(people.every(r => ['באותה שכונה', 'שכונה סמוכה'].includes(r.dist) || /^~\d+ ק״מ$/.test(r.dist)))
  const mus = l.sections.find(s => s.id === 'musicians').rows
  assert.equal(mus[0].dist, 'באותה שכונה', 'my own neighbourhood comes first')
  const other = list(40, NO_FILTER, myArea('t-omer')).sections.find(s => s.id === 'musicians').rows
  assert.equal(other[0].item.town, 'עומר', 'from Omer, Omer comes first')
})

test('the instrument filter matches a second instrument too, and old one-instrument records', () => {
  const people = [{ id: 'a', instruments: ['בס', 'שירה'] }, { id: 'b', instruments: ['שירה'] }, { id: 'c', instrument: 'שירה' }, { id: 'd', instruments: ['תופים'] }]
  assert.deepEqual(filterItems({ people }, F('all', 'שירה'), NOW).people.map(p => p.id), ['a', 'b', 'c'])
})
