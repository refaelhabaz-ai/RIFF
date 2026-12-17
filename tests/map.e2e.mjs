// Map e2e (playwright-core). Usage: node tests/map.e2e.mjs [baseUrl]   (baseUrl = served build, or a file:// standalone page)
import { chromium, ARGS, reporter, collectErrors, NETWORK_NOISE } from './lib.mjs'

const base = process.argv[2] || 'http://127.0.0.1:8787/'
const sep = base.startsWith('file:') ? '#' : '?'
const url = q => base + sep + q
const { check, done } = reporter()
const browser = await chromium.launch({ args: ARGS })
const ready = p => p.waitForSelector('.map[data-status="ready"]', { timeout: 25000 })
const sourceCount = (p, id) => p.evaluate(id => window.__riffMap.getSource(id).serialize().data.features.length, id)
const layerVis = (p, id) => p.evaluate(id => window.__riffMap.getLayoutProperty(id, 'visibility'), id)

// ---- 360px, dev panel on, flat first ----
{
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } }), page = await ctx.newPage(), errors = collectErrors(page)
  const warnings = []; page.on('console', m => { if (m.type() === 'warning') warnings.push(m.text()) })
  await page.goto(url('dev=1&scene=flat')); await ready(page)
  check('flat on request', await page.$eval('.map', e => e.dataset.scene) === 'flat' && await layerVis(page, 'riff-buildings') === 'none')
  check('no horizontal overflow at 360px', await page.evaluate(() => document.documentElement.scrollWidth <= 360))
  const small = await page.$$eval('.shell button, .shell a[href], .shell input, .shell select', els => els.filter(e => !e.closest('.maplibregl-ctrl-attrib-inner') && e.offsetParent !== null).map(e => { const r = e.getBoundingClientRect(); return { t: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) } }).filter(x => x.w < 44 || x.h < 44))
  check('no control under 44px (incl. attribution button)', small.length === 0, JSON.stringify(small))
  check('attribution stays visible', await page.$eval('.maplibregl-ctrl-attrib', e => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).display !== 'none' }))
  const attr = await page.$eval('.maplibregl-ctrl-attrib-button', e => { const r = e.getBoundingClientRect(); return [r.width, r.height] }).catch(() => null)
  check('attribution button is 44px', !!attr && attr[0] >= 44 && attr[1] >= 44, JSON.stringify(attr))

  // datasets via the dev panel: areas, never people
  const areaIds = () => page.evaluate(() => [...new Set(window.__riffMap.getSource('areas').serialize().data.features.map(f => f.properties.id))].sort())
  const towns = ['t-bs', 't-lehavim', 't-meitar', 't-netivot', 't-ofakim', 't-omer']
  await page.click('.dev button:text-is("0")'); await page.waitForTimeout(500)
  check('0 points: every town is still an area ("אין עדיין נגנים"), anchors still there (7 places + 6 shows)', JSON.stringify(await areaIds()) === JSON.stringify(towns) && await sourceCount(page, 'anchors') === 13)
  const pills = () => page.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.filter(f => f.geometry.type === 'Point').map(f => f.properties))
  check('0 points: each town pill says "<town> · אין עדיין נגנים"', (await pills()).every(p => p.pill.includes(`${p.name} · אין עדיין נגנים`)))
  await page.click('.dev button:text-is("5")'); await page.waitForTimeout(500)
  check('5 points (MIN_GROUP 1): their two neighbourhoods (Ramot, center) + all six towns', JSON.stringify(await areaIds()) === JSON.stringify(['bs-center', 'bs-ramot', ...towns].sort()), (await areaIds()).join())
  await page.click('.dev button:text-is("40")'); await page.waitForTimeout(500)
  const ids40 = await areaIds()
  check('40 points: areas at both levels', ids40.some(i => i.startsWith('bs-')) && ids40.some(i => i.startsWith('t-')), ids40.join())
  check('no per-person source or cluster layer exists', await page.evaluate(() => !window.__riffMap.getSource('people') && !window.__riffMap.getLayer('clusters') && !window.__riffMap.getLayer('people')))
  const feats = await page.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features)
  check('privacy: one polygon + one pill point per area; only counts and a pill key; neighbourhoods have >= MIN_GROUP (1), towns any count', feats.filter(f => f.geometry.type === 'Polygon').length === feats.filter(f => f.geometry.type === 'Point').length && feats.every(f => Object.keys(f.properties).every(k => ['id', 'level', 'always', 'name', 'n', 'tonight', 'focus', 'pill'].includes(k)) && (f.properties.level === 'town' || f.properties.n >= 1)))
  check('pills show at most 2 instrument icons', feats.every(f => f.geometry.type !== 'Point' || f.properties.pill.split('|')[3].split(',').filter(Boolean).length <= 2))
  const styleLayers = await page.evaluate(() => window.__riffMap.getStyle().layers.map(l => l.id))
  check('NO glow / inner wash / red outline on areas: only area-fill + area-line exist', !styleLayers.some(i => /glow|selected/.test(i)) && styleLayers.filter(i => i.startsWith('area-')).sort().join() === 'area-fill,area-line,area-pill-focus,area-pill-hood,area-pill-town')
  check('pills draw above pins (collision priority): town pills above places and shows, neighbourhood pills above town pills', ['places', 'shows'].every(i => styleLayers.indexOf('area-pill-town') > styleLayers.indexOf(i)) && styleLayers.indexOf('area-pill-hood') > styleLayers.indexOf('area-pill-town') && styleLayers.indexOf('area-pill-focus') > styleLayers.indexOf('area-pill-hood'))
  const look = () => page.evaluate(() => JSON.stringify(window.__riffMap.getStyle().layers.filter(l => /^area-(fill|line)$/.test(l.id)).map(l => [l.id, l.paint])))
  const flatLook = await look()
  check('areas have no red anywhere in their paint', !/cf3818|b92f12|#f00|red/i.test(flatLook))

  // toggle: flat -> 3D
  await page.click('.map-ctrl button')
  check('toggle switches to 3D (aria-pressed, layers visible)', await page.$eval('.map-ctrl button', e => e.getAttribute('aria-pressed')) === 'true' && await layerVis(page, 'riff-buildings') === 'visible' && await layerVis(page, 'riff-tower') === 'visible')
  check('3D pitch is 50° after the animation', await page.waitForFunction(() => Math.abs(window.__riffMap.getPitch() - 50) < 0.5, null, { timeout: 4000 }).then(() => true, () => false))
  check('3D: area tint and outline are IDENTICAL to flat (same paint, nothing tonight-specific)', await look() === flatLook)
  check('3D: place pins ride on their towers (icon-offset is a zoom expression); flat: no offset', await page.evaluate(() => window.__riffMap.getLayoutProperty('places', 'icon-offset')[0] === 'interpolate'))
  const towers = await page.evaluate(() => window.__riffMap.getSource('riff-towers').serialize().data.features.map(f => f.properties.id).sort())
  check('towers: 2 real music places + 3 demo, no shops', JSON.stringify(towers) === JSON.stringify(['feedback', 'meitar-learn', 'ofakim-stage', 'omer-jam', 'tammuz']), towers.join())

  // tap an area -> inverted pill + card with exactly its members; zoom level decides town vs neighbourhood
  const tap = async (id, zoom) => {
    const [x, y] = await page.evaluate(async ([id, zoom]) => {
      const m = window.__riffMap, c = JSON.parse(JSON.stringify(m.getSource('areas').serialize().data.features.find(f => f.properties.id === id && f.geometry.type === 'Point').geometry.coordinates))
      m.jumpTo({ center: c, zoom, padding: { top: 0, bottom: 200, left: 0, right: 0 } }); await new Promise(r => m.once('idle', r)); const p = m.project(c); const r = m.getCanvas().getBoundingClientRect(); return [r.left + p.x, r.top + p.y]
    }, [id, zoom])
    await page.mouse.click(x, y); await page.waitForTimeout(700)
  }
  const selPill = () => page.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.filter(f => f.geometry.type === 'Point' && f.properties.pill.endsWith('|1')).map(f => f.properties.id))
  await tap('bs-ramot', 13)
  check('tap a neighbourhood -> card titled "רמות, באר שבע" with "אזור משוער" and 3 member rows', await page.locator('.card-title').textContent().catch(() => null) === 'רמות, באר שבע' && await page.locator('.card li.row').count() === 3 && (await page.locator('.card').textContent()).includes('אזור משוער'))
  check('member rows say "בשכונת רמות", are labelled דוגמה and name the instrument', (await page.locator('.card li.row').allTextContents()).every(t => t.includes('בשכונת רמות') && t.includes('דוגמה') && /גיטרה|בס|תופים|קלידים|שירה|כינור|חצוצרה|סקסופון|חסרים/.test(t)))
  check('the selected area is shown by its INVERTED PILL only', JSON.stringify(await selPill()) === '["bs-ramot"]')
  check('focus moves to the card title', await page.evaluate(() => document.activeElement?.className) === 'card-title')
  await page.keyboard.press('Escape')
  check('Escape closes the card; no pill stays selected', await page.locator('.card').count() === 0 && (await selPill()).length === 0)
  await tap('t-bs', 10.5)
  check('zoomed out, a tap on a TOWN area opens its list (all its musicians)', await page.locator('.card-title').textContent().catch(() => null) === 'באר שבע' && await page.locator('.card li.row').count() > 5)
  await page.keyboard.press('Escape')
  await page.evaluate(() => window.__riffMap.jumpTo({ zoom: 11.5, center: [34.7925, 31.2457], padding: { top: 0, bottom: 0, left: 0, right: 0 } }))

  // dev frame-time readout
  await page.evaluate(() => { const m = window.__riffMap; let i = 0; const t = setInterval(() => { m.jumpTo({ center: [34.79 + (i++ % 20) * 0.0005, 31.24] }); if (i > 40) clearInterval(t) }, 30) })
  check('dev panel: live frame-time readout appears while the map renders', await page.waitForFunction(() => /fps/.test(document.querySelector('[data-testid="frame-readout"]')?.textContent || ''), null, { timeout: 8000 }).then(() => true, () => false))

  // Hebrew labels on every base symbol layer
  const labels = await page.evaluate(() => window.__riffMap.getStyle().layers.filter(l => l.type === 'symbol' && l.layout['text-field'] && !['cluster-count', 'places'].includes(l.id)).map(l => [l.id, JSON.stringify(l.layout['text-field']), l.layout.visibility]))
  check('every base label uses name:he (shields hidden)', labels.every(([id, f, v]) => /shield/.test(id) ? v === 'none' : f === '["coalesce",["get","name:he"],["get","name"]]'), labels.filter(([id, f]) => !f.includes('name:he')).map(x => x[0]).join())
  const hard = errors.filter(e => !NETWORK_NOISE.test(e))
  check('no console errors', hard.length === 0, hard.join(' | '))
  check('no MapLibre "Expected value to be of type number, but found null" warning (road shields removed from the base style)', warnings.filter(w => /Expected value/.test(w)).length === 0, String(warnings.length))
  check('road-shield layers are gone from the style', await page.evaluate(() => !window.__riffMap.getStyle().layers.some(l => /shield/.test(l.id))))
  await ctx.close()
}

// ---- reduced motion: switching is instant ----
{
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' }), page = await ctx.newPage()
  await page.goto(url('dev=1&scene=3d')); await ready(page)
  await page.click('.map-ctrl button'); await page.waitForTimeout(80)
  check('reduced motion: 3D -> flat is instant (pitch 0 within 80 ms)', await page.evaluate(() => window.__riffMap.getPitch()) === 0)
  check('reduced motion: building heights are not eased', await page.evaluate(() => window.__riffMap.getPaintProperty('riff-buildings', 'fill-extrusion-height')[0]) === 'step')
  await ctx.close()
}

// ---- automatic fall-back to flat when frames are slow ----
{
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } }), page = await ctx.newPage()
  await page.goto(url('dev=1&scene=measure&fakeSlow=60')); await ready(page)
  const flat = await page.waitForFunction(() => document.querySelector('.map')?.dataset.scene === 'flat', null, { timeout: 30000 }).then(() => true, () => false)
  check('slow frames -> falls back to flat', flat)
  check('fall-back notice is shown and dismissable', await page.locator('.map-notice').isVisible() && (await page.click('.map-notice button'), await page.locator('.map-notice').count()) === 0)
  await ctx.close()
}

// ---- error state: the style fails, retry works ----
{
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } }), page = await ctx.newPage()
  if (!base.startsWith('file:')) {
    await page.route('**/api/map/styles/positron', r => r.abort())
    await page.goto(url('dev=1')); await page.waitForSelector('.map-error', { timeout: 12000 })
    check('error state: panel with retry (style failed)', await page.getByText('המפה לא נטענה').isVisible())
    const b = await page.$eval('.map-error button', e => { const r = e.getBoundingClientRect(); return [r.width, r.height] })
    check('retry button >= 44px', b[0] >= 44 && b[1] >= 44)
    await page.unroute('**/api/map/styles/positron'); await page.click('.map-error button'); await ready(page)
    check('retry recovers', true)
  } else {
    await page.route('https://tiles.openfreemap.org/styles/positron', r => r.abort())
    await page.goto(url('dev=1')); await page.waitForSelector('.map-error', { timeout: 12000 })
    check('error state (standalone): panel with retry', await page.getByText('המפה לא נטענה').isVisible())
  }
  await ctx.close()
}
await browser.close()
process.exit(done() ? 0 : 1)
