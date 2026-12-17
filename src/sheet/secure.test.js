import test from 'node:test'
import assert from 'node:assert/strict'
import { locationAllowed } from './secure.js'

test('location is asked for only on https or localhost; file:, content:, plain http are "blocked"', () => {
  const ok = u => locationAllowed(new URL(u))
  assert.equal(ok('https://riff.example/discover'), true)
  assert.equal(ok('http://localhost:8787/'), true); assert.equal(ok('http://127.0.0.1:8787/'), true)
  for (const u of ['file:///sdcard/Download/riff.html', 'content://com.whatsapp.provider.media/item/1', 'http://192.168.1.5:8787/', 'http://riff.example/'])
    assert.equal(ok(u), false, u)
})
