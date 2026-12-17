import { test } from 'node:test'
import assert from 'node:assert/strict'
import { groupAreas, placeLine, pillText, pillKey, topInstruments, MIN_GROUP } from './groups.js'

const P = (id, town, neighborhood = null, extra = {}) => ({ id, town, neighborhood, instrument: 'גיטרה', ...extra })
const ids = r => r.areas.map(a => a.id).sort()

test('MIN_GROUP is ONE constant, 1 for now: every neighbourhood with >= 1 person is shown', () => {
  assert.equal(MIN_GROUP, 1)
  const r = groupAreas({ people: [P('1', 'באר שבע', 'bs-ramot'), P('2', 'באר שבע', 'bs-center'), P('3', 'באר שבע', null)] })
  assert.deepEqual(ids(r).filter(i => i.startsWith('bs-')), ['bs-center', 'bs-ramot'])
  assert.equal(r.areas.find(a => a.id === 't-bs').people, 3, 'the town counts everyone')
})
test('wording: "בשכונת <name>" when the neighbourhood is known, "ב<town>" otherwise; never "באזור"', () => {
  const people = [P('1', 'באר שבע', 'bs-ramot'), P('2', 'באר שבע', 'bs-a'), P('3', 'באר שבע', null), P('4', 'עומר')]
  const r = groupAreas({ people })
  assert.deepEqual(people.map(x => placeLine(x, r.shownHoods)), ['בשכונת רמות', 'בשכונה א', 'בבאר שבע', 'בעומר'])
  assert.equal(placeLine(people[0], r.shownHoods, { withTown: true }), 'בשכונת רמות, באר שבע')
  for (const x of people) assert.ok(!placeLine(x, r.shownHoods).includes('באזור'))
})
test('if MIN_GROUP is raised later, the rule still works: below it a neighbourhood rolls up to its town (and the words say the town)', () => {
  const people = [P('1', 'באר שבע', 'bs-ramot'), P('2', 'באר שבע', 'bs-ramot'), P('3', 'באר שבע', 'bs-ramot'), P('4', 'באר שבע', 'bs-center'), P('5', 'באר שבע', 'bs-center')]
  const r = groupAreas({ people }, 3)
  assert.ok(ids(r).includes('bs-ramot')); assert.ok(!ids(r).includes('bs-center'))
  assert.equal(placeLine(people[3], r.shownHoods), 'בבאר שבע')
})
test('"keep": the user\'s own area is drawn even when empty', () => {
  const r = groupAreas({ people: [] }, MIN_GROUP, ['bs-ramot'])
  const a = r.areas.find(x => x.id === 'bs-ramot'); assert.ok(a); assert.equal(a.members.length, 0); assert.equal(pillText(a, false, true), 'האזור שלי · רמות · אין עדיין נגנים')
})
test('EVERY town is always an area, with its real count: 1, 2 or none', () => {
  const r = groupAreas({ people: [P('1', 'נתיבות'), P('2', 'עומר'), P('3', 'עומר')] })
  assert.equal(r.areas.filter(a => a.level === 'town').length, 6)
  const n = t => r.areas.find(a => a.id === t).members.length
  assert.deepEqual([n('t-netivot'), n('t-omer'), n('t-meitar'), n('t-bs')], [1, 2, 0, 0])
  assert.equal(pillText(r.areas.find(a => a.id === 't-meitar')), 'מיתר · אין עדיין נגנים')
  assert.equal(pillText(r.areas.find(a => a.id === 't-meitar'), true), 'מיתר · אין התאמה')
  assert.equal(pillText(r.areas.find(a => a.id === 't-netivot')), 'נתיבות · נגן אחד')
  assert.equal(placeLine(P('1', 'נתיבות'), r.shownHoods), 'בנתיבות')
})
test('there is no "rest" area any more', () => {
  const people = [...Array(3)].map((_, i) => P('a' + i, 'באר שבע', 'bs-ramot')).concat([...Array(3)].map((_, i) => P('r' + i, 'באר שבע', null)))
  assert.ok(groupAreas({ people }).areas.every(a => a.level === 'hood' || a.level === 'town'))
})
test('bands count toward a neighbourhood minimum but not toward the people count', () => {
  const r = groupAreas({ people: [P('1', 'באר שבע', 'bs-a'), P('2', 'באר שבע', 'bs-a')], bands: [{ id: 'b1', town: 'באר שבע', neighborhood: 'bs-a' }] })
  const a = r.areas.find(x => x.id === 'bs-a'); assert.equal(a.members.length, 3); assert.equal(a.people, 2); assert.equal(a.bands, 1)
  assert.equal(pillText(a), 'שכונה א · 2 נגנים · להקה אחת')
})
test('THE >= 3 RULE IS FOR NEIGHBOURHOODS ONLY: every neighbourhood area has >= 3 members; towns may have any count; nobody has coordinates', () => {
  const people = Array.from({ length: 500 }, (_, i) => P('p' + i, ['באר שבע', 'עומר', 'מיתר'][i % 3], i % 3 === 0 ? ['bs-a', 'bs-b', 'bs-ramot', null][i % 4] : null))
  for (const a of groupAreas({ people }).areas) {
    if (a.level === 'hood') assert.ok(a.members.length >= MIN_GROUP, a.id)
    for (const m of a.members) assert.ok(!('lat' in m) && !('lon' in m))
  }
})
test('pill text, key (changes with selection) and top-2 instruments', () => {
  const a = { id: 'x', name: 'שכונה א', people: 5, bands: 0, instruments: ['גיטרה'], tonight: 2 }
  assert.equal(pillText(a), 'שכונה א · 5 נגנים'); assert.match(pillKey(a), /\|1\|0\|0$/); assert.match(pillKey(a, { selected: true }), /\|1\|0\|1$/); assert.match(pillKey(a, { mine: true }), /האזור שלי.*\|1\|1\|0$/)
  assert.equal(topInstruments([{ kind: 'person', instrument: 'א' }, { kind: 'person', instrument: 'ב' }, { kind: 'person', instrument: 'ג' }]).length, 2)
  assert.deepEqual(topInstruments([{ kind: 'person', instrument: 'בס' }, { kind: 'person', instrument: 'גיטרה' }, { kind: 'person', instrument: 'גיטרה' }, { kind: 'band' }]), ['גיטרה', 'בס'])
})
