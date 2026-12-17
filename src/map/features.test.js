import { test } from 'node:test'
import assert from 'node:assert/strict'
import { areaFeatures, anchorFeatures, placeIconOf } from './features.js'
import { groupAreas } from '../../shared/groups.js'
import { places } from '../../shared/places.js'

const people = [...Array(3)].map((_, i) => ({ id: 'p' + i, town: 'באר שבע', neighborhood: 'bs-ramot', instrument: 'גיטרה', availableTonight: i === 0 }))
test('areas become one polygon + one pill point each; properties carry counts, not people', () => {
  const f = areaFeatures(groupAreas({ people }).areas)
  assert.equal(f.features.length, 14, 'ramot + 6 towns, polygon and point each')
  const ramot = f.features.filter(x => x.properties.id === 'bs-ramot')
  assert.deepEqual(ramot.map(x => x.geometry.type), ['Polygon', 'Point'])
  assert.equal(ramot[0].properties.n, 3); assert.equal(ramot[0].properties.tonight, 1); assert.match(ramot[0].properties.pill, /^pill\|bs-ramot\|/)
  assert.ok(!JSON.stringify(f).includes('"p0"'))
})
test('an empty town is still a feature (n = 0), and tonight is a 0/1 flag only: no style property on the area', () => {
  const f = areaFeatures(groupAreas({ people }).areas), t = f.features.find(x => x.properties.id === 't-meitar').properties
  assert.equal(t.n, 0); assert.equal(t.tonight, 0); assert.match(t.pill, /אין עדיין נגנים/)
  assert.deepEqual(Object.keys(t).sort(), ['always', 'focus', 'id', 'level', 'n', 'name', 'pill', 'tonight'])
})
test('the selected area gets a different pill image key; a filter changes the empty-town text', () => {
  const areas = groupAreas({ people }).areas
  const on = areaFeatures(areas, { selectedId: 'bs-ramot', filtered: true }).features.filter(x => x.geometry.type === 'Point')
  const off = areaFeatures(areas).features.filter(x => x.geometry.type === 'Point')
  assert.notEqual(on.find(x => x.properties.id === 'bs-ramot').properties.pill, off.find(x => x.properties.id === 'bs-ramot').properties.pill)
  assert.equal(on.find(x => x.properties.id === 't-omer').properties.pill.includes('אין התאמה'), true)
  assert.equal(on.filter((x, i) => x.properties.pill !== off[i].properties.pill).length, 6, 'ramot (selected) + the 5 empty towns whose text changes')
})
test('anchors: one point per place and show; demo places are labelled; music places are flagged', () => {
  const f = anchorFeatures({ places, shows: [{ id: 's1', lon: 34.6, lat: 31.3 }] })
  assert.equal(f.features.length, places.length + 1)
  assert.equal(f.features.find(x => x.properties.id === 'omer-jam').properties.label, 'נפגשים לג׳אם (דוגמה)')
  const p = id => f.features.find(x => x.properties.id === id).properties
  assert.equal(p('tammuz').icon, 'pin-stage'); assert.equal(p('tammuz').music, 1); assert.equal(p('kleyzemer').music, 0)
  assert.equal(placeIconOf({ categories: ['shop'] }), 'shop')
})
