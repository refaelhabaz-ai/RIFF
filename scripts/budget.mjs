// Bundle budget check on dist/: initial (entry JS+CSS from index.html) vs. the lazy map chunk. gzip -9 sizes.
import { readFile, readdir } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

const BUDGET = { initial: 72 * 1024, map: 350 * 1024 } // initial: React 19 runtime (~69 KB) is the floor; approved 2026-12-15, no framework swap
const gz = async f => gzipSync(await readFile(`dist/assets/${f}`), { level: 9 }).length
const html = await readFile('dist/index.html', 'utf8')
const initialFiles = [...html.matchAll(/assets\/([^"]+\.(?:js|css))/g)].map(m => m[1])
const all = (await readdir('dist/assets')).filter(f => /\.(js|css)$/.test(f))
const sum = async list => (await Promise.all(list.map(gz))).reduce((a, b) => a + b, 0)
const initial = await sum(initialFiles), map = await sum(all.filter(f => f.startsWith('DiscoverPage-')))
const kb = n => (n / 1024).toFixed(1) + ' KB'
console.log(`initial (shell + nav): ${kb(initial)} gzip  [budget ${kb(BUDGET.initial)}]  ${initialFiles.join(', ')}`)
console.log(`map chunk (lazy):      ${kb(map)} gzip  [budget ${kb(BUDGET.map)}]`)
if (initial > BUDGET.initial || map > BUDGET.map) { console.error('OVER BUDGET'); process.exit(1) }
