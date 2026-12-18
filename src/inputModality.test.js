import test from 'node:test'
import assert from 'node:assert/strict'
import { trackInputModality } from './inputModality.js'

function fakeWin() {
  const handlers = {}, win = { document: { documentElement: { dataset: {} } }, addEventListener: (t, f) => { (handlers[t] ??= []).push(f) } }
  return { win, fire: (t, e = {}) => handlers[t]?.forEach(f => f(e)), root: win.document.documentElement }
}
test('starts as pointer; Tab or arrows switch to keyboard; a tap switches back', () => {
  const { win, fire, root } = fakeWin(); trackInputModality(win)
  assert.equal(root.dataset.input, 'pointer')
  fire('keydown', { key: 'Tab' }); assert.equal(root.dataset.input, 'keyboard')
  fire('pointerdown'); assert.equal(root.dataset.input, 'pointer')
  fire('keydown', { key: 'ArrowLeft' }); assert.equal(root.dataset.input, 'keyboard')
})
test('typing letters or shortcuts does not count as keyboard navigation; installs once', () => {
  const { win, fire, root } = fakeWin(); trackInputModality(win); trackInputModality(win)
  fire('keydown', { key: 'א' }); fire('keydown', { key: 'Tab', ctrlKey: true }); assert.equal(root.dataset.input, 'pointer')
})
