import { test } from 'node:test'
import assert from 'node:assert/strict'
import { transformBaseStyle, HEBREW } from './labels.js'

test('base style: shields removed (not hidden), every label Hebrew-first, other layers untouched', () => {
  const s = { version: 8, layers: [
    { id: 'water', type: 'fill' },
    { id: 'highway-shield-non-us', type: 'symbol', filter: ['<=', ['get', 'ref_length'], 6], layout: { 'text-field': ['get', 'ref'] } },
    { id: 'road_shield_us', type: 'symbol', layout: {} },
    { id: 'place_city', type: 'symbol', layout: { 'text-field': ['get', 'name:latin'], 'text-size': 14 } },
    { id: 'poi', type: 'symbol', layout: { 'icon-image': 'x' } },
  ] }
  const t = transformBaseStyle(s)
  assert.deepEqual(t.layers.map(l => l.id), ['water', 'place_city', 'poi'])
  assert.deepEqual(t.layers[1].layout, { 'text-field': HEBREW, 'text-size': 14 })
  assert.equal(t.layers[0], s.layers[0]); assert.equal(s.layers.length, 5, 'input not mutated')
})
