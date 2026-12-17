import { test } from 'node:test'
import assert from 'node:assert/strict'
import { snapSizes, nearestSnap, stepSnap, cycleSnap, PEEK } from './snap.js'

test('snap sizes: peek is fixed, half ~52%, full leaves room for the top controls; always ordered', () => {
  for (const h of [400, 520, 640, 760, 900]) {
    const s = snapSizes(h)
    assert.equal(s.peek, PEEK); assert.ok(s.peek < s.half && s.half < s.full, `${h}`); assert.ok(s.full <= Math.max(h - 64, PEEK + 168))
  }
  assert.equal(snapSizes(700).half, 364)
})
test('release snaps to the nearest height; a fast flick goes further than a slow one', () => {
  const s = snapSizes(700)
  assert.equal(nearestSnap(s, s.half + 10), 'half'); assert.equal(nearestSnap(s, 130), 'peek'); assert.equal(nearestSnap(s, s.full - 20), 'full')
  assert.equal(nearestSnap(s, s.half - 30, 0), 'half')
  assert.equal(nearestSnap(s, s.half - 30, 2500), 'full', 'flick up')
  assert.equal(nearestSnap(s, s.half + 30, -2500), 'peek', 'flick down')
  assert.equal(nearestSnap(s, 5000, 0), 'full'); assert.equal(nearestSnap(s, -50, 0), 'peek', 'clamped')
})
test('keyboard steps stop at the ends; the grip button cycles', () => {
  assert.equal(stepSnap('peek', 1), 'half'); assert.equal(stepSnap('full', 1), 'full'); assert.equal(stepSnap('peek', -1), 'peek'); assert.equal(stepSnap('half', -1), 'peek')
  assert.deepEqual(['peek', 'half', 'full', 'peek'].map(cycleSnap), ['half', 'full', 'peek', 'half'])
})
