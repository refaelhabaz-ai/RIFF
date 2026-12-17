import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanProfile, nicknameProblem, instrumentsOf, tonightEnds, isTonight, asPerson, completeness, LEVELS } from './profile.js'
import { topInstruments } from './groups.js'

const card = { nickname: 'הדרמר', instruments: ['תופים'], level: 'mid', lookingFor: 'jam', area: 'bs-ramot' }

test('nickname: 2-20 characters, no phone, @handle, email or link', () => {
  assert.equal(nicknameProblem('א'), 'short'); assert.equal(nicknameProblem('  '), 'short')
  assert.equal(nicknameProblem('א'.repeat(21)), 'long')
  for (const bad of ['054-1234567', '0541234567', '@riff', 'a@b.co', 'www.x', 'https://x', 'me.co.il']) assert.equal(nicknameProblem(bad), 'contact', bad)
  for (const ok of ['הדרמר', 'Bass 2', 'נועה ג׳']) assert.equal(nicknameProblem(ok), null, ok)
})

test('a complete Card has no problems; each missing field is named', () => {
  assert.deepEqual(cleanProfile(card).problems, [])
  assert.deepEqual(cleanProfile({}).problems, ['nickname', 'instruments', 'level', 'lookingFor', 'area'])
  assert.deepEqual(cleanProfile({ ...card, level: 'pro', area: 'nowhere', lookingFor: 'x' }).problems, ['level', 'lookingFor', 'area'])
})

test('allow-list: unknown fields (a position, an age, a school) are dropped, never kept', () => {
  const { profile } = cleanProfile({ ...card, lat: 31.2, lon: 34.8, age: 15, school: 'x', depth: { genres: ['רוק'], address: 'רחוב 1' } })
  const s = JSON.stringify(profile)
  for (const k of ['lat', 'lon', 'age', 'school', 'address']) assert.ok(!s.includes(`"${k}"`), k)
})

test('instruments: known ones only, no repeats, at most 2', () => {
  assert.deepEqual(cleanProfile({ ...card, instruments: ['בס', 'בס', 'קזו', 'שירה', 'תופים'] }).profile.instruments, ['בס', 'שירה'])
  assert.deepEqual(cleanProfile({ ...card, instruments: [] }).problems, ['instruments'])
})

test('instrumentsOf reads old one-instrument records and new lists', () => {
  assert.deepEqual(instrumentsOf({ instrument: 'בס' }), ['בס'])
  assert.deepEqual(instrumentsOf({ instruments: ['בס', 'שירה'] }), ['בס', 'שירה'])
  assert.deepEqual(instrumentsOf({}), [])
})

test('topInstruments counts every instrument of a two-instrument person', () => {
  const m = [{ kind: 'person', instruments: ['בס', 'שירה'] }, { kind: 'person', instruments: ['שירה'] }, { kind: 'person', instrument: 'גיטרה' }]
  assert.deepEqual(topInstruments(m), ['שירה', 'בס'])
})

test('tonight ends at the next 03:00 in Israel (winter +02:00, summer +03:00, after midnight, before)', () => {
  assert.equal(tonightEnds(new Date('2026-12-17T18:00:00Z')).toISOString(), '2026-12-18T01:00:00.000Z') // 20:00 → 03:00 next day (+02)
  assert.equal(tonightEnds(new Date('2026-12-17T23:30:00Z')).toISOString(), '2026-12-18T01:00:00.000Z') // 01:30 local → same night's 03:00
  assert.equal(tonightEnds(new Date('2026-12-18T01:00:00Z')).toISOString(), '2026-12-19T01:00:00.000Z') // exactly 03:00 → the next night
  assert.equal(tonightEnds(new Date('2026-07-01T17:00:00Z')).toISOString(), '2026-07-02T00:00:00.000Z') // summer (+03)
  const p = { tonightUntil: '2026-12-18T01:00:00.000Z' }
  assert.equal(isTonight(p, new Date('2026-12-18T00:59:59Z')), true)
  assert.equal(isTonight(p, new Date('2026-12-18T01:00:00Z')), false)
  assert.equal(isTonight({ tonightUntil: null }), false)
})

test('asPerson: the shape the map uses, neighbourhood level at most; hidden when not listed', () => {
  const now = new Date('2026-12-17T18:00:00Z')
  const p = cleanProfile({ ...card, instruments: ['בס', 'שירה'], tonightUntil: tonightEnds(now).toISOString() }).profile
  const me = asPerson(p, now)
  assert.deepEqual({ ...me }, { id: 'me', self: true, name: 'הדרמר', instruments: ['בס', 'שירה'], instrument: 'בס', level: LEVELS.mid, lookingFor: 'jam', genres: [], town: 'באר שבע', neighborhood: 'bs-ramot', availableTonight: true })
  assert.equal(asPerson(p, new Date('2026-12-18T02:00:00Z')).availableTonight, false, 'tonight expired')
  const omer = asPerson(cleanProfile({ ...card, area: 't-omer' }).profile, now)
  assert.equal(omer.town, 'עומר'); assert.equal(omer.neighborhood, null)
  assert.equal(asPerson({ ...p, listed: false }, now), null)
})

test('completeness: null → basic → good (genres, + needs for "players") → great (+ "about")', () => {
  const about = { prompt: 'dream', answer: 'רוק בחדר חזרות' }
  assert.equal(completeness(null), null)
  assert.equal(completeness(cleanProfile({ ...card, nickname: '' }).profile), null)
  assert.equal(completeness(cleanProfile(card).profile), 'basic')
  assert.equal(completeness(cleanProfile({ ...card, depth: { about } }).profile), 'basic', 'about without genres')
  assert.equal(completeness(cleanProfile({ ...card, depth: { genres: ['רוק'] } }).profile), 'good')
  assert.equal(completeness(cleanProfile({ ...card, depth: { genres: ['רוק'], about } }).profile), 'great')
  assert.equal(completeness(cleanProfile({ ...card, lookingFor: 'players', depth: { genres: ['רוק'], about } }).profile), 'basic', 'players without needs')
  assert.equal(completeness(cleanProfile({ ...card, lookingFor: 'players', depth: { genres: ['רוק'], needs: ['בס'] } }).profile), 'good')
})

test('"about": a known prompt and a 1-80 character answer without contact details; no weekly grid or duels are kept', () => {
  const about = x => cleanProfile({ ...card, depth: { about: x } }).profile.depth.about
  assert.deepEqual(about({ prompt: 'seek', answer: '  אוהב/ת   לאלתר ' }), { prompt: 'seek', answer: 'אוהב/ת לאלתר' })
  assert.equal(about({ prompt: 'nope', answer: 'x' }), null)
  assert.equal(about({ prompt: 'song', answer: '' }), null)
  assert.equal(about({ prompt: 'song', answer: 'א'.repeat(81) }), null)
  assert.equal(about({ prompt: 'song', answer: 'תתקשרו 0541234567' }), null)
  assert.equal(about({ prompt: 'song', answer: 'insta @me' }), null)
  const d = cleanProfile({ ...card, depth: { week: [[true]], duels: { a: 1 }, songs: ['x'] } }).profile.depth
  assert.deepEqual(Object.keys(d).sort(), ['about', 'genres', 'needs'])
})
