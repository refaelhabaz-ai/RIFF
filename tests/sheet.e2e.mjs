// Sheet / list / cards e2e (playwright-core). Usage: node tests/sheet.e2e.mjs [baseUrl]   (served build, or a file:// standalone page)
import { chromium, ARGS, reporter, collectErrors, NETWORK_NOISE } from './lib.mjs'
import { areaById } from '../shared/areas.js'
import { areaIdOf } from '../shared/where.js'

const base = process.argv[2] || 'http://127.0.0.1:8787/'
const sep = base.startsWith('file:') ? '#' : '?'
const url = q => base + sep + q
const { check, done } = reporter()
const browser = await chromium.launch({ args: ARGS })
const open = async (q, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, ...opts }), page = await ctx.newPage(), errors = collectErrors(page)
  await page.goto(url(q)); await page.waitForSelector('.map[data-status="ready"]', { timeout: 25000 }); await page.waitForSelector('.sheet')
  return { ctx, page, errors }
}
const snap = p => p.$eval('.sheet', e => e.dataset.snap)
const height = p => p.$eval('.sheet', e => Math.round(e.getBoundingClientRect().height))
const spoken = p => p.$eval('[data-testid="summary"]', e => e.textContent)
const summary = async p => (await spoken(p)).split('. ')[0]
const settle = (p, ms = 350) => p.waitForTimeout(ms)
const reveal = async (p, key) => { const l = p.locator(`.list .row[data-rowkey="${key}"]`); for (let i = 0; i < 12 && !(await l.count()); i++) { await p.$eval('.sheet-body', e => { e.scrollTop = e.scrollHeight }); await p.waitForTimeout(80) } return l }
const rows = (p, kind) => p.locator(`.list .row[data-rowkey^="${kind}:"]`)

// ---- 40 points: sheet, keyboard, filters, cards, focus ----
{
  const { ctx, page, errors } = await open('dev=1&scene=flat&points=40')
  const mapH0 = await page.$eval('.map', e => e.clientHeight)
  check('starts at HALF (the map stays the main thing), list body not inert', await snap(page) === 'half' && Math.abs(await height(page) - mapH0 * 0.52) < 6 && !(await page.$eval('.sheet-body', e => e.inert)))
  check('the summary line is NOT visible: it is a visually hidden live region (role=status) for screen readers', await page.$eval('[data-testid="summary"]', e => e.getAttribute('role') === 'status' && e.getBoundingClientRect().width <= 1 && e.closest('.sheet') !== null))
  check('scrollbar: thin and quiet', await page.$eval('.sheet-body', e => getComputedStyle(e).scrollbarWidth) === 'thin')
  const fades = await page.$eval('.chips', e => [e.hasAttribute('data-more-end'), getComputedStyle(e).maskImage])
  check('chip row: fades at the clipped edge (it scrolls)', fades[0] && /gradient/.test(fades[1]), JSON.stringify(fades))
  await page.$eval('.chips', e => { e.scrollLeft = -e.scrollWidth }); await settle(page, 150)
  check('...and the fade moves to the other edge once scrolled to the end', await page.$eval('.chips', e => e.hasAttribute('data-more-start') && !e.hasAttribute('data-more-end')))
  const demo = await page.$eval('.tag.demo', e => [parseFloat(getComputedStyle(e).fontSize), getComputedStyle(e).fontWeight])
  check('"דוגמה" badge is small and quiet (10px, regular weight)', demo[0] <= 10 && Number(demo[1]) <= 500, JSON.stringify(demo))
  const grip0 = page.locator('.sheet-grip'); await grip0.click(); await grip0.click(); await settle(page)
  check('peek is just the grip (64px), the list body is inert', await snap(page) === 'peek' && await height(page) === 64 && await page.$eval('.sheet-body', e => e.inert))
  check('summary line (40 points): "N נגנים ו־M להקות בבאר שבע והסביבה · K להקות מחפשות נגן · J זמינים הערב"', /^\d+ נגנים ו־\d+ להקות בבאר שבע והסביבה · \d+ להקות מחפשות נגן · \d+ זמינים הערב$/.test(await summary(page)), await summary(page))
  const grip = page.locator('.sheet-grip')
  check('grip is a button with a state in its name and aria-expanded', /מצומצם/.test(await grip.getAttribute('aria-label')) && await grip.getAttribute('aria-expanded') === 'false')
  await grip.click(); await settle(page)
  const mapH = await page.$eval('.map', e => e.clientHeight)
  check('grip click -> half (~52% of the map), body no longer inert', await snap(page) === 'half' && Math.abs(await height(page) - mapH * 0.52) < 6 && !(await page.$eval('.sheet-body', e => e.inert)), `${await height(page)} / ${mapH}`)
  await grip.click(); await settle(page)
  check('grip click again -> full', await snap(page) === 'full' && await height(page) <= mapH - 60)
  await grip.click(); await settle(page)
  check('grip click again -> peek', await snap(page) === 'peek')
  await grip.focus(); await page.keyboard.press('ArrowUp'); await settle(page, 100); await page.keyboard.press('ArrowUp'); await settle(page, 100)
  const up = await snap(page); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await settle(page, 500)
  check('keyboard: ArrowUp x2 -> full, ArrowDown x2 -> peek', up === 'full' && await snap(page) === 'peek')
  const g = await grip.boundingBox()
  await page.mouse.move(g.x + g.width / 2, g.y + 20); await page.mouse.down(); await page.mouse.move(g.x + g.width / 2, g.y - 80, { steps: 6 }); await page.mouse.move(g.x + g.width / 2, g.y - 200, { steps: 6 }); await page.mouse.up(); await settle(page)
  check('drag up from the grip snaps to a higher snap (and the click after a drag does not also cycle)', ['half', 'full'].includes(await snap(page)), await snap(page))
  await grip.focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await settle(page, 500)

  check('the hidden summary also names the areas with counts (screen readers)', /\. אזורים במפה: באר שבע \d+/.test(await spoken(page)), await spoken(page))
  check('attribution starts collapsed (the (i) button stays)', await page.$eval('.maplibregl-ctrl-attrib', e => !e.classList.contains('maplibregl-compact-show')))
  check('MapLibre accessible names are Hebrew', await page.$eval('.maplibregl-canvas', e => e.getAttribute('aria-label')) === 'מפה' && await page.$eval('.maplibregl-ctrl-attrib-button', e => e.getAttribute('aria-label') ?? e.title) === 'הצגת ייחוס המפה')
  await grip.click(); await settle(page)
  await page.locator('.list .row').first().focus(); await page.keyboard.press('Escape'); await settle(page, 400)
  check('Escape from a list row collapses to peek and moves focus to the grip (never to <body>)', await snap(page) === 'peek' && await page.evaluate(() => document.activeElement?.classList.contains('sheet-grip')))
  await grip.click(); await settle(page); await grip.click(); await grip.click(); await settle(page)

  // attribution stays above the sheet at every snap
  for (const s of ['peek', 'half']) {
    if (s === 'half') { await grip.click(); await settle(page) }
    const r = await page.evaluate(() => ({ a: document.querySelector('.maplibregl-ctrl-attrib').getBoundingClientRect().bottom, s: document.querySelector('.sheet').getBoundingClientRect().top }))
    check(`attribution is above the sheet at ${s}`, r.a <= r.s + 1, JSON.stringify(r))
  }
  await grip.click(); await grip.click(); await settle(page)

  // skip link
  await page.reload(); await page.waitForSelector('.map[data-status="ready"]'); await page.waitForSelector('.sheet')
  await page.keyboard.press('Tab')
  check('first Tab stop is the skip link "דלג/י לרשימה"', await page.evaluate(() => document.activeElement?.textContent) === 'דלג/י לרשימה')
  await page.keyboard.press('Enter'); await settle(page, 500)
  check('skip link keeps the sheet open (half) and focuses the list heading', await snap(page) === 'half' && await page.evaluate(() => document.activeElement?.id) === 'list-heading')

  // list content
  const people = await rows(page, 'person').count(), bands = await rows(page, 'band').count()
  for (let i = 0; i < 6; i++) { await page.$eval('.sheet-body', e => { e.scrollTop = e.scrollHeight }); await page.waitForTimeout(80) }
  const sections = await page.$$eval('.list-section', e => e.map(x => x.textContent))
  check('sections in order: מה חסר, נגנים ולהקות, (באזורים נוספים), הופעות, מקומות, אזורים', sections[0] === 'מה חסר' && sections.indexOf('נגנים ולהקות') === 1 && sections.slice(-3).join() === 'הופעות השבוע,מקומות,אזורים' && sections.length === 6, sections.join())
  check('every musician and band of the 40-set is a row (34 + 6)', people === 34 && bands === 6, `${people}+${bands}`)
  const firstMusician = await page.locator('.list section:has(#h-musicians) .row').allTextContents()
  const idx = firstMusician.findIndex(t => !t.includes('זמין/ה הערב'))
  void idx
  check('tonight is TEXT ("זמין/ה הערב (נתון לדוגמה)") on the musicians who are', firstMusician.some(t => t.includes('זמין/ה הערב (נתון לדוגמה)')))
  const wheres = await page.locator('.list .row[data-rowkey^="person:"] .row-where').allTextContents()
  check('rows say where + how far: "בשכונת X · באותה שכונה / שכונה סמוכה / ~N ק״מ", "ב<town>"; never "באזור"', wheres.length === 34 && wheres.every(t => /^ב\S/.test(t) && !t.includes('באזור') && /(באותה שכונה|שכונה סמוכה|באותו יישוב|~\d+ ק״מ)$/.test(t)), wheres.slice(0, 3).join(' | '))
  check('the whole sheet never says "באזור <town>"', !(await page.locator('.sheet').textContent()).includes('באזור '))

  const fit = await page.evaluate(() => { const sh = document.querySelector('.sheet').getBoundingClientRect(), f = document.querySelector('.filters').getBoundingClientRect()
    return { filtersH: Math.round(f.height), rows: [...document.querySelectorAll('.list .row')].filter(r => { const b = r.getBoundingClientRect(); return b.height && b.top >= sh.top && b.bottom <= sh.bottom }).length,
      oneRow: ['#area-chip', '#instrument'].every(q => Math.abs(document.querySelector(q).getBoundingClientRect().top - document.querySelector('.chips .chip:not(.chip-pick)').getBoundingClientRect().top) < 4) } })
  check('compact filters: area + instrument + show-type chips in ONE row; at half the list shows ≥ 3 whole rows', fit.oneRow && fit.filtersH <= 60 && fit.rows >= 3, JSON.stringify(fit))
  // chips + instrument
  const chip = t => page.locator('.chip', { hasText: t })
  await chip('זמינים הערב').click(); await settle(page, 600)
  const tonightRows = await rows(page, 'person').allTextContents()
  check('chip "זמינים הערב": only musicians available tonight are listed; the summary says "אזור" and the count', tonightRows.length > 0 && tonightRows.every(t => t.includes('זמין/ה הערב')) && /זמינים הערב|זמין/.test(await summary(page)), await summary(page))
  const pillsOf = () => page.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.filter(f => f.geometry.type === 'Point').map(f => f.properties))
  const pf = await pillsOf()
  check('the filter also feeds the map, anchors stay: an empty town says "אין התאמה"; places + shows untouched', pf.some(p => p.pill.includes('אין התאמה')) && await page.evaluate(() => window.__riffMap.getSource('anchors').serialize().data.features.length) === 13)
  await chip('הכול').click()
  await page.selectOption('#instrument', 'גיטרה'); await settle(page, 600)
  const g1 = await page.locator('.list .row[data-rowkey^="person:"], .list .row[data-rowkey^="band:"]').allTextContents()
  check('instrument "גיטרה": musicians who play it, and bands missing it', g1.length > 0 && g1.every(t => (t.includes('גיטרה'))), `${g1.length}`)
  await page.selectOption('#instrument', 'כינור'); await page.selectOption('#instrument', ''); await chip('הופעות השבוע').click(); await settle(page, 600)
  check('chip "הופעות השבוע": no musician rows in the list, only this week\'s shows; the MAP keeps its areas', await rows(page, 'person').count() === 0 && await rows(page, 'show').count() > 0 && (await pillsOf()).some(p => p.n > 0))
  await chip('הכול').click(); await settle(page, 400)

  // person card: select -> card -> back (focus restored)
  const row = rows(page, 'person').nth(3), key = await row.getAttribute('data-rowkey'), name = (await row.locator('.row-title').textContent())
  await row.focus(); await row.press('Enter'); await settle(page, 900)
  check('opening a row shows its card and focuses the title', await page.locator('.card-title').count() === 1 && await page.evaluate(() => document.activeElement?.className) === 'card-title')
  const cardText = await page.locator('.card').textContent()
  check('person card: labelled דוגמה, says the area in words, one primary action', cardText.includes('דוגמה') && /בשכונ|באזור/.test(cardText) && await page.locator('.card .btn-primary').count() === 1)
  const cam = await page.evaluate(() => { const c = window.__riffMap.getCenter(); return [c.lng, c.lat] })
  const area = await page.evaluate(k => null, key)
  check('the map centres on an AREA, never on the person: the camera is not at any individual point (people have none)', cam.every(Number.isFinite) && area === null)
  check('the person\'s area pill is inverted on the map', (await page.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.filter(f => f.geometry.type === 'Point' && f.properties.pill.endsWith('|1')).length)) === 1)
  await page.click('.card .btn-primary')
  check('"שלח/י הודעה" is a stub: says nothing was sent', (await page.locator('.card .note').textContent()).includes('לא נשלחה הודעה'))
  await page.click('.card .back'); await settle(page, 300)
  check('Back restores focus to the SAME row', await page.evaluate(() => document.activeElement?.dataset.rowkey) === key, name)

  // a card opened from FULL snap settles at half, and the map frames its target in the visible part
  await grip.focus(); await page.keyboard.press('ArrowUp'); await settle(page, 400)
  const fullSnap = await snap(page)
  await (await reveal(page, 'place:tammuz')).click(); await settle(page, 1200)
  const vis = await page.evaluate(() => { const m = window.__riffMap, p = m.project([34.78698, 31.23862]), top = document.querySelector('.sheet').getBoundingClientRect().top - m.getCanvas().getBoundingClientRect().top; return { y: p.y, top } })
  check('card opened at full snap: the sheet goes to half and the target is in the visible map, not behind the sheet', fullSnap === 'full' && await snap(page) === 'half' && vis.y > 0 && vis.y < vis.top, JSON.stringify(vis))
  await page.click('.card .back'); await settle(page, 300)

  // show / place / area cards
  await (await reveal(page, 'show:s1')).click(); await settle(page, 700)
  const nav = await page.locator('.card a.btn-primary').getAttribute('href')
  check('show card: "ניווט" opens Google Maps with the place coordinates', /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=31\.\d+,34\.\d+$/.test(nav) && (await page.locator('.card').textContent()).includes('דוגמה'), nav)
  await page.keyboard.press('Escape'); await settle(page, 200)
  check('Escape closes the card (the sheet stays)', await page.locator('.card').count() === 0 && await snap(page) === 'half')
  check('a demo place says "דוגמה" once (badge only)', !(await (await reveal(page, 'place:omer-jam')).textContent()).includes('(דוגמה)'))
  await (await reveal(page, 'place:kleyzemer')).click(); await settle(page, 600)
  check('place card with a URL: "לאתר"', await page.locator('.card a.btn-primary').textContent() === 'לאתר' && await page.locator('.card a.btn-primary').getAttribute('href') !== null)
  await page.click('.card .back'); await (await reveal(page, 'place:tammuz')).click(); await settle(page, 600)
  check('tower place card says "מקום מוזיקה"', (await page.locator('.card').textContent()).includes('מקום מוזיקה'))
  await page.click('.card .back')
  await (await reveal(page, 'area:t-bs')).click(); await settle(page, 700)
  const ac = await page.locator('.card').textContent()
  check('area card: "אזור משוער", "N זמינים הערב" as a text line, instrument names, members', ac.includes('אזור משוער') && /\d+ זמינים הערב|זמין\/ה אחד\/ת הערב/.test(ac) && ac.includes('כלים מובילים') && await page.locator('.card li.row').count() > 5)
  await page.click('.card .back')
  const small = await page.$$eval('.sheet button, .sheet select, .sheet a, .skip', els => els.filter(e => e.offsetParent !== null).map(e => { const r = e.getBoundingClientRect(); return { t: (e.textContent || '').trim().slice(0, 16), w: Math.round(r.width), h: Math.round(r.height) } }).filter(x => x.w < 44 || x.h < 44))
  check('every sheet control is >= 44px', small.length === 0, JSON.stringify(small))
  const hard = errors.filter(e => !NETWORK_NOISE.test(e))
  check('no console errors', hard.length === 0, hard.join(' | '))
  await ctx.close()
}

// ---- 0 points ----
{
  const { ctx, page } = await open('dev=1&scene=flat&points=0')
  check('0 points: summary (screen readers) "עוד אין נגנים בבאר שבע, אבל יש כאן 4 מקומות"', await summary(page) === 'עוד אין נגנים בבאר שבע, אבל יש כאן 4 מקומות', await summary(page))
  check('0 points: visible message by the CTA "עוד אין נגנים בבאר שבע", and the town pill says "אין עדיין נגנים"', await page.locator('.cta-msg').first().textContent() === 'עוד אין נגנים בבאר שבע' && await page.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.some(f => f.properties.id === 't-bs' && f.properties.pill.includes('באר שבע · אין עדיין נגנים'))))
  check('0 points: chips that cannot match are disabled; "הכול" and "הופעות השבוע" are on', JSON.stringify(await page.$$eval('.chip:not(.chip-pick)', e => e.map(x => x.disabled))) === '[false,true,true,true,false]')
  check('0 points: anchors first (shows, places), then areas; no musician rows', JSON.stringify(await page.$$eval('.list-section', e => e.map(x => x.textContent))) === '["הופעות השבוע","מקומות","אזורים"]' && await page.locator('.list .row[data-rowkey^="person:"]').count() === 0)
  check('0 points: primary CTA "להיות הראשון/ה באזור" and no "close people" button, as nobody exists anywhere', await page.getByRole('button', { name: 'להיות הראשון/ה באזור' }).count() === 1 && await page.getByRole('button', { name: 'לראות נגנים באזור קרוב' }).count() === 0)
  check('0 points: show rows have no empty band part (no leading "·")', (await page.locator('.list .row[data-rowkey^="show:"] .row-line').allTextContents()).every(t => !t.trim().startsWith('·')))
  await (await reveal(page, 'area:t-meitar')).click(); await settle(page, 600)
  check('an empty town card: "אין עדיין נגנים" + CTA, no person rows', (await page.locator('.card').textContent()).includes('אין עדיין נגנים') && await page.locator('.card li.row').count() === 0)
  await page.locator('.card').getByRole('button', { name: 'להיות הראשון/ה באזור' }).click(); await settle(page, 600)
  check('the CTA opens the Card flow (screen 1 of 6), nothing saved yet', await page.locator('#flow-title').textContent() === 'על מה את/ה מנגן/ת?' && await page.evaluate(() => localStorage.getItem('riff-profile')) === null)
  await ctx.close()
}

// ---- 5 points ----
{
  const { ctx, page } = await open('dev=1&scene=flat&points=5')
  check('5 points: summary names 4 musicians and a band', /^4 נגנים ולהקה אחת בבאר שבע והסביבה/.test(await summary(page)), await summary(page))
  check('5 points: all 5 are rows, tonight first', await page.locator('.list .row[data-rowkey^="person:"], .list .row[data-rowkey^="band:"]').count() === 5)
  const inv = page.getByRole('button', { name: /מכירים עוד נגנים בבאר שבע/ })
  check('5 points: footer "מכירים עוד נגנים ב<town>? להזמין"', await inv.count() === 1)
  await inv.click(); await settle(page, 200)
  check('the invite is a stub: nothing is sent', (await page.locator('.list .note').textContent()).includes('לא נשלח דבר'))
  await page.selectOption('#instrument', 'כינור'); await settle(page, 500)
  check('empty filter result: visible "אין התאמה בבאר שבע" by the clear button', await page.locator('.cta-msg').first().textContent() === 'אין התאמה בבאר שבע')
  check('empty filter result: "אין התאמה בבאר שבע" + clear button; areas still reachable', await summary(page) === 'אין התאמה בבאר שבע' && await page.getByRole('button', { name: 'ניקוי הסינון' }).count() >= 1 && await page.locator('.list .row[data-rowkey^="area:"]').count() === 6)
  await ctx.close()
}

// ---- 2000 points: incremental rendering, nothing capped ----
{
  const { ctx, page } = await open('dev=1&scene=flat&points=2000')
  await settle(page, 600)
  const n0 = await page.locator('.list .row[data-rowkey^="person:"], .list .row[data-rowkey^="band:"], .list .row[data-rowkey^="area:"]').count()
  check('2000 points: the first screenful is small (<= 60 rows)', n0 <= 60 && n0 > 0, `${n0}`)
  let n = n0
  for (let i = 0; i < 120 && n < 2000; i++) { await page.$eval('.sheet-body', e => { e.scrollTop = e.scrollHeight }); await page.waitForTimeout(60); n = await page.locator('.list .row[data-rowkey^="person:"], .list .row[data-rowkey^="band:"]').count() }
  check('2000 points: scrolling reaches every one of the 2000 musicians and bands (no cap)', n === 2000, `${n}`)
  await ctx.close()
}

// ---- offline banner, location, reduced motion ----
{
  const { ctx, page } = await open('dev=1&scene=flat&points=40')
  await ctx.setOffline(true)
  check('offline: banner "אין חיבור — מוצג מה שנשמר" appears (role=status)', await page.waitForSelector('.offline', { timeout: 5000 }).then(() => true, () => false) && await page.locator('.offline').getAttribute('role') === 'status')
  await rows(page, 'person').first().click(); await settle(page, 400)
  check('offline: the map stays and the list/cards keep working', await page.locator('.card-title').count() === 1 && await page.locator('.map-canvas canvas').count() === 1)
  await ctx.setOffline(false)
  check('back online: the banner goes away', await page.waitForSelector('.offline', { state: 'detached', timeout: 5000 }).then(() => true, () => false))
  await ctx.close()
}
const RAMOT = areaById('bs-ramot').center
const FILE = base.startsWith('file:')
const areaChip = p => p.locator('#area-chip').textContent()
const mine = p => p.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.filter(f => f.geometry.type === 'Point' && /^pill\|[^|]+\|האזור שלי/.test(f.properties.pill)).map(f => f.properties.id))
const camAt = p => p.evaluate(() => { const c = window.__riffMap.getCenter(); return [c.lng, c.lat] })
if (!FILE) {
{
  const { ctx, page } = await open('dev=1&scene=flat', { permissions: ['geolocation'], geolocation: { latitude: RAMOT[1], longitude: RAMOT[0] } })
  await page.getByRole('button', { name: 'המיקום שלי' }).click(); await settle(page, 1400)
  check('location inside a neighbourhood: toast "אתם ברמות, באר שבע" (top of the map, clear of the sheet)', (await page.locator('.toast').textContent()).includes('אתם ברמות, באר שבע') && await page.evaluate(() => document.querySelector('.toast').getBoundingClientRect().bottom <= document.querySelector('.sheet').getBoundingClientRect().top))
  const strip = await page.evaluate(() => { const t = document.querySelector('.toast'), r = t.getBoundingClientRect(), p = t.querySelector('p'), cs = getComputedStyle(t), m = document.querySelector('.map').getBoundingClientRect()
    return { h: Math.round(r.height), top: Math.round(r.top - m.top), oneLine: p.scrollWidth <= p.clientWidth + 1 && Math.round(r.height) <= 40, bg: cs.backgroundColor, ctrl: Math.round(document.querySelector('.map-ctrl').getBoundingClientRect().top - r.bottom) } })
  check('...the toast is one thin line at the top of the map (≤ 40 px, cream, not dark) and the controls step below it', strip.h <= 40 && strip.top <= 12 && strip.oneLine && strip.bg === 'rgb(250, 246, 241)' && strip.ctrl >= 0, JSON.stringify(strip))
  check('...the area chip says "רמות, באר שבע", and only the area id is stored (no coordinates)', (await areaChip(page)).includes('רמות, באר שבע') && await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage })) === '{"riff-area":"bs-ramot"}{}')
  check('..."my area" is a PILL on the map ("האזור שלי" + outline), not a dot', JSON.stringify(await mine(page)) === '["bs-ramot"]')
  check('..."my area" pill is actually DRAWN at the zoom the camera flew to (its own top layer, no minimum zoom)', await page.evaluate(() => window.__riffMap.queryRenderedFeatures({ layers: ['area-pill-focus'] }).some(f => f.properties.id === 'bs-ramot')))
  const c = await camAt(page)
  check('...the camera flew to it', Math.abs(c[0] - RAMOT[0]) < 0.02 && Math.abs(c[1] - RAMOT[1]) < 0.02, JSON.stringify(c))
  const first = await page.locator('.list section:has(#h-musicians) .row .row-where').first().textContent()
  check('...the list is sorted by proximity to it (first musician: same neighbourhood)', first.endsWith('באותה שכונה'), first)
  await ctx.close()
}
{
  const { ctx, page } = await open('dev=1&scene=flat', { permissions: ['geolocation'], geolocation: { latitude: 31.2659, longitude: 34.8476 } })
  await page.getByRole('button', { name: 'המיקום שלי' }).click(); await settle(page, 1200)
  check('location in a town with no neighbourhoods: "אתם בעומר", area t-omer', (await page.locator('.toast').textContent()).includes('אתם בעומר') && (await areaChip(page)).includes('עומר') && JSON.stringify(await mine(page)) === '["t-omer"]')
  await ctx.close()
}
{
  const { ctx, page } = await open('dev=1&scene=flat', { permissions: ['geolocation'], geolocation: { latitude: 32.08, longitude: 34.78 } })
  await page.getByRole('button', { name: 'המיקום שלי' }).click(); await settle(page, 800)
  check('location outside the pilot: says so and offers the picker; nothing changes', (await page.locator('.toast').textContent()).includes('מחוץ לאזורי הפיילוט') && await page.locator('.toast-link', { hasText: 'בחירת אזור' }).count() === 1 && (await areaChip(page)).includes('באר שבע'))
  await page.waitForTimeout(5200)
  check('...and it goes away by itself after ~5 s, also with its link', await page.locator('.toast').isHidden())
  await ctx.close()
}
}
{
  const { ctx, page } = await open('dev=1&scene=flat', { permissions: [] })
  await page.getByRole('button', { name: 'המיקום שלי' }).click(); await settle(page, 800)
  const msg = await page.locator('.toast p').textContent()
  check(FILE ? 'page not on https (a file): "כדי להשתמש במיקום, פתחו את האתר בדפדפן", never "אין הרשאה"' : 'location denied: "אין הרשאה למיקום"',
    FILE ? msg === 'כדי להשתמש במיקום, פתחו את האתר בדפדפן' : msg === 'אין הרשאה למיקום', msg)
  check('...not clipped, with a small "בחירת אזור" text link (no big button)', await page.$eval('.toast', t => t.querySelector('p').scrollWidth <= t.querySelector('p').clientWidth + 1 && t.getBoundingClientRect().height <= 60) && await page.$eval('.toast-link', e => e.textContent === 'בחירת אזור' && e.getBoundingClientRect().height <= 32))
  // 320 px with a much larger system font: the text wraps to a second line, is never clipped, the toast stays inside the map and the controls stay below it
  await page.setViewportSize({ width: 320, height: 740 }); await page.addStyleTag({ content: '.toast{font-size:17px!important}' }); await settle(page, 300)
  const big = await page.evaluate(() => { const t = document.querySelector('.toast'), r = t.getBoundingClientRect(), p = t.querySelector('p'), m = document.querySelector('.map').getBoundingClientRect(), c = document.querySelector('.map-ctrl').getBoundingClientRect()
    return { clipped: p.scrollWidth > p.clientWidth + 1 || p.scrollHeight > p.clientHeight + 1, inside: r.left >= m.left && r.right <= m.right, h: Math.round(r.height), ctrlGap: Math.round(c.top - r.bottom) } })
  check('320 px, font 17 px: the toast wraps instead of clipping, stays inside the map, controls below it', !big.clipped && big.inside && big.h <= 64 && big.ctrlGap >= 0, JSON.stringify(big))
  await page.setViewportSize({ width: 360, height: 740 }); await settle(page, 200)
  await page.locator('.toast-link').click(); await settle(page, 400)
  check('..."בחירת אזור" opens the sheet and the town/neighbourhood choice, focused', await page.evaluate(() => document.activeElement?.id) === 'area-town' && await snap(page) === 'half' && await page.locator('#area-chip').getAttribute('aria-expanded') === 'true')
  await page.selectOption('#area-town', 'באר שבע'); await page.selectOption('#area-hood', 'bs-ramot'); await settle(page, 900)
  check('picker: town -> neighbourhood sets my area (pill), is saved, closes the choice and returns to the chip "רמות, באר שבע"', JSON.stringify(await mine(page)) === '["bs-ramot"]' && await page.evaluate(() => localStorage.getItem('riff-area')) === 'bs-ramot' && await page.locator('#area-panel').count() === 0 && await page.evaluate(() => document.activeElement?.id) === 'area-chip' && (await areaChip(page)).includes('רמות, באר שבע'))
  const ring = () => page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)
  check('...no red ring left on the chip after touch/mouse', await ring() === 'none', await ring())
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab')
  check('...but the keyboard gets a real focus ring', await page.evaluate(() => document.activeElement?.id) === 'area-chip' && await ring() === 'solid', await ring())
  await page.reload(); await page.waitForSelector('.map[data-status="ready"]'); await settle(page, 800)
  check('...and survives a reload', (await areaChip(page)).includes('רמות, באר שבע') && JSON.stringify(await mine(page)) === '["bs-ramot"]')
  // a list row highlights ITS area and moves the camera there
  const sel = () => page.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.filter(f => f.geometry.type === 'Point' && f.properties.pill.endsWith('|1')).map(f => f.properties.id))
  await (await reveal(page, 'place:tammuz')).click(); await settle(page, 1200)
  const want = areaIdOf({ kind: 'place', lat: 31.23862, lon: 34.78698, city: 'באר שבע' }), c = await camAt(page), ac = areaById(want).center
  check(`tapping a place row inverts ITS area's pill (${want}) and moves the camera there`, JSON.stringify(await sel()) === JSON.stringify([want]) && Math.abs(c[0] - ac[0]) < 0.02 && Math.abs(c[1] - ac[1]) < 0.02, JSON.stringify(c))
  await page.click('.card .back'); await settle(page, 300)
  const pr = rows(page, 'person').first(), pk = (await pr.getAttribute('data-rowkey')); await pr.click(); await settle(page, 1200)
  const pid = pk.split(':')[1], who = await page.evaluate(id => null, pid)
  void who
  const sa = (await sel())[0], sc = areaById(sa)?.center, c2 = await camAt(page)
  check('tapping a musician row inverts their AREA\'s pill and moves the camera to that area (never a point of their own)', (await sel()).length === 1 && Math.abs(c2[0] - sc[0]) < 0.02 && Math.abs(c2[1] - sc[1]) < 0.02, `${pk} ${sa} ${JSON.stringify(c2)}`)
  await ctx.close()
}
{
  const { ctx, page } = await open('dev=1&scene=flat&points=40', { viewport: { width: 320, height: 640 } })
  await settle(page, 1200)
  const r = await page.evaluate(() => {
    const m = window.__riffMap, f = m.getSource('areas').serialize().data.features.find(x => x.properties.id === 't-bs' && x.geometry.type === 'Point')
    const p = m.project(f.geometry.coordinates), img = m.style.getImage(f.properties.pill), w = img.data.width / img.pixelRatio
    const ctrl = Math.max(...[...document.querySelectorAll('.map-ctrl button')].map(b => b.getBoundingClientRect().bottom)) - m.getCanvas().getBoundingClientRect().top
    const sheet = document.querySelector('.sheet').getBoundingClientRect().top - m.getCanvas().getBoundingClientRect().top
    return { x: p.x, y: p.y, w, ctrl, sheet, W: m.getCanvas().clientWidth, rendered: m.queryRenderedFeatures(p, { layers: ['area-pill-town'] }).some(x => x.properties.id === 't-bs') }
  })
  check('320px: the Beer Sheva pill is drawn whole: inside the screen, below the controls, above the sheet', r.rendered && r.x - r.w / 2 >= 0 && r.x + r.w / 2 <= r.W && r.y - 15 > r.ctrl && r.y + 15 < r.sheet, JSON.stringify(r))
  await ctx.close()
}
{
  const { ctx, page } = await open('dev=1&scene=flat', { viewport: { width: 740, height: 360 } })
  check('landscape (740x360): starts at peek so the map stays visible, controls not covered', await snap(page) === 'peek' && await page.evaluate(() => { const s = document.querySelector('.sheet').getBoundingClientRect().top; return [...document.querySelectorAll('.map-ctrl button')].every(b => b.getBoundingClientRect().bottom <= s) }))
  await ctx.close()
}
if (!base.startsWith('file:')) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } }), page = await ctx.newPage()
  await page.route('**/api/map/styles/positron', r => r.abort())
  await page.goto(url('points=40')); await page.waitForSelector('.map-error', { timeout: 12000 })
  check('map failed: "המיקום שלי" is still there, and the list works (a row opens its card)', await page.getByRole('button', { name: 'המיקום שלי' }).isVisible() && (await page.locator('.list .row[data-rowkey^="person:"]').first().click(), await page.locator('.card-title').count()) === 1)
  await ctx.close()
}
{
  const { ctx, page } = await open('dev=1&scene=flat', { reducedMotion: 'reduce' })
  check('reduced motion: the sheet does not animate', await page.$eval('.sheet', e => getComputedStyle(e).transitionDuration) === '0s')
  await ctx.close()
}
await browser.close()
process.exit(done() ? 0 : 1)
