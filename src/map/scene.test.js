import { test } from 'node:test'
import assert from 'node:assert/strict'
import { places } from '../../shared/places.js'
import { isMusicPlace, towersOf, towerGeometry, chooseInitialMode, isWeakDevice, shouldFallBack, createFrameMeter, percentile, summarize, buildingHeight, MAX_TOWERS, pinLiftPx, pinOffset } from './scene.js'

test('music places: real stages and rehearsal rooms plus the demo places; shops and learning-only are not', () => {
  const ids = places.filter(isMusicPlace).map(p => p.id).sort()
  assert.deepEqual(ids, ['feedback', 'meitar-learn', 'ofakim-stage', 'omer-jam', 'tammuz'])
  assert.equal(isMusicPlace(places.find(p => p.id === 'kleyzemer')), false)
  assert.equal(isMusicPlace({ id: 'x', categories: ['learn'], lat: 31, lon: 34 }), false)
  assert.equal(isMusicPlace({ id: 'x', categories: ['stage'] }), false, 'no coordinates')
})
test('towersOf takes the nearest 12, nearest first, ties by id', () => {
  const many = Array.from({ length: 20 }, (_, i) => ({ id: 'p' + String(i).padStart(2, '0'), demo: true, categories: [], lat: 31 + i * 0.01, lon: 34 }))
  const t = towersOf(many, [34, 31])
  assert.equal(t.length, MAX_TOWERS); assert.equal(t[0].id, 'p00'); assert.equal(t[11].id, 'p11')
  assert.equal(towersOf(places, [34.79, 31.24])[0].id, 'feedback')
})
test('towerGeometry: closed 8-sided footprint about 15 m across', () => {
  const { points, footprints } = towerGeometry([{ id: 'a', lon: 34.78, lat: 31.24 }])
  assert.equal(points.features.length, 1)
  const ring = footprints.features[0].geometry.coordinates[0]
  assert.equal(ring.length, 9); assert.deepEqual(ring[0], ring[8])
  const widthM = (Math.max(...ring.map(p => p[1])) - Math.min(...ring.map(p => p[1]))) * 111000
  assert.ok(widthM > 12 && widthM < 18, String(widthM))
})
test('initial mode: param wins, then stored choice, then weak-device check', () => {
  assert.deepEqual(chooseInitialMode({ param: '3d', stored: 'flat', weak: true }), { mode: '3d', measure: false })
  assert.deepEqual(chooseInitialMode({ param: 'flat' }), { mode: 'flat', measure: false })
  assert.deepEqual(chooseInitialMode({ param: 'measure', weak: true }), { mode: '3d', measure: true })
  assert.deepEqual(chooseInitialMode({ stored: 'flat', weak: false }), { mode: 'flat', measure: false })
  assert.deepEqual(chooseInitialMode({ weak: true }), { mode: 'flat', measure: false })
  assert.deepEqual(chooseInitialMode({}), { mode: '3d', measure: true })
})
test('weak device: software GPU or 2 GB', () => {
  assert.equal(isWeakDevice({ renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))' }), true)
  assert.equal(isWeakDevice({ renderer: 'Mali-G76', deviceMemory: 2 }), true)
  assert.equal(isWeakDevice({ renderer: 'Adreno (TM) 650', deviceMemory: 8 }), false)
  assert.equal(isWeakDevice({}), false)
})
test('fall-back: triggers on slow p95, not on fast frames, not on too few frames', () => {
  assert.equal(shouldFallBack(Array(60).fill(16.7)), false)
  assert.equal(shouldFallBack([...Array(50).fill(16.7), ...Array(10).fill(80)]), true)
  assert.equal(shouldFallBack(Array(20).fill(100)), false)
  assert.equal(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 95), 10)
  assert.deepEqual(summarize([10, 20, 30]), { n: 3, median: 20, p95: 30 })
})
test('frame meter: warm-up skipped, idle gaps ignored, fakeSlow added, stops at 90', () => {
  const m = createFrameMeter()
  let t = 0, done = false
  for (let i = 0; i < 12; i++) m.push(t += 16)
  assert.equal(m.frames.length, 3, '1 first + 8 warm-up ignored')
  m.push(t += 2000)
  assert.equal(m.frames.length, 3, 'idle gap is not a frame')
  const slow = createFrameMeter({ fakeSlow: 60 }); t = 0
  for (let i = 0; i < 200 && !done; i++) done = slow.push(t += 16)
  assert.equal(slow.frames.length, 90); assert.ok(slow.frames.every(f => f === 76)); assert.equal(shouldFallBack(slow.frames), true)
})
test('building height: grows in by default, full from z13 with reduced motion', () => {
  assert.equal(buildingHeight(false)[0], 'interpolate'); assert.equal(buildingHeight(true)[0], 'step')
})

test('pin lift: zero below z12, grows with zoom, about 6 px at z13.8 and 50+ px at z17 (pitch 50°)', () => {
  assert.equal(pinLiftPx(11.9), 0)
  let prev = 0
  for (let z = 12.5; z <= 18; z += 0.5) { const v = pinLiftPx(z); assert.ok(v > prev, String(z)); prev = v }
  assert.ok(Math.abs(pinLiftPx(13.8) - 5.8) < 0.6, String(pinLiftPx(13.8)))
  assert.ok(pinLiftPx(17) > 50 && pinLiftPx(17) < 60, String(pinLiftPx(17)))
  assert.ok(pinLiftPx(12.01, 31.24, true) > 0, 'reduced motion: full height from z12')
})
test('pin offset expression: interpolates over zoom, lifts only music places', () => {
  const e = pinOffset()
  assert.equal(e[0], 'interpolate'); assert.deepEqual(e[2], ['zoom'])
  const last = e[e.length - 1]
  assert.equal(last[0], 'case'); assert.ok(last[2][1][1] < -40); assert.deepEqual(last[3], ['literal', [0, 0]])
})
