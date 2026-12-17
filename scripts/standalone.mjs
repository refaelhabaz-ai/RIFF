// Turns the standalone Vite build into ONE html file: JS, CSS and fixtures inlined. Opens from disk, no server.
import { readFile, writeFile, mkdir } from 'node:fs/promises'

const dir = 'standalone/build'
let html = await readFile(`${dir}/index.html`, 'utf8')
const inline = async (re, wrap) => {
  const found = [...html.matchAll(re)]
  for (const m of found) html = html.replace(m[0], () => wrap(m[0]))
  return found.length
}
const files = {}
for (const m of html.matchAll(/(?:src|href)="\.?\/?(assets\/[^"]+)"/g)) files[m[1]] = await readFile(`${dir}/${m[1]}`, 'utf8')

html = html.replace(/<link rel="stylesheet"[^>]*href="\.?\/?(assets\/[^"]+)"[^>]*>/g, (_, f) => `<style>${files[f]}</style>`)
html = html.replace(/<link rel="modulepreload"[^>]*>/g, '')
const scripts = []
html = html.replace(/<script type="module"[^>]*src="\.?\/?(assets\/[^"]+)"[^>]*><\/script>/g, (_, f) => { scripts.push(files[f]); return '' })

const fixtures = {}
for (const k of ['people', 'bands', 'shows', 'places']) fixtures[k] = JSON.parse(await readFile(`fixtures/${k}.json`, 'utf8'))
const data = `<script>window.__RIFF_FIXTURES__=${JSON.stringify(fixtures).replace(/</g, '\\u003c')}</script>`
// the module script goes at the end of <body>, after #root exists
html = html.replace('</body>', () => `${data}<script type="module">${scripts.join('\n').replace(/<\/script/gi, '<\\/script')}</script></body>`)
await mkdir('standalone', { recursive: true })
await writeFile('standalone/riff-core-standalone.html', html)
console.log('standalone/riff-core-standalone.html', (html.length / 1024).toFixed(0) + ' KB')
