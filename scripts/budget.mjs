// Bundle budget check on dist/: initial (entry JS+CSS from index.html), the lazy map, and the lazy profile (Card flow + "אני").
// A lazy chunk shared by both (e.g. the area picker) is counted in BOTH, as each one loads it. gzip -9 sizes.
import { readFile, readdir } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

const BUDGET = { initial: 72 * 1024, map: 350 * 1024, profile: 20 * 1024 } // initial: React 19 runtime (~69 KB) is the floor; approved 2026-12-15, no framework swap
const gz = async f => gzipSync(await readFile(`dist/assets/${f}`), { level: 9 }).length
const html = await readFile('dist/index.html', 'utf8')
const initialFiles = [...html.matchAll(/assets\/([^"]+\.(?:js|css))/g)].map(m => m[1])
const all = (await readdir('dist/assets')).filter(f => /\.(js|css)$/.test(f))
const sum = async list => (await Promise.all(list.map(gz))).reduce((a, b) => a + b, 0)
const lazy = all.filter(f => !initialFiles.includes(f)), PROFILE = /^(CardFlow|MePage)-|^flow-.*\.css$/ // + flow-*.css: the Card flow's own styles
const shared = lazy.filter(f => !f.startsWith('DiscoverPage-') && !PROFILE.test(f))
const initial = await sum(initialFiles), map = await sum(lazy.filter(f => !PROFILE.test(f)))
const profile = await sum([...lazy.filter(f => PROFILE.test(f)), ...shared])
const kb = n => (n / 1024).toFixed(1) + ' KB'
console.log(`initial (shell + nav): ${kb(initial)} gzip  [budget ${kb(BUDGET.initial)}]  ${initialFiles.join(', ')}`)
console.log(`map chunk (lazy):      ${kb(map)} gzip  [budget ${kb(BUDGET.map)}]`)
console.log(`profile (lazy):        ${kb(profile)} gzip  [budget ${kb(BUDGET.profile)}]  incl. shared: ${shared.join(', ') || 'none'}`)
if (initial > BUDGET.initial || map > BUDGET.map || profile > BUDGET.profile) { console.error('OVER BUDGET'); process.exit(1) }
