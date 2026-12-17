import { pillText } from '../../shared/groups.js'
import { whereLabel } from '../listing.js'
import { describeWhen } from '../shows.js'
import { instrumentsOf } from '../../shared/profile.js'

const LOOK = { band: 'מחפש/ת להקה', jam: 'מחפש/ת ג׳אם', players: 'מחפש/ת נגנים ללהקה' }
export const Tonight = ({ mine }) => <span className="tag tonight">{mine ? 'זמין/ה הערב' : 'זמין/ה הערב (נתון לדוגמה)'}</span>
/** A musician's name as a row or card title: my own Card says so and is never a "דוגמה". */
export const personTitle = m => (m.self ? `${m.name} (את/ה)` : m.name)
export const Demo = () => <span className="tag demo">דוגמה</span>
export const levelLine = m => (m.genre ? [m.genre, `חסרים: ${m.lookingFor.join(', ')}`] : [instrumentsOf(m).join(' ו') || null, m.level, LOOK[m.lookingFor]]).filter(Boolean).join(' · ')
export const instrumentNames = a => (a.instruments.length ? a.instruments.join(', ') : null)

/** One list row = one button. Everything it says is text (tonight is a sentence, not just a colour). */
export function Row({ r, shownHoods, now, filtered, onOpen, bandName }) {
  const it = r.item, where = whereLabel(r, shownHoods)
  let title, line, extra = null
  if (r.kind === 'person' || r.kind === 'band') { title = r.kind === 'band' ? `להקה: ${it.name}` : personTitle(it); line = levelLine(it); extra = <>{!it.self && <Demo />}{it.availableTonight && <Tonight mine={it.self} />}</> }
  else if (r.kind === 'show') { title = it.title; line = [bandName(it.bandId), describeWhen(it.startsAt, now)].filter(Boolean).join(' · '); extra = <Demo /> }
  else if (r.kind === 'place') { title = it.name; line = it.address ?? 'מקום מוזיקה'; extra = it.demo ? <Demo /> : null }
  else if (r.kind === 'area') {
    title = pillText(it, filtered)
    line = [instrumentNames(it), it.tonight > 0 && `${it.tonight} זמינים הערב`].filter(Boolean).join(' · ') || null
  } else { title = r.item.town; line = `${r.item.n} נגנים ולהקות`; extra = null }
  return (
    <li>
      <button type="button" className="row" data-rowkey={r.key} onClick={() => onOpen(r)}>
        <span className="row-title">{title}{extra}</span>
        {line && <span className="row-line">{line}</span>}
        {r.kind !== 'nearTown' && r.kind !== 'area' && <span className="row-where">{where}</span>}
        {(r.kind === 'area' || r.kind === 'nearTown') && <span className="row-where">{r.dist}</span>}
      </button>
    </li>
  )
}
