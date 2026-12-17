// The Card flow as pure data (PROFILE-SPEC §1): six screens, one decision each, the words they use, and where to resume.
import { INSTRUMENTS, MAX_INSTRUMENTS, nicknameProblem } from '../../shared/profile.js'
import { areaById } from '../../shared/areas.js'
import { inArea } from '../../shared/where.js'

export const STEPS = ['instruments', 'level', 'lookingFor', 'area', 'nickname', 'tonight']
export const LEVEL_WORDS = { beginner: 'כמה אקורדים', mid: 'שירים שלמים', advanced: 'מאלתר/ת ומופיע/ה' }
export const LEVEL_BARS = { beginner: 1, mid: 2, advanced: 3 }
export const LOOK_WORDS = { jam: 'ג׳אם', band: 'להקה להצטרף אליה', players: 'נגנים ללהקה שלי' }
export const NICK_ERRORS = { short: 'לפחות 2 תווים', long: 'עד 20 תווים', contact: 'בלי טלפון, מייל או קישור' }

/** The first screen still unanswered (a resumed draft lands there). The last screen ("tonight") is always asked. */
export function firstOpenStep(a = {}) {
  if (!a.instruments?.length) return 0
  if (!a.level) return 1
  if (!a.lookingFor) return 2
  if (!a.area) return 3
  if (nicknameProblem(a.nickname)) return 4
  return 5
}

/** Tapping an instrument: on → off, off → on, but never more than 2 (then `refused` is true and nothing changes). */
export function toggleInstrument(list = [], name) {
  if (!INSTRUMENTS.includes(name)) return { list, refused: false }
  if (list.includes(name)) return { list: list.filter(x => x !== name), refused: false }
  if (list.length >= MAX_INSTRUMENTS) return { list, refused: true }
  return { list: [...list, name], refused: false }
}

/** Stage-name examples: the same answers always give the same three chips (no randomness). */
const STAGE = { 'גיטרה': 'הגיטריסט/ית', 'בס': 'הבסיסט/ית', 'תופים': 'המתופף/ת', 'קלידים': 'הקלידן/ית', 'שירה': 'הזמר/ת', 'כינור': 'הכנר/ית', 'חצוצרה': 'החצוצרן/ית', 'סקסופון': 'הסקסופוניסט/ית' }
export function nicknameExamples(instruments = [], areaId = null) {
  const i = instruments[0] ?? 'גיטרה', a = areaById(areaId), place = a ? a.name : 'הנגב'
  return [`${i} מ${place}`, STAGE[i], `ריף ${place}`].filter(x => !nicknameProblem(x))
}

/** The area as the chip and the live card say it: "רמות, באר שבע" / "עומר". */
export const areaLabel = id => { const a = areaById(id); return !a ? '' : a.level === 'hood' ? `${a.name}, ${a.town}` : a.town }
/** The payoff line: "כך תופיעו במפה: נגן/ית תופים בשכונת רמות". */
export const payoffLine = p => `כך תופיעו במפה: נגן/ית ${p.instruments[0]} ${inArea(areaById(p.area))}`

/** The completeness meter's words, and the one next step it offers (PROFILE-SPEC §6). null = nothing left to add. */
export const METER_WORDS = { basic: 'בסיסי', good: 'טוב', great: 'מצוין' }
export function nextStep(p) {
  const d = p?.depth ?? {}
  if (!d.genres?.length) return { field: 'genres', text: 'השלמת הכרטיס: באילו סגנונות?' }
  if (p.lookingFor === 'players' && !d.needs?.length) return { field: 'needs', text: 'השלמת הכרטיס: איזה כלי חסר לכם?' }
  if (!d.about?.answer) return { field: 'about', text: 'השלמת הכרטיס: כמה מילים עליך' }
  return null
}
