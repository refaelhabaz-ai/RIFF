import { test } from 'node:test'
import assert from 'node:assert/strict'
import { nextTabIndex, TABS } from './tabs.js'

test('RTL arrows: left goes to the next tab, right to the previous, both wrap', () => {
  assert.equal(nextTabIndex('ArrowLeft', 0, 5), 1)
  assert.equal(nextTabIndex('ArrowRight', 0, 5), 4)
  assert.equal(nextTabIndex('ArrowLeft', 4, 5), 0)
  assert.equal(nextTabIndex('Home', 3, 5), 0)
  assert.equal(nextTabIndex('End', 1, 5), 4)
  assert.equal(nextTabIndex('a', 1, 5), -1)
})
test('there are five tabs', () => assert.equal(TABS.length, 5))
