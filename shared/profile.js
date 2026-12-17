// The profile, as pure data (PROFILE-SPEC §1, §3, §5). No React, no storage, no clock: callers pass `now`.
// Privacy: a profile holds an area id (town or neighbourhood) and nothing finer. Unknown fields are dropped, never kept.
import { areaById } from './areas.js'

export const INSTRUMENTS = ['גיטרה', 'בס', 'תופים', 'קלידים', 'שירה', 'כינור', 'חצוצרה', 'סקסופון']
export const GENRES = ['רוק', 'פופ', 'היפ הופ', 'מזרחי', 'ג׳אז', 'בלוז', 'מטאל', 'פולק']
export const MAX_INSTRUMENTS = 2
/** The level ids the flow stores, and the words cards show (the same three the fixtures use). */
export const LEVELS = { beginner: 'מתחיל/ה', mid: 'ממשיך/ה', advanced: 'מתקדם/ת' }
export const LOOKING = ['jam', 'band', 'players']
export const VERSION = 1
/** "About": one prompt, a short answer (PROFILE-SPEC §1). Chips fill the answer; the song prompt is free text only. */
export const ABOUT_PROMPTS = [
  { id: 'dream', text: 'הג׳אם של החלומות שלי…', chips: ['רוק בחדר חזרות', 'אקוסטי בפארק', 'לנגן שירים של אחרים'] },
  { id: 'seek', text: 'אני מחפש/ת מישהו/י ש…', chips: ['מתאמן/ת כל שבוע', 'אוהב/ת לאלתר', 'רוצה להופיע'] },
  { id: 'song', text: 'השיר שאני הכי אוהב/ת לנגן…', chips: [] },
]
export const ABOUT_MAX = 80
const TZ = 'Asia/Jerusalem', TONIGHT_ENDS_AT = 3 // "available tonight" turns itself off at 03:00 local time

/** A person's instruments as a list, for old one-instrument records too. Every reader goes through this. */
export const instrumentsOf = x => (Array.isArray(x?.instruments) ? x.instruments : x?.instrument ? [x.instrument] : [])

/** null when fine, else a reason: 'short' | 'long' | 'contact' (a phone number, an @handle, an email or a link). */
export function nicknameProblem(s) {
  const t = String(s ?? '').trim()
  if (t.length < 2) return 'short'
  if (t.length > 20) return 'long'
  if (/@|https?:|www\.|\.(com|co|il|net|org|me|io)\b|(\d[\s-]?){7,}/i.test(t)) return 'contact'
  return null
}

const uniq = a => [...new Set(a)]
const pick = (v, list) => (Array.isArray(v) ? uniq(v.filter(x => list.includes(x))) : [])
const iso = v => (typeof v === 'string' && Number.isFinite(Date.parse(v)) ? new Date(v).toISOString() : null)

/** Keeps only known fields with valid values (an allow-list: nothing else, such as a position, can ever be stored).
    Returns { profile, problems } where problems lists the required Card fields that are missing or wrong. */
export function cleanProfile(raw = {}) {
  const r = raw && typeof raw === 'object' ? raw : {}
  const d = r.depth && typeof r.depth === 'object' ? r.depth : {}
  const profile = {
    v: VERSION,
    nickname: String(r.nickname ?? '').trim(),
    instruments: pick(r.instruments, INSTRUMENTS).slice(0, MAX_INSTRUMENTS),
    level: Object.hasOwn(LEVELS, r.level) ? r.level : null,
    lookingFor: LOOKING.includes(r.lookingFor) ? r.lookingFor : null,
    area: typeof r.area === 'string' && areaById(r.area) ? r.area : null,
    tonightUntil: iso(r.tonightUntil),
    listed: r.listed !== false,
    depth: { genres: pick(d.genres, GENRES).slice(0, 3), needs: pick(d.needs, INSTRUMENTS).slice(0, MAX_INSTRUMENTS), about: cleanAbout(d.about) },
    createdAt: iso(r.createdAt), updatedAt: iso(r.updatedAt),
  }
  const problems = []
  if (nicknameProblem(profile.nickname)) problems.push('nickname')
  if (!profile.instruments.length) problems.push('instruments')
  if (!profile.level) problems.push('level')
  if (!profile.lookingFor) problems.push('lookingFor')
  if (!profile.area) problems.push('area')
  return { profile, problems }
}
/** A known prompt and a 1–80 character answer with no contact details; anything else becomes null. */
function cleanAbout(x) {
  if (!x || typeof x !== 'object' || !ABOUT_PROMPTS.some(p => p.id === x.prompt)) return null
  const answer = String(x.answer ?? '').trim().replace(/\s+/g, ' ')
  if (!answer || answer.length > ABOUT_MAX || /@|https?:|www\.|(\d[\s-]?){7,}/i.test(answer)) return null
  return { prompt: x.prompt, answer }
}

/** Local wall-clock parts of `date` in Israel. */
function israelParts(date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
    .formatToParts(date).filter(x => x.type !== 'literal').map(x => [x.type, Number(x.value)]))
  return p
}
/** The UTC instant of a wall-clock time in Israel (handles summer time: the offset is read for that day). */
function israelTime(y, m, d, h) {
  let t = Date.UTC(y, m - 1, d, h)
  for (let i = 0; i < 2; i++) { const p = israelParts(new Date(t)); t -= Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Date.UTC(y, m - 1, d, h) }
  return new Date(t)
}
/** When "available tonight", turned on at `now`, ends: the next 03:00 in Israel (today's if it is not 03:00 yet). */
export function tonightEnds(now = new Date()) {
  const p = israelParts(now)
  if (p.hour < TONIGHT_ENDS_AT) return israelTime(p.year, p.month, p.day, TONIGHT_ENDS_AT)
  const next = new Date(Date.UTC(p.year, p.month - 1, p.day + 1))
  return israelTime(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), TONIGHT_ENDS_AT)
}
export const isTonight = (p, now = new Date()) => !!p?.tonightUntil && now.getTime() < Date.parse(p.tonightUntil)

/** The profile in the same shape the map and the list already use for a person (id 'me', self: true). null if not on the map. */
export function asPerson(p, now = new Date()) {
  const a = p && areaById(p.area)
  if (!a || !p.listed) return null
  return {
    id: 'me', self: true, name: p.nickname, instruments: [...p.instruments], instrument: p.instruments[0] ?? null,
    level: LEVELS[p.level] ?? null, lookingFor: p.lookingFor, genres: [...p.depth.genres],
    town: a.town, neighborhood: a.level === 'hood' ? a.id : null, availableTonight: isTonight(p, now),
  }
}

/** The 3-state meter (PROFILE-SPEC §6): null (no Card yet) | 'basic' (the Card) | 'good' (+ genres, + needs for 'players') | 'great' (+ the "about" answer). */
export function completeness(p) {
  if (!p || cleanProfile(p).problems.length) return null
  const d = p.depth ?? {}
  if (!d.genres?.length || (p.lookingFor === 'players' && !d.needs?.length)) return 'basic'
  return d.about?.answer ? 'great' : 'good'
}
