import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore, KEYS } from './store.js'

const fakeStorage = (seed = {}) => { const m = new Map(Object.entries(seed)); return { m, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) } }
const card = { nickname: 'הדרמר', instruments: ['תופים'], level: 'mid', lookingFor: 'jam', area: 'bs-ramot' }
const at = iso => () => new Date(iso)

test('save → load round trip; the area lives in riff-area only, not inside the profile', () => {
  const s = fakeStorage(), st = createStore(s, at('2026-12-17T10:00:00Z'))
  assert.deepEqual(st.save(card), { ok: true, problems: [] })
  assert.equal(s.getItem(KEYS.area), 'bs-ramot')
  assert.ok(!('area' in JSON.parse(s.getItem(KEYS.profile))))
  const p = st.load()
  assert.equal(p.area, 'bs-ramot'); assert.equal(p.nickname, 'הדרמר'); assert.equal(p.createdAt, '2026-12-17T10:00:00.000Z')
})

test('the area follows riff-area (the picker on the map changes it for the profile too)', () => {
  const s = fakeStorage(), st = createStore(s); st.save(card)
  s.setItem(KEYS.area, 't-omer')
  assert.equal(st.load().area, 't-omer')
})

test('an incomplete profile is not saved; a broken stored value loads as null', () => {
  const s = fakeStorage(), st = createStore(s)
  assert.deepEqual(st.save({ ...card, nickname: 'x' }), { ok: false, problems: ['nickname'] })
  assert.equal(s.getItem(KEYS.profile), null)
  s.setItem(KEYS.profile, '{not json'); assert.equal(st.load(), null)
})

test('what is stored holds only allowed keys: never a position, an age or an address', () => {
  const s = fakeStorage(), st = createStore(s)
  st.save({ ...card, lat: 31.2, lon: 34.8, age: 15, address: 'x' })
  st.draft.save({ ...card, lat: 31.2 })
  const all = [...s.m.values()].join(' ')
  for (const k of ['lat', 'lon', 'age', 'address']) assert.ok(!all.includes(`"${k}"`), k)
  assert.deepEqual([...s.m.keys()].sort(), [KEYS.area, KEYS.profile, KEYS.draft].sort())
})

test('remove deletes the profile, the draft and the sound choice; riff-area and the 3D choice stay', () => {
  const s = fakeStorage({ [KEYS.sound]: 'on', 'riff-scene': '3d' }), st = createStore(s)
  st.save(card); st.draft.save({ nickname: 'ab' })
  st.remove()
  assert.deepEqual([...s.m.keys()].sort(), [KEYS.area, 'riff-scene'].sort())
})

test('a draft resumes within 7 days and is dropped after', () => {
  const s = fakeStorage()
  createStore(s, at('2026-12-10T10:00:00Z')).draft.save({ instruments: ['בס'], level: 'beginner' })
  const d = createStore(s, at('2026-12-16T10:00:00Z')).draft.load()
  assert.deepEqual(d.answers.instruments, ['בס']); assert.equal(d.answers.level, 'beginner')
  assert.equal(createStore(s, at('2026-12-18T10:00:00Z')).draft.load(), null)
  assert.equal(s.getItem(KEYS.draft), null)
})

test('storage refused (private mode): save says so instead of throwing', () => {
  const s = { getItem: () => null, setItem: () => { throw new Error('quota') }, removeItem: () => {} }
  assert.equal(createStore(s).save(card).ok, false)
  assert.equal(createStore(s).draft.save(card), false)
})
