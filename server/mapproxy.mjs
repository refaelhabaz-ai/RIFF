import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'

/* Map tiles come from OpenFreeMap (free OpenStreetMap vector tiles, no account) through this server:
   the page only talks to us, visitors' addresses are not sent to a third party, and every tile is cached
   on disk so repeat loads are instant. Ported from the old RIFF app. */
export const MAP_ORIGIN = 'https://tiles.openfreemap.org'

// Whitelist of upstream paths: style, TileJSON, tiles, glyphs, sprites. Anything else is a 404.
const SAFE = /^(styles\/[a-z0-9_-]+|[a-z0-9_]+(\/[a-z0-9_]+)?(\/\d{1,2}\/\d{1,6}\/\d{1,6}\.(pbf|png))?|natural_earth\/[a-z0-9_]+\/\d{1,2}\/\d{1,6}\/\d{1,6}\.png|fonts\/[A-Za-z0-9 ,_-]{1,120}\/\d{1,5}-\d{1,5}\.pbf|sprites\/[a-z0-9_]+\/[a-z0-9_]+(@2x)?\.(json|png))$/
const TYPES = { pbf: 'application/x-protobuf', png: 'image/png', json: 'application/json' }
const LONG = 7 * 86400 // tiles
const SHORT = 6 * 3600 // style, TileJSON (they point at the current tile version)

export function setupMapProxy({ cacheDir, fetcher = fetch, origin = MAP_ORIGIN }) {
  const inflight = new Map()

  async function get(path) {
    const key = createHash('sha1').update(path).digest('hex')
    const file = resolve(cacheDir, key.slice(0, 2), key)
    const ext = (path.match(/\.(pbf|png|json)$/) || [])[1]
    const maxAge = ext === 'pbf' || ext === 'png' ? LONG : SHORT
    const type = TYPES[ext] || 'application/json'
    let stale = null
    try {
      const s = await stat(file)
      const body = await readFile(file)
      if (Date.now() - s.mtimeMs < maxAge * 1000) return { body, type, maxAge }
      stale = body // expired, but better than nothing if upstream is down
    } catch { /* not cached yet */ }
    if (!inflight.has(path)) {
      inflight.set(path, (async () => {
        try {
          const r = await fetcher(`${origin}/${path.split('/').map(encodeURIComponent).join('/')}`)
          if (r.status === 404) throw Object.assign(new Error('tile 404'), { status: 404 })
          if (!r.ok) throw Object.assign(new Error('tile ' + r.status), { status: 502 })
          const body = Buffer.from(await r.arrayBuffer())
          await mkdir(resolve(cacheDir, key.slice(0, 2)), { recursive: true })
          await writeFile(file, body).catch(() => {})
          return { body, type, maxAge }
        } catch (e) {
          // Serve stale on error: an upstream outage or timeout must not remove the map for areas already cached.
          if (stale && e.status !== 404) return { body: stale, type, maxAge: 60 }
          throw e
        }
      })().finally(() => inflight.delete(path)))
    }
    return inflight.get(path)
  }

  /** Handles GET /api/map/<path>. Returns false for any other request. */
  return async function route(req, res, pathname) {
    if (!pathname.startsWith('/api/map/') || req.method !== 'GET') return false
    let path
    try { path = decodeURIComponent(pathname.slice('/api/map/'.length)) } catch { path = '' }
    if (!SAFE.test(path) || path.includes('..')) {
      res.writeHead(404, { 'Content-Type': 'application/json' }).end('{"error":"לא נמצא"}')
      return true
    }
    try {
      const { body, type, maxAge } = await get(path)
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': `public, max-age=${maxAge}`, 'X-Content-Type-Options': 'nosniff' }).end(body)
    } catch (e) {
      res.writeHead(e.status || 502, { 'Content-Type': 'application/json' }).end('{"error":"המפה צריכה חיבור לאינטרנט"}')
    }
    return true
  }
}
