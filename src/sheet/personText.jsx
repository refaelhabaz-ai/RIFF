// How a musician or band is written on a row or a card. Kept apart from the list code, so the "אני" page can use it alone.
import { instrumentsOf } from '../../shared/profile.js'

const LOOK = { band: 'מחפש/ת להקה', jam: 'מחפש/ת ג׳אם', players: 'מחפש/ת נגנים ללהקה' }
export const Tonight = ({ mine }) => <span className="tag tonight">{mine ? 'זמין/ה הערב' : 'זמין/ה הערב (נתון לדוגמה)'}</span>
/** A musician's name as a row or card title: my own Card says so and is never a "דוגמה". */
export const personTitle = m => (m.self ? `${m.name} (את/ה)` : m.name)
export const Demo = () => <span className="tag demo">דוגמה</span>
export const levelLine = m => (m.genre ? [m.genre, `חסרים: ${m.lookingFor.join(', ')}`] : [instrumentsOf(m).join(' ו') || null, m.level, LOOK[m.lookingFor]]).filter(Boolean).join(' · ')
