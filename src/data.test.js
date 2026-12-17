import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildDataset, generate } from './data.js'
import { readParams } from './params.js'
import { HOOD_AREAS } from '../shared/areas.js'
import { groupAreas, MIN_GROUP, TOWN_IDS } from '../shared/groups.js'
import { areaFeatures } from './map/features.js'

const fx = Object.fromEntries(['people', 'bands', 'shows', 'places'].map(k => [k, JSON.parse(readFileSync(`fixtures/${k}.json`, 'utf8'))]))

test('dataset sizes: 0, 5 and 40 points (musicians + bands), anchors always present', () => {
  for (const [n, want] of [[0, 0], [5, 5], [40, 40], [2000, 2000]]) {
    const d = buildDataset(fx, n)
    assert.equal(d.people.length + d.bands.length, want, `points=${n}`)
    assert.equal(d.places.length, 7); assert.equal(d.shows.length, 6)
  }
})
const WHERE_ONLY = new Set(['town', 'neighborhood'])
const hoodIds = new Set(HOOD_AREAS.map(h => h.id))
const everyone = d => [...d.people, ...d.bands]
test('PRIVACY: nobody has coordinates; the only location fields are town and neighbourhood (a catalog id or null)', () => {
  for (const n of [0, 5, 40, 2000]) for (const x of everyone(buildDataset(fx, n))) {
    const keys = Object.keys(x)
    assert.ok(!keys.some(k => /^(lat|lon|lng|latitude|longitude|coords?|location|address|point|geo)/i.test(k)), `${n}: ${x.id} ${keys}`)
    assert.ok(keys.includes('town') && keys.includes('neighborhood'))
    assert.ok(x.neighborhood === null || (hoodIds.has(x.neighborhood) && x.town === 'באר שבע'), x.id)
    assert.ok(!keys.some(k => /photo|image|avatar|pic/i.test(k)))
    assert.equal(x.synthetic, true)
  }
})
test('PRIVACY: the >= 3 rule is for neighbourhoods only; every town is always an area; no map feature has a person id', () => {
  for (const n of [0, 5, 40, 2000]) {
    const d = buildDataset(fx, n), { areas } = groupAreas(d)
    for (const a of areas) if (a.level === 'hood') assert.ok(a.members.length >= MIN_GROUP, `${n}: ${a.id} has ${a.members.length}`)
    for (const id of Object.values(TOWN_IDS)) assert.ok(areas.some(a => a.id === id), `${n}: town ${id} is always shown`)
    const ids = new Set(everyone(d).map(x => x.id))
    for (const f of areaFeatures(areas).features) for (const v of Object.values(f.properties)) assert.ok(!ids.has(v), `${n}: ${f.properties.id}`)
  }
})
test('sparse maps: 0 points = six empty towns; 5 points = their neighbourhoods (MIN_GROUP 1) + six towns; 40 = both levels', () => {
  const zero = groupAreas(buildDataset(fx, 0))
  assert.equal(zero.areas.length, 6); assert.ok(zero.areas.every(a => a.level === 'town' && a.members.length === 0))
  const d5 = buildDataset(fx, 5), five = groupAreas(d5), hoods5 = [...new Set(everyone(d5).map(x => x.neighborhood).filter(Boolean))]
  assert.deepEqual(five.areas.map(a => a.id).sort(), [...hoods5, ...Object.values(TOWN_IDS)].sort())
  assert.equal(five.areas.find(a => a.id === 't-bs').members.length, 5, 'the town counts everyone')
  const d40 = buildDataset(fx, 40), forty = groupAreas(d40)
  assert.deepEqual([...forty.shownHoods].sort(), [...new Set(everyone(d40).map(x => x.neighborhood).filter(Boolean))].sort(), 'every known neighbourhood is shown')
  assert.ok(forty.areas.some(a => a.tonight > 0), 'someone is available tonight')
})
test('dataset 2000 is deterministic', () => assert.deepEqual(generate(50), generate(50)))
test('fixtures: labelled synthetic; shows only at demo places', () => {
  assert.ok(fx.people.some(p => p.availableTonight) && fx.people.some(p => !p.availableTonight))
  const demo = new Set(fx.places.filter(p => p.demo).map(p => p.id))
  for (const s of fx.shows) { assert.ok(demo.has(s.placeId), s.id); assert.equal(s.synthetic, true) }
})
test('params: defaults and validation', () => {
  assert.deepEqual(readParams(''), { points: 40, dev: false, scene: null, fakeSlow: 0 })
  assert.equal(readParams('?points=5&dev=1&scene=flat').points, 5)
  assert.equal(readParams('?points=7').points, 40)
  assert.equal(readParams('?scene=bogus').scene, null)
  assert.equal(readParams('?fakeSlow=60').fakeSlow, 60)
  assert.equal(readParams('', '#dev=1&points=0').dev, true)
  assert.equal(readParams('?points=5', '#points=0').points, 5, 'query wins over hash')
})
