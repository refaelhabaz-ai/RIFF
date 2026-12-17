import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { setupMapProxy } from './mapproxy.mjs'
import { staticRoute } from './static.mjs'

/** No framework: a list of routes tried in order. No auth, no database (Phase 0). */
export function createApp({ distDir = 'dist', fixturesDir = 'fixtures', cacheDir = '.cache/map', mapOptions = {} } = {}) {
  const routes = [
    setupMapProxy({ cacheDir: resolve(cacheDir), ...mapOptions }),
    staticRoute(fixturesDir, { prefix: '/fixtures/' }),
    staticRoute(distDir, { spa: true }),
  ]
  return createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, 'http://x')
      for (const route of routes) if (await route(req, res, pathname)) return
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('לא נמצא')
    } catch {
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('שגיאה')
    }
  })
}
