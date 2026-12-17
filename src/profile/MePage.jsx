import { useEffect, useMemo, useRef, useState } from 'react'
import { ABOUT_PROMPTS, asPerson, completeness, isTonight, tonightEnds } from '../../shared/profile.js'
import { nextTabIndex } from '../tabs.js'
import { PersonFacts } from '../sheet/PersonFacts.jsx'
import { InstrumentIcon } from './InstrumentIcon.jsx'
import { EditCard } from './EditCard.jsx'
import { store, persistent } from './appStore.js'
import { LOOK_WORDS, METER_WORDS, nextStep } from './flow.js'
import { soundOn, setSoundOn } from './sound.js'
import { metricsOn, readMetrics } from './metrics.js'
import '../controls.css'
import './flow.css'

const TABS = [['about', 'אודות'], ['when', 'מתי']]

/** An on/off setting: a real switch (role=switch) with its words, never only a colour. */
function Switch({ on, label, sub, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="switch" onClick={() => onChange(!on)}>
      <span className="switch-text"><span>{label}</span>{sub && <small>{sub}</small>}</span><span className="switch-knob" aria-hidden="true" />
    </button>
  )
}

/** The "אני" tab (PROFILE-SPEC §6): my card (the same component as anyone's card), the "tonight" switch, a 3-state meter, About /
    When tabs, ONE edit button, and settings (listed, sound, delete). Everything is on this device only. */
export default function MePage({ onStartCard, onShowMap, initialMode = 'view' }) {
  const [p, setP] = useState(() => store.load())
  const [mode, setMode] = useState(() => (initialMode === 'edit' && p ? 'edit' : 'view')), [focus, setFocus] = useState(null)
  const [tab, setTab] = useState('about'), [said, setSaid] = useState(''), [sound, setSound] = useState(soundOn)
  const dlg = useRef(null), keep = useRef(null), editBtn = useRef(null), startBtn = useRef(null), tabRefs = useRef([])
  const now = new Date()
  const save = next => { store.save(next); const fresh = store.load(); setP(fresh); return fresh }

  useEffect(() => { if (mode === 'view' && said === 'נשמר') editBtn.current?.focus() }, [mode, said])
  if (!p) {
    return (
      <div className="me">
        <h1 className="page-title">אני</h1>
        <div className="me-empty">
          <p className="me-lead">עוד אין לך כרטיס</p>
          <button ref={startBtn} type="button" className="btn btn-primary" onClick={onStartCard}>ליצור כרטיס · חצי דקה</button>
          <p className="hint">בלי סיסמה, בלי מייל</p>
          <p className="me-said" role="status">{said}</p>
        </div>
      </div>
    )
  }
  if (mode === 'edit') {
    return (
      <div className="me">
        <EditCard profile={p} focus={focus} onCancel={() => { setMode('view'); setSaid(''); requestAnimationFrame(() => editBtn.current?.focus()) }}
          onSave={next => { save(next); setMode('view'); setSaid('נשמר') }} />
      </div>
    )
  }

  const me = asPerson({ ...p, listed: true }, now), level = completeness(p), next = nextStep(p), tonight = isTonight(p, now)
  const edit = field => { setFocus(field); setSaid(''); setMode('edit') }
  const onTabKey = (e, i) => { const n = nextTabIndex(e.key, i, TABS.length); if (n < 0) return; e.preventDefault(); setTab(TABS[n][0]); tabRefs.current[n]?.focus() }
  const del = () => { store.remove(); dlg.current?.close(); setP(null); setSaid('הכרטיס נמחק'); requestAnimationFrame(() => startBtn.current?.focus()) }
  const prompt = ABOUT_PROMPTS.find(x => x.id === p.depth.about?.prompt)
  const add = field => <button type="button" className="link add" onClick={() => edit(field)}>+ הוספה</button>

  return (
    <div className="me">
      <h1 className="page-title">אני</h1>
      <div className="me-card">
        <section className="card me-id" aria-labelledby="me-name">
          <h2 id="me-name" className="card-title">{p.nickname}</h2>
          <p className="me-icons" aria-hidden="true">{p.instruments.map(i => <InstrumentIcon key={i} name={i} size={22} />)}</p>
          <PersonFacts item={me} shownHoods={new Set([me.neighborhood].filter(Boolean))} />
          {!p.listed && <p className="muted">מוסתר/ת מהרשימה ומהמפה</p>}
        </section>
        <Switch on={tonight} label="זמין/ה הערב" sub={tonight ? 'עד הלילה (03:00)' : null}
          onChange={on => { save({ ...p, tonightUntil: on ? tonightEnds(new Date()).toISOString() : null }); setSaid(on ? 'זמין/ה הערב עד 03:00' : 'לא זמין/ה הערב') }} />

        <div className="meter3" data-level={level}>
          <p>הכרטיס: <strong>{METER_WORDS[level]}</strong> <span className="segs" aria-hidden="true">{['basic', 'good', 'great'].map((k, i) => <i key={k} data-on={i <= ['basic', 'good', 'great'].indexOf(level) ? '' : undefined} />)}</span></p>
          {next && <button type="button" className="link" onClick={() => edit(next.field)}>{next.text}</button>}
        </div>

        <div className="me-tabs" role="tablist" aria-label="הכרטיס שלי">
          {TABS.map(([id, label], i) => (
            <button key={id} ref={el => (tabRefs.current[i] = el)} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`}
              tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)} onKeyDown={e => onTabKey(e, i)}>{label}</button>
          ))}
        </div>
        {tab === 'about' ? (
          <dl id="panel-about" role="tabpanel" aria-labelledby="tab-about" className="facts">
            <dt>מחפש/ת</dt><dd>{LOOK_WORDS[p.lookingFor]}</dd>
            <dt>סגנונות</dt><dd>{p.depth.genres.length ? p.depth.genres.join(', ') : add('genres')}</dd>
            {p.lookingFor === 'players' && <><dt>חסר/ה בלהקה</dt><dd>{p.depth.needs.length ? p.depth.needs.join(', ') : add('needs')}</dd></>}
            <dt>{prompt ? prompt.text : 'כמה מילים עליך'}</dt><dd>{p.depth.about?.answer ?? add('about')}</dd>
          </dl>
        ) : (
          <dl id="panel-when" role="tabpanel" aria-labelledby="tab-when" className="facts">
            <dt>הערב</dt><dd>{tonight ? 'זמין/ה עד 03:00' : 'לא הערב'}</dd>
          </dl>
        )}

        <button ref={editBtn} type="button" className="btn btn-primary" onClick={() => edit(null)}>עריכת הכרטיס</button>
        <p className="me-said" role="status">{said}</p>

        <section className="settings" aria-labelledby="settings-h">
          <h2 id="settings-h" className="me-h2">הגדרות</h2>
          <Switch on={p.listed} label="להופיע ברשימה ובמפה" onChange={on => { save({ ...p, listed: on }); setSaid(on ? 'מופיע/ה ברשימה ובמפה' : 'מוסתר/ת מהרשימה ומהמפה') }} />
          <Switch on={sound} label="צליל בכרטיס" onChange={on => { setSoundOn(on); setSound(on) }} />
          <button type="button" className="btn" onClick={onShowMap}>לראות במפה</button>
          <button type="button" className="btn btn-danger" onClick={() => { dlg.current?.showModal(); keep.current?.focus() }}>מחיקת הכרטיס שלי</button>
          <p className="hint">{persistent ? 'הכרטיס שמור רק במכשיר הזה. אף אחד אחר לא רואה אותו עדיין.' : 'אי אפשר לשמור במכשיר הזה (גלישה פרטית?). הכרטיס יישמר רק עד שתסגרו את הדף.'}</p>
        </section>
        {metricsOn() && <Metrics />}
      </div>
      <dialog ref={dlg} className="confirm" aria-labelledby="del-h">
        <h2 id="del-h" className="me-h2">למחוק את הכרטיס? אי אפשר לשחזר.</h2>
        <div className="edit-actions">
          <button type="button" className="btn btn-danger" onClick={del}>מחיקה</button>
          <button ref={keep} type="button" className="btn" onClick={() => dlg.current?.close()}>ביטול</button>
        </div>
      </dialog>
    </div>
  )
}

/** ?dev=1 only: how far people get in the Card flow on this device (nothing is sent). */
function Metrics() {
  const m = useMemo(readMetrics, [])
  return (
    <p className="hint" data-testid="metrics">מדדים (מכשיר זה): {m.cards} כרטיסים{m.lastMs != null && `, האחרון ${(m.lastMs / 1000).toFixed(1)} ש׳`} · שלבים: {m.steps.map(s => `${s.done}/${s.in}`).join(' ')}</p>
  )
}
