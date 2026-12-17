// Show times are stored relative (days from today + a local hour) so "tonight" and "this week" are true whenever the page opens.
const HOUR = 3600e3
const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }

/** Fixture shows -> shows with a real `startsAt` Date. Shows that ended more than 3 hours ago are dropped. */
export function withTimes(shows, now = new Date()) {
  return shows.map(s => { const d = startOfDay(now); d.setDate(d.getDate() + s.dayOffset); d.setHours(s.hour, 0, 0, 0); return { ...s, startsAt: d } })
    .filter(s => s.startsAt.getTime() > now.getTime() - 3 * HOUR).sort((a, b) => a.startsAt - b.startsAt)
}
const dayDiff = (d, now) => Math.round((startOfDay(d) - startOfDay(now)) / (24 * HOUR))
export const isTonight = (s, now = new Date()) => dayDiff(s.startsAt, now) === 0
export const isThisWeek = (s, now = new Date()) => { const n = dayDiff(s.startsAt, now); return n >= 0 && n < 7 }
const hhmm = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
/** "היום ב־21:00" · "מחר ב־20:00" · "ביום ו׳ ב־20:00" (within a week) · "ב־27.12 ב־20:00". */
export function describeWhen(d, now = new Date()) {
  const n = dayDiff(d, now)
  if (n === 0) return `היום ב־${hhmm(d)}`
  if (n === 1) return `מחר ב־${hhmm(d)}`
  if (n > 1 && n < 7) return `${dayWord(d, now)} ב־${hhmm(d)}`
  return `ב־${d.getDate()}.${d.getMonth() + 1} ב־${hhmm(d)}`
}
const dayLetter = d => ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'שבת'][d.getDay()]
/** Just the day, for the summary line: "ביום ה׳". */
export const dayWord = (d, now = new Date()) => { const n = dayDiff(d, now); return n === 0 ? 'היום' : n === 1 ? 'מחר' : `ביום ${dayLetter(d)}` }
