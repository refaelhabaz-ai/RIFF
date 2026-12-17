// Profile e2e: the Card flow and its payoff (PROFILE-SPEC §1, §5, §7, §8). Usage: node tests/profile.e2e.mjs [baseUrl]  (served build, or a file:// standalone page)
import { chromium, ARGS, reporter, collectErrors, NETWORK_NOISE } from './lib.mjs'

const base = process.argv[2] || 'http://127.0.0.1:8787/'
const FILE = base.startsWith('file:'), sep = FILE ? '#' : '?'
const { check, done } = reporter()
const browser = await chromium.launch({ args: ARGS })
const settle = (p, ms = 350) => p.waitForTimeout(ms)
const ALLOWED_KEYS = ['riff-area', 'riff-profile', 'riff-profile-draft', 'riff-scene', 'riff-sound']
const open = async (opts = {}, q = 'dev=1&scene=flat') => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, ...opts }), page = await ctx.newPage(), errors = collectErrors(page)
  await page.goto(base + sep + q); await page.waitForSelector('.map[data-status="ready"]', { timeout: 25000 })
  return { ctx, page, errors }
}
const title = p => p.locator('#flow-title').textContent()
const progress = p => p.getByTestId('progress').textContent()
const mine = p => p.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.filter(f => f.geometry.type === 'Point' && /^pill\|[^|]+\|האזור שלי/.test(f.properties.pill)).map(f => f.properties.id))
const startFromMe = async p => { await p.getByRole('button', { name: 'אני' }).click(); await p.getByRole('button', { name: /ליצור כרטיס/ }).click(); await p.waitForSelector('#flow-title') }
/** Screens 1-5 with taps; stops before "tonight". */
const toTonight = async p => {
  await p.getByRole('button', { name: 'תופים', exact: true }).click(); await p.getByRole('button', { name: 'המשך' }).click()
  await p.getByRole('button', { name: /שירים שלמים/ }).click()
  await p.getByRole('button', { name: 'ג׳אם' }).click()
  await p.selectOption('#flow-area-hood', 'bs-ramot')
  await p.getByRole('button', { name: 'המתופף/ת' }).click(); await p.getByRole('button', { name: 'המשך' }).click()
}

// ---- the whole Card, then the payoff ----
{
  const { ctx, page, errors } = await open()
  await page.evaluate(() => { window.__audio = 0; const A = window.AudioContext; window.AudioContext = function (...a) { window.__audio++; return new A(...a) } })
  const ramot0 = await page.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.find(f => f.properties.id === 'bs-ramot' && f.geometry.type === 'Point')?.properties.n ?? 0)
  await page.getByRole('button', { name: 'אני' }).click()
  check('"אני" without a Card: "עוד אין לך כרטיס" + "ליצור כרטיס · חצי דקה" + "בלי סיסמה, בלי מייל"', (await page.locator('.me').textContent()).includes('עוד אין לך כרטיס') && await page.getByRole('button', { name: 'ליצור כרטיס · חצי דקה' }).count() === 1 && (await page.locator('.me').textContent()).includes('בלי סיסמה, בלי מייל'))
  const t0 = Date.now()
  await page.getByRole('button', { name: /ליצור כרטיס/ }).click(); await page.waitForSelector('#flow-title')
  check('screen 1: "על מה את/ה מנגן/ת?", "שלב 1 מתוך 6", focus on the heading, sound off by default', await title(page) === 'על מה את/ה מנגן/ת?' && await progress(page) === 'שלב 1 מתוך 6' && await page.evaluate(() => document.activeElement.id) === 'flow-title' && await page.locator('.flow-sound').getAttribute('aria-pressed') === 'false')
  await page.getByRole('button', { name: 'המשך' }).click()
  check('...continue with no instrument: "בחר/י כלי אחד לפחות", still screen 1', (await page.getByRole('alert').textContent()) === 'בחר/י כלי אחד לפחות' && await progress(page) === 'שלב 1 מתוך 6')
  await page.getByRole('button', { name: 'תופים', exact: true }).click()
  check('...one instrument: it is pressed, lands in the live card, and "ועוד כלי? (לא חובה)" appears', await page.getByRole('button', { name: 'תופים', exact: true }).getAttribute('aria-pressed') === 'true' && (await page.locator('.live').textContent()).includes('תופים') && await page.getByText('ועוד כלי? (לא חובה)').count() === 1)
  await page.getByRole('button', { name: 'שירה', exact: true }).click(); await page.getByRole('button', { name: 'בס', exact: true }).click()
  check('...a third instrument is refused and said so', await page.getByRole('button', { name: 'בס', exact: true }).getAttribute('aria-pressed') === 'false' && (await page.locator('.flow > [role=status]').textContent()) === 'אפשר לבחור עד 2 כלים')
  await page.getByRole('button', { name: 'שירה', exact: true }).click() // back to one instrument
  await page.getByRole('button', { name: 'המשך' }).click()
  check('screen 2: "באיזו רמה?", "שלב 2 מתוך 6", focus on the heading', await title(page) === 'באיזו רמה?' && await progress(page) === 'שלב 2 מתוך 6' && await page.evaluate(() => document.activeElement.id) === 'flow-title')
  await page.getByRole('button', { name: /שירים שלמים/ }).click()
  check('...one tap answers and moves on: screen 3 "מה את/ה מחפש/ת?"', await title(page) === 'מה את/ה מחפש/ת?' && await progress(page) === 'שלב 3 מתוך 6')
  await page.keyboard.press('Escape')
  check('Escape goes back one screen, with the answer kept (pressed)', await title(page) === 'באיזו רמה?' && await page.getByRole('button', { name: /שירים שלמים/ }).getAttribute('aria-pressed') === 'true')
  await page.getByRole('button', { name: /שירים שלמים/ }).focus(); await page.keyboard.press('Enter')
  check('...the keyboard answers too (Enter on an option)', await title(page) === 'מה את/ה מחפש/ת?')
  await page.getByRole('button', { name: 'ג׳אם' }).click()
  check('screen 4: "איפה מנגנים?", "שלב 4 מתוך 6", with "המיקום שלי" and the town/neighbourhood choice', await title(page) === 'איפה מנגנים?' && await progress(page) === 'שלב 4 מתוך 6' && await page.getByRole('button', { name: 'המיקום שלי' }).count() === 1 && await page.locator('#flow-area-town').count() === 1)
  await page.selectOption('#flow-area-hood', 'bs-ramot')
  check('...choosing a neighbourhood moves on: screen 5 "איך לקרוא לך?", the live card says "רמות, באר שבע"', await title(page) === 'איך לקרוא לך?' && await progress(page) === 'שלב 5 מתוך 6' && (await page.locator('.live').textContent()).includes('רמות, באר שבע'))
  await page.fill('#nickname', '054-1234567'); await page.getByRole('button', { name: 'המשך' }).click()
  check('...a phone number is refused: "בלי טלפון, מייל או קישור"', (await page.getByRole('alert').textContent()) === 'בלי טלפון, מייל או קישור' && await progress(page) === 'שלב 5 מתוך 6')
  check('...3 example chips, the same for the same answers', JSON.stringify(await page.locator('.chips-ex .chip').allTextContents()) === '["תופים מרמות","המתופף/ת","ריף רמות"]')
  await page.getByRole('button', { name: 'המתופף/ת' }).click()
  check('...a chip fills the field and the live card', await page.inputValue('#nickname') === 'המתופף/ת' && (await page.locator('.live-name').textContent()).includes('המתופף/ת'))
  await page.getByRole('button', { name: 'המשך' }).click()
  check('screen 6: "פנוי/ה לנגן הערב?", "שלב 6 מתוך 6"', await title(page) === 'פנוי/ה לנגן הערב?' && await progress(page) === 'שלב 6 מתוך 6')
  await page.getByRole('button', { name: 'כן, הערב' }).click()
  await page.waitForSelector('.map[data-status="ready"]', { timeout: 25000 }); await settle(page, 1800)
  const secs = (Date.now() - t0) / 1000
  check(`the scripted Card takes under 45 s (${secs.toFixed(1)} s, incl. the map loading again)`, secs < 45)
  check('PAYOFF: back on גילוי, the toast "כך תופיעו במפה: נגן/ית תופים בשכונת רמות", focus on its "לכרטיס שלי" link',
    await page.locator('.nav-tab[aria-current=page]').textContent() === 'גילוי' && (await page.locator('.toast p').textContent()) === 'כך תופיעו במפה: נגן/ית תופים בשכונת רמות' && await page.evaluate(() => document.activeElement.textContent) === 'לכרטיס שלי')
  const ramot = await page.evaluate(() => window.__riffMap.getSource('areas').serialize().data.features.find(f => f.properties.id === 'bs-ramot' && f.geometry.type === 'Point').properties)
  check('...my area\'s pill says "האזור שלי", has the tonight dot and counts me (+1)', JSON.stringify(await mine(page)) === '["bs-ramot"]' && ramot.n === ramot0 + 1 && ramot.tonight === 1, JSON.stringify({ n: ramot.n, was: ramot0 }))
  check('...the sheet dropped to peek and the camera is on Ramot', await page.$eval('.sheet', e => e.dataset.snap) === 'peek' && await page.evaluate(() => { const c = window.__riffMap.getCenter(); return c.lng > 34.75 && c.lng < 34.85 && c.lat > 31.25 && c.lat < 31.3 }))
  check('sound stayed off: no AudioContext was ever made', await page.evaluate(() => window.__audio) === 0)
  await page.locator('.sheet-grip').click(); await settle(page, 400)
  const first = page.locator('.list .row[data-rowkey^="person:"]').first()
  const firstText = await first.textContent()
  check('the list: I am the first musician, "המתופף/ת (את/ה)", no "דוגמה", "זמין/ה הערב" without "(נתון לדוגמה)"', await first.getAttribute('data-rowkey') === 'person:me' && firstText.includes('המתופף/ת (את/ה)') && !firstText.includes('דוגמה') && firstText.includes('זמין/ה הערב'), firstText)
  await first.click(); await settle(page, 600)
  check('my card: no message button, says it is on this device only, offers "לכרטיס שלי"', await page.locator('.card').getByRole('button', { name: /שלח\/י הודעה/ }).count() === 0 && (await page.locator('.card').textContent()).includes('נשמר רק במכשיר הזה') && await page.locator('.card').getByRole('button', { name: 'לכרטיס שלי' }).count() === 1)
  const store = await page.evaluate(() => ({ ...localStorage }))
  const text = JSON.stringify(store)
  check('storage: only allowed keys; no coordinates, age, school or address anywhere; the draft is gone', Object.keys(store).every(k => ALLOWED_KEYS.includes(k)) && !/"(lat|lon|lng|age|school|address)"/.test(text) && !('riff-profile-draft' in store) && store['riff-area'] === 'bs-ramot', Object.keys(store).join(','))
  await page.locator('.card').getByRole('button', { name: 'לכרטיס שלי' }).click(); await settle(page, 400)
  const me = await page.locator('.me').textContent()
  check('"אני" with a Card: nickname, the answers, tonight, and "הכרטיס שמור רק במכשיר הזה"', me.includes('המתופף/ת') && me.includes('תופים') && me.includes('ממשיך/ה') && me.includes('רמות, באר שבע') && me.includes('זמין/ה הערב · עד הלילה') && me.includes('הכרטיס שמור רק במכשיר הזה'))
  check('no errors', !errors.filter(e => !NETWORK_NOISE.test(e)).length, errors.join(' | '))
  await ctx.close()
}

// ---- a draft resumes where it stopped ----
{
  const { ctx, page } = await open()
  await startFromMe(page)
  await page.getByRole('button', { name: 'בס', exact: true }).click(); await page.getByRole('button', { name: 'המשך' }).click()
  await page.getByRole('button', { name: /כמה אקורדים/ }).click(); await page.getByRole('button', { name: 'להקה להצטרף אליה' }).click()
  await page.reload(); await page.waitForSelector('.map[data-status="ready"]', { timeout: 25000 })
  await startFromMe(page)
  check('closing on screen 4 and coming back opens screen 4, "ממשיכים מאיפה שעצרת", with the earlier answers', await title(page) === 'איפה מנגנים?' && await progress(page) === 'שלב 4 מתוך 6' && await page.getByText('ממשיכים מאיפה שעצרת').count() === 1 && (await page.locator('.live').textContent()).includes('בס'))
  await page.getByRole('button', { name: '→ חזרה' }).click(); await page.getByRole('button', { name: '→ חזרה' }).click(); await page.getByRole('button', { name: '→ חזרה' }).click()
  await page.getByRole('button', { name: 'יציאה' }).click(); await settle(page, 300)
  check('"יציאה" on screen 1 leaves the flow and keeps the draft (no Card saved)', await page.locator('.flow').count() === 0 && await page.evaluate(() => localStorage.getItem('riff-profile') === null && localStorage.getItem('riff-profile-draft') !== null))
  await ctx.close()
}

// ---- sound on: only after the toggle, and a tap makes a tone ----
{
  const { ctx, page } = await open()
  await page.evaluate(() => { window.__audio = 0; const A = window.AudioContext; window.AudioContext = function (...a) { window.__audio++; return new A(...a) } })
  await startFromMe(page)
  await page.getByRole('button', { name: 'תופים', exact: true }).click()
  const before = await page.evaluate(() => window.__audio)
  await page.getByRole('button', { name: 'צליל כבוי' }).click(); await page.getByRole('button', { name: 'קלידים', exact: true }).click()
  check('sound: nothing before the toggle; "צליל פועל" then a tap plays (one AudioContext), and the choice is kept', before === 0 && await page.evaluate(() => window.__audio) === 1 && await page.locator('.flow-sound').textContent() === 'צליל פועל' && await page.evaluate(() => localStorage.getItem('riff-sound')) === 'on')
  await ctx.close()
}

// ---- reduced motion, and 320 px with a large font ----
{
  const { ctx, page } = await open({ reducedMotion: 'reduce', viewport: { width: 320, height: 640 } })
  await startFromMe(page)
  check('reduced motion: screens and tiles do not animate', await page.$eval('.step', e => getComputedStyle(e).animationName) === 'none' && await page.$eval('.tile', e => getComputedStyle(e).animationName) === 'none')
  await page.addStyleTag({ content: 'html{font-size:17px} .flow, .flow *{font-size:17px !important}' }); await settle(page, 200)
  const fits = () => page.evaluate(() => { const f = document.querySelector('.flow'); return f.scrollWidth <= f.clientWidth + 1 && [...f.querySelectorAll('button, h1, p:not(.sr-only), label')].every(e => e.scrollWidth <= e.clientWidth + 1) })
  check('320 px, 17 px text: screen 1 fits, nothing clipped', await fits())
  await toTonight(page)
  check('320 px, 17 px text: screen 6 fits, nothing clipped', await title(page) === 'פנוי/ה לנגן הערב?' && await fits())
  await page.getByRole('button', { name: 'לא הערב' }).click()
  await page.waitForSelector('.map[data-status="ready"]', { timeout: 25000 }); await settle(page, 1200)
  await page.locator('.sheet-grip').click(); await settle(page, 400)
  const meRow = await page.locator('.list .row[data-rowkey="person:me"]').textContent()
  check('...and "לא הערב": my row does not say "זמין/ה הערב"', meRow.includes('(את/ה)') && !meRow.includes('זמין/ה הערב'), meRow)
  await page.locator('.sheet-grip').click(); await page.locator('.sheet-grip').click(); await settle(page, 400) // back to peek, the toast is on top of the map
  check('...the toast fits at 320 px', await page.$eval('.toast p', p => p.scrollWidth <= p.clientWidth + 1))
  await ctx.close()
}

await browser.close()
process.exit(done() ? 0 : 1)
