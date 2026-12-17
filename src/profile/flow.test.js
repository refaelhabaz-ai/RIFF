import test from 'node:test'
import assert from 'node:assert/strict'
import { firstOpenStep, toggleInstrument, nicknameExamples, payoffLine, areaLabel, STEPS } from './flow.js'
import { nicknameProblem } from '../../shared/profile.js'

test('six screens, one decision each, in the spec order', () => {
  assert.deepEqual(STEPS, ['instruments', 'level', 'lookingFor', 'area', 'nickname', 'tonight'])
})

test('a draft resumes on the first unanswered screen', () => {
  assert.equal(firstOpenStep({}), 0)
  assert.equal(firstOpenStep({ instruments: ['בס'] }), 1)
  assert.equal(firstOpenStep({ instruments: ['בס'], level: 'mid' }), 2)
  assert.equal(firstOpenStep({ instruments: ['בס'], level: 'mid', lookingFor: 'jam' }), 3)
  assert.equal(firstOpenStep({ instruments: ['בס'], level: 'mid', lookingFor: 'jam', area: 'bs-ramot', nickname: 'x' }), 4)
  assert.equal(firstOpenStep({ instruments: ['בס'], level: 'mid', lookingFor: 'jam', area: 'bs-ramot', nickname: 'הבסיסט' }), 5)
})

test('instruments: toggle on and off, a third one is refused', () => {
  let r = toggleInstrument([], 'בס'); assert.deepEqual(r, { list: ['בס'], refused: false })
  r = toggleInstrument(r.list, 'שירה'); assert.deepEqual(r.list, ['בס', 'שירה'])
  assert.deepEqual(toggleInstrument(r.list, 'תופים'), { list: ['בס', 'שירה'], refused: true })
  assert.deepEqual(toggleInstrument(r.list, 'בס').list, ['שירה'])
  assert.equal(toggleInstrument([], 'קזו').list.length, 0)
})

test('nickname examples are deterministic, valid and never a real-name form', () => {
  const a = nicknameExamples(['תופים'], 'bs-ramot')
  assert.deepEqual(a, nicknameExamples(['תופים'], 'bs-ramot'))
  assert.deepEqual(a, ['תופים מרמות', 'המתופף/ת', 'ריף רמות'])
  assert.ok(a.every(x => !nicknameProblem(x)))
  assert.equal(nicknameExamples([], null).length, 3)
})

test('payoff line and area label', () => {
  assert.equal(payoffLine({ instruments: ['תופים'], area: 'bs-ramot' }), 'כך תופיעו במפה: נגן/ית תופים בשכונת רמות')
  assert.equal(payoffLine({ instruments: ['בס'], area: 't-omer' }), 'כך תופיעו במפה: נגן/ית בס בעומר')
  assert.equal(areaLabel('bs-ramot'), 'רמות, באר שבע'); assert.equal(areaLabel('t-omer'), 'עומר')
})

test('the meter offers the one next step: genres, then needs (for "players"), then "about", then nothing', async () => {
  const { nextStep } = await import('./flow.js')
  const p = { lookingFor: 'jam', depth: { genres: [], needs: [], about: null } }
  assert.equal(nextStep(p).field, 'genres')
  assert.equal(nextStep({ ...p, depth: { ...p.depth, genres: ['רוק'] } }).field, 'about')
  assert.equal(nextStep({ ...p, lookingFor: 'players', depth: { ...p.depth, genres: ['רוק'] } }).field, 'needs')
  assert.equal(nextStep({ ...p, depth: { genres: ['רוק'], needs: [], about: { prompt: 'song', answer: 'x' } } }), null)
})
