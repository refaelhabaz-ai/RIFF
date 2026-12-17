import { useEffect, useRef, useState } from 'react'
import { INSTRUMENTS, tonightEnds } from '../../shared/profile.js'
import { isAreaId } from '../../shared/where.js'
import { AreaPicker } from '../sheet/AreaPicker.jsx'
import { LocationButton } from '../sheet/LocationButton.jsx'
import { PROBLEM } from '../sheet/locationText.js'
import { InstrumentIcon } from './InstrumentIcon.jsx'
import { store } from './appStore.js'
import { STEPS, LEVEL_WORDS, LEVEL_BARS, LOOK_WORDS, NICK_ERRORS, firstOpenStep, toggleInstrument, nicknameExamples, areaLabel } from './flow.js'
import { nicknameProblem } from '../../shared/profile.js'
import { play, soundOn, setSoundOn } from './sound.js'
import { reducedMotion } from '../motion.js'
import { stepEntered, stepDone, cardFinished } from './metrics.js'
import '../controls.css' // .btn, .chip, .sr-only, the area picker
import './flow.css'

const TITLES = ['על מה את/ה מנגן/ת?', 'באיזו רמה?', 'מה את/ה מחפש/ת?', 'איפה מנגנים?', 'איך לקרוא לך?', 'פנוי/ה לנגן הערב?']
const savedArea = () => { try { const id = localStorage.getItem('riff-area'); return isAreaId(id) ? id : null } catch { return null } }

/** The Card: six screens, one decision each (PROFILE-SPEC §1). Every answer is kept as a draft at once; finishing saves the Card
    on this device and hands over to the map for the payoff. Motion is CSS only and never blocks a tap. */
export default function CardFlow({ onDone, onExit }) {
  const [a, setA] = useState(() => { const d = store.draft.load()?.answers ?? {}; return { ...d, area: d.area ?? savedArea() } })
  const [step, setStep] = useState(() => firstOpenStep(store.draft.load()?.answers ?? {}))
  const [dir, setDir] = useState('fwd'), [said, setSaid] = useState(''), [err, setErr] = useState(''), [sound, setSound] = useState(soundOn)
  const [resumeAt] = useState(() => (store.draft.load() ? step : -1)) // the screen a resumed draft opened on
  const head = useRef(null), t0 = useRef(performance.now())
  useEffect(() => { head.current?.focus(); stepEntered(step) }, [step])

  const answer = patch => { const next = { ...a, ...patch }; setA(next); store.draft.save(next); return next }
  const go = n => { setErr(''); if (n > step) stepDone(step); setDir(n > step ? 'fwd' : 'back'); setStep(n) }
  const back = () => (step === 0 ? onExit() : go(step - 1))
  const finish = tonight => {
    const { ok, problems } = store.save({ ...a, tonightUntil: tonight ? tonightEnds(new Date()).toISOString() : null })
    if (!ok && problems.length) { go(firstOpenStep(a)); return }
    store.draft.remove(); stepDone(5); cardFinished(performance.now() - t0.current); onDone()
  }
  const toggleSound = () => { const on = !sound; setSoundOn(on); setSound(on); if (on) play('click') }

  let body
  if (step === 0) {
    const tap = name => {
      const r = toggleInstrument(a.instruments ?? [], name)
      if (r.refused) { setSaid('אפשר לבחור עד 2 כלים'); return }
      answer({ instruments: r.list }); setErr('')
      if (r.list.includes(name)) { play('instrument', name); setSaid(`נבחר: ${name}`) } else setSaid(`הוסר: ${name}`)
    }
    body = (
      <form onSubmit={e => { e.preventDefault(); if (!a.instruments?.length) setErr('בחר/י כלי אחד לפחות'); else go(1) }}>
        <div className="tiles" role="group" aria-label="כלי נגינה, עד 2">
          {INSTRUMENTS.map((name, i) => (
            <button key={name} type="button" className="tile" style={{ '--i': i }} aria-pressed={!!a.instruments?.includes(name)} onClick={() => tap(name)}>
              <InstrumentIcon name={name} /><span>{name}</span>
            </button>
          ))}
        </div>
        {a.instruments?.length === 1 && <p className="hint">ועוד כלי? (לא חובה)</p>}
        <button type="submit" className="btn btn-primary next">המשך</button>
      </form>
    )
  } else if (step === 1 || step === 2) {
    const field = step === 1 ? 'level' : 'lookingFor', words = step === 1 ? LEVEL_WORDS : LOOK_WORDS
    const pickIt = v => { answer({ [field]: v }); play(step === 1 ? 'level' : 'click', LEVEL_BARS[v]); setSaid(`נבחר: ${words[v]}`); go(step + 1) }
    body = (
      <div className="options" role="group" aria-label={TITLES[step]}>
        {Object.entries(words).map(([v, w]) => (
          <button key={v} type="button" className="option" aria-pressed={a[field] === v} onClick={() => pickIt(v)}>
            {step === 1 && <span className="meter" aria-hidden="true" data-n={LEVEL_BARS[v]}><i /><i /><i /></span>}<span>{w}</span>
          </button>
        ))}
      </div>
    )
  } else if (step === 3) {
    const shown = a.area ?? 't-bs'
    const choose = id => { answer({ area: id }); play('click'); setSaid(`נבחר: ${areaLabel(id)}`) }
    body = (
      <form onSubmit={e => { e.preventDefault(); if (!a.area) answer({ area: shown }); go(4) }}>
        <div className="where-loc"><LocationButton onFound={id => { choose(id); go(4) }} onProblem={why => setErr(PROBLEM[why])} /></div>
        <p className="hint">או לבחור מהרשימה</p>
        <AreaPicker areaId={shown} onArea={choose} onDone={() => go(4)} id="flow-area" legend="איפה מנגנים" idPrefix="flow-area" />
        <button type="submit" className="btn btn-primary next">המשך</button>
      </form>
    )
  } else if (step === 4) {
    const submit = e => { e.preventDefault(); const why = nicknameProblem(a.nickname); if (why) setErr(NICK_ERRORS[why]); else go(5) }
    body = (
      <form onSubmit={submit}>
        <label className="field"><span>כינוי במה (לא שם מלא)</span>
          <input id="nickname" value={a.nickname ?? ''} maxLength={20} autoComplete="off" aria-invalid={!!err} aria-describedby={err ? 'flow-err' : undefined}
            onChange={e => { answer({ nickname: e.target.value }); setErr('') }} />
        </label>
        <div className="chips-ex" role="group" aria-label="דוגמאות">
          {nicknameExamples(a.instruments, a.area).map(x => <button key={x} type="button" className="chip" onClick={() => { answer({ nickname: x }); setErr('') }}>{x}</button>)}
        </div>
        <button type="submit" className="btn btn-primary next">המשך</button>
      </form>
    )
  } else {
    body = (
      <div className="options" role="group" aria-label={TITLES[5]}>
        <button type="button" className="option" onClick={() => { answer({ tonight: true }); play('chord'); setTimeout(() => finish(true), reducedMotion() ? 0 : 300) }}>כן, הערב</button>
        <button type="button" className="option" onClick={() => finish(false)}>לא הערב</button>
      </div>
    )
  }

  return (
    <div className="flow" onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); back() } }}>
      <header className="flow-head">
        <button type="button" className="btn flow-back" onClick={back}>{step === 0 ? 'יציאה' : '→ חזרה'}</button>
        <p className="progress"><span data-testid="progress">שלב {step + 1} מתוך {STEPS.length}</span>
          <span className="segs" aria-hidden="true">{STEPS.map((s, i) => <i key={s} data-on={i <= step ? '' : undefined} />)}</span></p>
        <button type="button" className="btn flow-sound" aria-pressed={sound} onClick={toggleSound}>{sound ? 'צליל פועל' : 'צליל כבוי'}</button>
      </header>
      <LiveCard a={a} />
      <section key={step} className="step" data-dir={dir} aria-labelledby="flow-title">
        <h1 id="flow-title" ref={head} tabIndex={-1}>{TITLES[step]}</h1>
        {step === resumeAt && step > 0 && <p className="hint">ממשיכים מאיפה שעצרת</p>}
        {body}
        {err && <p id="flow-err" className="flow-err" role="alert">{err}</p>}
      </section>
      <p className="sr-only" role="status">{said}</p>
    </div>
  )
}

/** The Card as it forms: every answer lands here at once (decorative for screen readers: each answer is also spoken). */
function LiveCard({ a }) {
  return (
    <div className="live" aria-hidden="true">
      <p className="live-name">{a.nickname?.trim() || 'הכינוי שלך'}{a.tonight && <span className="live-dot" />}</p>
      <p className="live-line">
        {(a.instruments ?? []).map(i => <span key={i} className="live-bit"><InstrumentIcon name={i} size={16} />{i}</span>)}
        {a.level && <span key={a.level} className="live-bit">{LEVEL_WORDS[a.level]}</span>}
        {a.lookingFor && <span key={a.lookingFor} className="live-bit">{LOOK_WORDS[a.lookingFor]}</span>}
        {a.area && <span key={a.area} className="live-bit">{areaLabel(a.area)}</span>}
      </p>
    </div>
  )
}
