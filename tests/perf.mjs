// Pan/zoom frame-time harness: 2,000 points, Pixel-class viewport, 4x CPU throttle, flat vs 3D, town zoom vs z15.
// Usage: node tests/perf.mjs [baseUrl]. Headless Chromium uses SOFTWARE GL, so absolute numbers are pessimistic; use them to compare modes.
import { chromium, ARGS } from './lib.mjs'

const base = process.argv[2] || 'http://127.0.0.1:8787/'
const THROTTLE = Number(process.env.THROTTLE ?? 4), POINTS = Number(process.env.POINTS ?? 2000)
const RUNS = [['flat', 'town z11.5', 11.5], ['3d', 'town z11.5', 11.5], ['flat', 'z15', 15], ['3d', 'z15', 15]]
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(p / 100 * s.length) - 1)] }
const browser = await chromium.launch({ args: ARGS })
const out = []
for (const [scene, label, zoom] of RUNS) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  await page.goto(`${base}?dev=1&points=${POINTS}&scene=${scene}`)
  await page.waitForSelector('.map[data-status="ready"]', { timeout: 30000 })
  await page.evaluate(z => window.__riffMap.jumpTo({ zoom: z, center: [34.7925, 31.2457] }), zoom)
  await page.waitForTimeout(3000)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  const r = await page.evaluate(({ zoom }) => new Promise(done => {
    const map = window.__riffMap, frames = [], longTasks = []
    new PerformanceObserver(l => l.getEntries().forEach(e => longTasks.push(e.duration))).observe({ entryTypes: ['longtask'] })
    const c0 = [34.7925, 31.2457], T = 6000, WARM = 1500, t0 = performance.now(); let last = t0
    const span = zoom > 14 ? 0.004 : 0.04 // pan amplitude in degrees
    const step = now => {
      const t = now - t0, k = t / 1000
      map.jumpTo({ center: [c0[0] + Math.sin(k * 1.3) * span, c0[1] + Math.cos(k * 0.9) * span * 0.7], zoom: zoom + Math.sin(k * 0.8) * 0.35 })
      if (t > WARM) frames.push(now - last)
      last = now
      if (t < T) requestAnimationFrame(step); else done({ frames, longTasks })
    }
    requestAnimationFrame(step)
  }), { zoom })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  const f = r.frames, med = pct(f, 50), p95 = pct(f, 95)
  out.push({ points: POINTS, throttle: THROTTLE, scene, view: label, frames: f.length, median: +med.toFixed(1), p95: +p95.toFixed(1), fps: +(1000 / (f.reduce((a, b) => a + b, 0) / f.length)).toFixed(1), longTasks: r.longTasks.length, longMs: Math.round(r.longTasks.reduce((a, b) => a + b, 0)) })
  await ctx.close()
}
await browser.close()
console.table(out)
console.log(JSON.stringify(out))
