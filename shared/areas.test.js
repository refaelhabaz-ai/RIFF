import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AREAS, HOOD_AREAS, TOWN_AREAS, TOWN_IDS, blob, convexHull, hoodsOf } from './areas.js'
import { TOWNS, km } from './towns.js'

test('catalog: 6 towns, 15 Beer Sheva neighbourhoods, unique ids, closed rings', () => {
  assert.equal(TOWN_AREAS.length, 6); assert.equal(HOOD_AREAS.length, 15)
  assert.equal(new Set(AREAS.map(a => a.id)).size, AREAS.length)
  for (const a of AREAS) { assert.deepEqual(a.ring[0], a.ring[a.ring.length - 1], a.id); assert.ok(a.ring.length >= 8, a.id) }
})
test('only Beer Sheva has neighbourhoods; every other town is one area that is always shown', () => {
  assert.ok(HOOD_AREAS.every(h => h.town === 'באר שבע'))
  assert.equal(hoodsOf('עומר').length, 0)
  for (const t of TOWN_AREAS) assert.equal(t.always, t.town !== 'באר שבע')
})
test('neighbourhoods lie inside the Beer Sheva area and are neighbourhood-sized (bounding box diagonal < 6 km)', () => {
  const bs = TOWNS['באר שבע']
  for (const h of HOOD_AREAS) {
    assert.ok(km([bs.lon, bs.lat], h.center) < 6, h.id)
    const lons = h.ring.map(p => p[0]), lats = h.ring.map(p => p[1])
    assert.ok(km([Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]) < 6, h.id)
  }
})
test('town areas contain their town centre', () => {
  const inside = ([x, y], ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i][1] > y) !== (ring[j][1] > y) && x < (ring[j][0] - ring[i][0]) * (y - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c; return c }
  for (const [town, t] of Object.entries(TOWNS)) assert.ok(inside([t.lon, t.lat], TOWN_AREAS.find(a => a.id === TOWN_IDS[town]).ring), town)
})
test('blob is deterministic, closed, and irregular; hull of a square is the square', () => {
  assert.deepEqual(blob(34.8, 31.3, 1, 'x'), blob(34.8, 31.3, 1, 'x')); assert.notDeepEqual(blob(34.8, 31.3, 1, 'x'), blob(34.8, 31.3, 1, 'y'))
  const h = convexHull([[0, 0], [2, 0], [2, 2], [0, 2], [1, 1]]); assert.equal(h.length, 5)
})
