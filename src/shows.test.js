import { test } from 'node:test'
import assert from 'node:assert/strict'
import { withTimes, isTonight, isThisWeek, describeWhen, dayWord } from './shows.js'

const NOW = new Date(2026, 11, 16, 18, 30) // Wed 16 Dec 2026, 18:30 local
const S = [{ id: 'a', dayOffset: 0, hour: 21 }, { id: 'b', dayOffset: 0, hour: 12 }, { id: 'c', dayOffset: 2, hour: 20 }, { id: 'd', dayOffset: 10, hour: 20 }, { id: 'e', dayOffset: 1, hour: 9 }]
test('relative times become real dates; a show that ended more than 3 hours ago is dropped; sorted', () => {
  const r = withTimes(S, NOW)
  assert.deepEqual(r.map(s => s.id), ['a', 'e', 'c', 'd'])
  assert.equal(r[0].startsAt.getDate(), 16); assert.equal(r[0].startsAt.getHours(), 21)
})
test('tonight and this week (7 days from today)', () => {
  const r = withTimes(S, NOW)
  assert.deepEqual(r.filter(s => isTonight(s, NOW)).map(s => s.id), ['a'])
  assert.deepEqual(r.filter(s => isThisWeek(s, NOW)).map(s => s.id), ['a', 'e', 'c'])
})
test('Hebrew description of when', () => {
  const r = Object.fromEntries(withTimes(S, NOW).map(s => [s.id, s.startsAt]))
  assert.equal(describeWhen(r.a, NOW), 'היום ב־21:00'); assert.equal(describeWhen(r.e, NOW), 'מחר ב־09:00')
  assert.equal(describeWhen(r.c, NOW), 'ביום ו׳ ב־20:00'); assert.equal(describeWhen(r.d, NOW), 'ב־26.12 ב־20:00')
  assert.equal(dayWord(r.c, NOW), 'ביום ו׳')
})
