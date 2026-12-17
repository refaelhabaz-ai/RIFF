import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApp } from './app.mjs'

async function start(options) {
  const server = createApp(options)
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => new Promise(r => server.close(r)) }
}

test('map tiles are proxied, cached, and only known paths are allowed', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'riff-map-')), calls = []
  const fetcher = async url => {
    calls.push(url)
    if (url.includes('/14/')) return new Response(Buffer.from('TILE'))
    if (url.endsWith('/styles/positron')) return Response.json({ version: 8 })
    return new Response('nope', { status: 404 })
  }
  const { base, close } = await start({ cacheDir: dir, distDir: dir, fixturesDir: dir, mapOptions: { fetcher } })
  try {
    const tile = base + '/api/map/backup_planet/20261122_124456_pt/14/9775/6640.pbf'
    let r = await fetch(tile)
    assert.equal(r.status, 200); assert.equal(await r.text(), 'TILE'); assert.equal(r.headers.get('content-type'), 'application/x-protobuf')
    r = await fetch(tile)
    assert.equal(await r.text(), 'TILE'); assert.equal(calls.length, 1, 'second request is served from the cache')
    assert.equal((await fetch(base + '/api/map/styles/positron')).status, 200)
    assert.equal((await fetch(base + '/api/map/fonts/Noto%20Sans%20Regular/1280-1535.pbf')).status, 404, 'upstream 404 stays 404')
    assert.equal((await fetch(base + '/api/map/..%2F..%2Fetc%2Fpasswd')).status, 404)
    assert.equal((await fetch(base + '/api/map/https:%2F%2Fevil.example%2Fx')).status, 404)
    assert.equal(calls.some(u => !u.startsWith('https://tiles.openfreemap.org/')), false)
  } finally { await close() }
})

test('upstream failure answers 502 with a Hebrew message', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'riff-map-'))
  const { base, close } = await start({ cacheDir: dir, distDir: dir, fixturesDir: dir, mapOptions: { fetcher: async () => new Response('x', { status: 500 }) } })
  try {
    const r = await fetch(base + '/api/map/styles/positron')
    assert.equal(r.status, 502); assert.match((await r.json()).error, /חיבור/)
  } finally { await close() }
})

test('static: serves the build, falls back to index.html for app routes, never leaves its folder', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'riff-static-'))
  await mkdir(join(dir, 'dist')); await mkdir(join(dir, 'fx'))
  await writeFile(join(dir, 'dist', 'index.html'), '<html>riff</html>'); await writeFile(join(dir, 'secret.txt'), 'secret'); await writeFile(join(dir, 'fx', 'a.json'), '[1]')
  const { base, close } = await start({ cacheDir: join(dir, 'c'), distDir: join(dir, 'dist'), fixturesDir: join(dir, 'fx') })
  try {
    assert.equal(await (await fetch(base + '/')).text(), '<html>riff</html>')
    assert.equal(await (await fetch(base + '/discover')).text(), '<html>riff</html>')
    assert.equal(await (await fetch(base + '/fixtures/a.json')).text(), '[1]')
    assert.equal((await fetch(base + '/missing.js')).status, 404)
    const raw = await new Promise(res => { import('node:http').then(({ get }) => get({ host: '127.0.0.1', port: new URL(base).port, path: '/../secret.txt' }, r => res(r.statusCode))) })
    assert.notEqual(raw, 200)
    assert.equal((await fetch(base + '/%2e%2e%2fsecret.txt')).status === 200 && (await (await fetch(base + '/%2e%2e%2fsecret.txt')).text()) === 'secret', false)
  } finally { await close() }
})

test('serve stale on error: an expired cached tile is returned when upstream fails; a 404 is still a 404', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'riff-stale-'))
  let up = true
  const fetcher = async url => { if (!up) throw new Error('offline'); return url.endsWith('/styles/positron') ? Response.json({ version: 8, n: 1 }) : new Response('nope', { status: 404 }) }
  const { base, close } = await start({ cacheDir: dir, distDir: dir, fixturesDir: dir, mapOptions: { fetcher } })
  try {
    assert.equal((await fetch(base + '/api/map/styles/positron')).status, 200)
    // age every cached file past the 6 h freshness window
    const { readdir, utimes } = await import('node:fs/promises')
    const old = new Date(Date.now() - 7 * 3600 * 1000)
    for (const d of await readdir(dir)) if (d.length === 2) for (const f of await readdir(join(dir, d))) await utimes(join(dir, d, f), old, old)
    up = false
    const r = await fetch(base + '/api/map/styles/positron')
    assert.equal(r.status, 200); assert.equal((await r.json()).n, 1)
    assert.equal(r.headers.get('cache-control'), 'public, max-age=60', 'stale copies are re-checked soon')
    assert.equal((await fetch(base + '/api/map/styles/other')).status, 502, 'nothing cached and upstream down: 502')
  } finally { await close() }
})
