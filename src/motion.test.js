import test from 'node:test'
import assert from 'node:assert/strict'
import { play, reduceFrames, stepFrames, MOTION } from './motion.js'

const fakeEl = () => { const calls = []; return { calls, animate: (f, o) => { calls.push([f, o]); return { f, o } } } }

test('play: full motion uses the token, once, never looping', () => {
  const el = fakeEl(), a = play(el, [{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], 'select', { reduced: false })
  assert.equal(a.o.duration, MOTION.select.duration); assert.equal(a.o.iterations, 1)
})
test('play: reduced motion drops movement, keeps a fade of at most 150 ms', () => {
  const el = fakeEl(), a = play(el, [{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], 'reveal', { reduced: true })
  assert.deepEqual(a.f, [{ opacity: 0 }, { opacity: 1 }]); assert.ok(a.o.duration <= 150)
})
test('play: reduced motion with nothing but movement plays nothing', () => {
  const el = fakeEl()
  assert.equal(play(el, [{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], 'select', { reduced: true }), null)
  assert.equal(el.calls.length, 0)
})
test('reduceFrames keeps offsets and needs a real opacity change', () => {
  assert.deepEqual(reduceFrames([{ opacity: 0, offset: 0 }, { opacity: 1, offset: 1 }]), [{ opacity: 0, offset: 0 }, { opacity: 1, offset: 1 }])
  assert.equal(reduceFrames([{ opacity: 1 }, { opacity: 1 }]), null)
})
test('stepFrames: forward in RTL enters from the left, back from the right', () => {
  assert.match(stepFrames(true)[0].transform, /translateX\(-24px\)/)
  assert.match(stepFrames(false)[0].transform, /translateX\(24px\)/)
})
