import { readFile, stat } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
}

/** Serves files under `root` (GET/HEAD only). Unknown paths fall back to index.html when `spa` is set. Never leaves `root`. */
export function staticRoute(root, { spa = false, prefix = '/' } = {}) {
  const base = resolve(root)
  return async function route(req, res, pathname) {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || !pathname.startsWith(prefix)) return false
    let rel
    try { rel = decodeURIComponent(pathname.slice(prefix.length)) } catch { return false }
    if (rel.includes('\0')) return false
    let file = resolve(base, rel || 'index.html')
    if (file !== base && !file.startsWith(base + sep)) return false
    let s = await stat(file).catch(() => null)
    if (s?.isDirectory()) { file = resolve(file, 'index.html'); s = await stat(file).catch(() => null) }
    if (!s && spa && !extname(rel)) { file = resolve(base, 'index.html'); s = await stat(file).catch(() => null) }
    if (!s) return false
    const hashed = /\/assets\/.+-[\w-]{8,}\./.test(pathname)
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache', 'X-Content-Type-Options': 'nosniff' })
    res.end(req.method === 'HEAD' ? undefined : await readFile(file))
    return true
  }
}
