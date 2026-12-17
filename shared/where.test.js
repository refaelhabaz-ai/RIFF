import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inRing, locate, areaIdOf, centerOf, distance, myArea, adjacent, inArea, youAreIn } from './where.js'
import { HOOD_AREAS, TOWN_AREAS } from './areas.js'

test('point in polygon', () => {
  const sq = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]
  assert.equal(inRing(0.5, 0.5, sq), true); assert.equal(inRing(1.5, 0.5, sq), false)
})
test('locate: inside a neighbourhood -> its id; inside a town without one -> the town; outside the pilot -> null', () => {
  for (const h of HOOD_AREAS) { const [lon, lat] = h.center; if (HOOD_AREAS.find(x => inRing(lon, lat, x.ring))?.id === h.id) assert.equal(locate(lat, lon), h.id) }
  const ramot = HOOD_AREAS.find(h => h.id === 'bs-ramot'); assert.equal(locate(ramot.center[1], ramot.center[0]), 'bs-ramot')
  const omer = TOWN_AREAS.find(t => t.id === 't-omer'); assert.equal(locate(omer.center[1], omer.center[0]), 't-omer')
  assert.equal(locate(32.08, 34.78), null, 'Tel Aviv is outside the pilot')
})
test('an item belongs to its neighbourhood, else its town; a place to the neighbourhood it stands in', () => {
  assert.equal(areaIdOf({ town: 'באר שבע', neighborhood: 'bs-ramot' }), 'bs-ramot')
  assert.equal(areaIdOf({ town: 'עומר', neighborhood: null }), 't-omer')
  const r = HOOD_AREAS.find(h => h.id === 'bs-ramot').center
  assert.equal(areaIdOf({ kind: 'place', city: 'באר שבע', lon: r[0], lat: r[1] }), 'bs-ramot')
  assert.deepEqual(centerOf({ kind: 'person', town: 'באר שבע', neighborhood: 'bs-ramot' }), r, 'people: their area centroid only')
})
test('distance words: same neighbourhood, adjacent, ~N km; towns say "באותו יישוב"', () => {
  const me = myArea('bs-ramot')
  assert.equal(distance(me, { town: 'באר שבע', neighborhood: 'bs-ramot' }).label, 'באותה שכונה')
  const adj = HOOD_AREAS.find(h => h.id !== 'bs-ramot' && adjacent('bs-ramot', h.id))
  assert.ok(adj, 'Ramot has at least one neighbour'); assert.equal(distance(me, { town: 'באר שבע', neighborhood: adj.id }).label, 'שכונה סמוכה')
  assert.match(distance(me, { town: 'נתיבות', neighborhood: null }).label, /^~\d+ ק״מ$/)
  assert.ok(distance(me, { town: 'נתיבות' }).km > 20)
  assert.equal(distance(myArea('t-omer'), { town: 'עומר' }).label, 'באותו יישוב')
  assert.equal(adjacent('bs-ramot', 'bs-ramot'), false)
})
test('phrases', () => {
  assert.equal(inArea(myArea('bs-ramot')), 'בשכונת רמות'); assert.equal(inArea(myArea('bs-a')), 'בשכונה א'); assert.equal(inArea(myArea('t-omer')), 'בעומר')
  assert.equal(youAreIn(myArea('bs-ramot')), 'אתם ברמות, באר שבע'); assert.equal(youAreIn(myArea('t-omer')), 'אתם בעומר')
})
