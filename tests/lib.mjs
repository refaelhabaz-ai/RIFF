import { createRequire } from 'node:module'
// playwright-core is a dev tool, not an app dependency: use the local one if installed, else the global one.
const require = createRequire(import.meta.url)
let pw
try { pw = require('playwright-core') } catch { pw = require(require.resolve('playwright-core', { paths: ['/opt/node-tools/node_modules'] })) }
export const { chromium } = pw
export const ARGS = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
export function reporter() {
  const results = []
  return { results, check(name, ok, info = '') { results.push(ok); console.log(ok ? 'PASS' : 'FAIL', name, info) }, done() { const f = results.filter(r => !r).length; console.log(`\n${results.length - f}/${results.length} passed`); return f === 0 } }
}
export const NETWORK_NOISE = /Failed to load resource|openfreemap|net::ERR|AJAXError/i
export function collectErrors(page) {
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push('pageerror: ' + e.message))
  return errors
}
