import { useMemo } from 'react'
import { LEVELS, isTonight } from '../../shared/profile.js'
import { store, persistent } from './appStore.js'
import { LOOK_WORDS, areaLabel } from './flow.js'
import '../map/map.css'
import '../sheet/sheet.css'
import './flow.css'

/** The "אני" tab. For now: the way into the Card, and a short look at the saved one. The full profile page (tabs, one edit screen,
    the completeness meter, delete) is the next PR (PROFILE-SPEC §6). */
export default function MePage({ onStartCard, onShowMap }) {
  const p = useMemo(() => store.load(), [])
  return (
    <div className="me">
      <h1 className="page-title">אני</h1>
      {!p ? (
        <div className="me-empty">
          <p className="me-lead">עוד אין לך כרטיס</p>
          <button type="button" className="btn btn-primary" onClick={onStartCard}>ליצור כרטיס · חצי דקה</button>
          <p className="hint">בלי סיסמה, בלי מייל</p>
        </div>
      ) : (
        <div className="me-card">
          <div className="live">
            <p className="live-name">{p.nickname}{isTonight(p) && <span className="live-dot" aria-hidden="true" />}</p>
            <p className="live-line">{[p.instruments.join(' ו'), LEVELS[p.level], LOOK_WORDS[p.lookingFor], areaLabel(p.area)].map(x => <span key={x} className="live-bit">{x}</span>)}</p>
            {isTonight(p) && <p className="me-tonight">זמין/ה הערב · עד הלילה</p>}
          </div>
          <button type="button" className="btn btn-primary" onClick={onShowMap}>לראות במפה</button>
          <p className="hint">{persistent ? 'הכרטיס שמור רק במכשיר הזה. אף אחד אחר לא רואה אותו עדיין.' : 'אי אפשר לשמור במכשיר הזה (גלישה פרטית?). הכרטיס יישמר רק עד שתסגרו את הדף.'}</p>
        </div>
      )}
    </div>
  )
}
