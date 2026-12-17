import { useEffect, useRef, useState } from 'react'
import { INSTRUMENTS, GENRES, LEVELS, MAX_INSTRUMENTS, ABOUT_PROMPTS, ABOUT_MAX, nicknameProblem } from '../../shared/profile.js'
import { AreaPicker } from '../sheet/AreaPicker.jsx'
import { LEVEL_WORDS, LOOK_WORDS, NICK_ERRORS } from './flow.js'

const MAX_GENRES = 3
const CONTACT = /@|https?:|www\.|(\d[\s-]?){7,}/i

/** The ONE edit screen (PROFILE-SPEC §6): every Card field and the Depth fields of this feature (genres, needs, "about") in a plain
    form, not the animated flow. "שמירה" saves on this device; "ביטול" discards. `focus` = a field to start on (from the meter). */
export function EditCard({ profile, focus = null, onSave, onCancel }) {
  const [f, setF] = useState(() => ({
    nickname: profile.nickname, instruments: [...profile.instruments], level: profile.level, lookingFor: profile.lookingFor, area: profile.area,
    genres: [...profile.depth.genres], needs: [...profile.depth.needs], prompt: profile.depth.about?.prompt ?? '', answer: profile.depth.about?.answer ?? '',
  }))
  const [errs, setErrs] = useState({})
  const root = useRef(null)
  useEffect(() => {
    const el = focus && root.current?.querySelector(`[data-field="${focus}"] input, [data-field="${focus}"] select`)
    ;(el ?? root.current?.querySelector('h1'))?.focus()
  }, [focus])
  useEffect(() => { // after a refused save: focus the first field with a problem (once React has drawn the reasons)
    const first = Object.keys(errs)[0]
    if (first) root.current?.querySelector(`[data-field="${first}"] input, [data-field="${first}"] select`)?.focus()
  }, [errs])
  const set = patch => setF(x => ({ ...x, ...patch }))
  const toggle = (key, v, max) => setF(x => ({ ...x, [key]: x[key].includes(v) ? x[key].filter(y => y !== v) : x[key].length < max ? [...x[key], v] : x[key] }))

  const save = e => {
    e.preventDefault()
    const answer = f.answer.trim(), e2 = {}
    const nick = nicknameProblem(f.nickname); if (nick) e2.nickname = NICK_ERRORS[nick]
    if (!f.instruments.length) e2.instruments = 'בחר/י כלי אחד לפחות'
    if (f.prompt && !answer) e2.about = 'כתבו תשובה, או בחרו "בלי"'
    else if (f.prompt && (answer.length > ABOUT_MAX || CONTACT.test(answer))) e2.about = answer.length > ABOUT_MAX ? `עד ${ABOUT_MAX} תווים` : 'בלי טלפון, מייל או קישור'
    setErrs(e2)
    if (Object.keys(e2).length) return
    onSave({
      ...profile, nickname: f.nickname.trim(), instruments: f.instruments, level: f.level, lookingFor: f.lookingFor, area: f.area,
      depth: { genres: f.genres, needs: f.lookingFor === 'players' ? f.needs : [], about: f.prompt ? { prompt: f.prompt, answer } : null },
    })
  }
  const err = k => errs[k] && <p id={`err-${k}`} className="flow-err" role="alert">{errs[k]}</p>
  const desc = k => (errs[k] ? { 'aria-describedby': `err-${k}`, 'aria-invalid': true } : {})
  const checks = (key, list, max) => list.map(v => (
    <label key={v} className="check"><input type="checkbox" checked={f[key].includes(v)} disabled={!f[key].includes(v) && f[key].length >= max} onChange={() => toggle(key, v, max)} />{v}</label>
  ))
  const radios = (key, words) => Object.entries(words).map(([v, w]) => (
    <label key={v} className="check"><input type="radio" name={key} checked={f[key] === v} onChange={() => set({ [key]: v })} />{w}</label>
  ))
  const chips = ABOUT_PROMPTS.find(p => p.id === f.prompt)?.chips ?? []

  return (
    <form ref={root} className="edit" onSubmit={save} onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); onCancel() } }}>
      <h1 className="page-title" tabIndex={-1}>עריכת הכרטיס</h1>
      <div className="field" data-field="nickname">
        <label htmlFor="edit-nickname">כינוי במה (לא שם מלא)</label>
        <input id="edit-nickname" value={f.nickname} maxLength={20} autoComplete="off" onChange={e => set({ nickname: e.target.value })} {...desc('nickname')} />
        {err('nickname')}
      </div>
      <fieldset className="group" data-field="instruments" {...desc('instruments')}><legend>כלי נגינה (עד {MAX_INSTRUMENTS})</legend>{checks('instruments', INSTRUMENTS, MAX_INSTRUMENTS)}{err('instruments')}</fieldset>
      <fieldset className="group" data-field="level"><legend>רמה</legend>{radios('level', Object.fromEntries(Object.keys(LEVELS).map(k => [k, LEVEL_WORDS[k]])))}</fieldset>
      <fieldset className="group" data-field="lookingFor"><legend>מה את/ה מחפש/ת</legend>{radios('lookingFor', LOOK_WORDS)}</fieldset>
      <div className="group" data-field="area"><p className="legend">איפה מנגנים</p><AreaPicker areaId={f.area} onArea={id => set({ area: id })} onDone={() => {}} id="edit-area" legend="איפה מנגנים" idPrefix="edit-area" /></div>
      <fieldset className="group" data-field="genres"><legend>סגנונות (עד {MAX_GENRES})</legend>{checks('genres', GENRES, MAX_GENRES)}</fieldset>
      {f.lookingFor === 'players' && <fieldset className="group" data-field="needs"><legend>איזה כלי חסר לכם? (עד {MAX_INSTRUMENTS})</legend>{checks('needs', INSTRUMENTS, MAX_INSTRUMENTS)}</fieldset>}
      <div className="group" data-field="about">
        <label htmlFor="edit-prompt" className="legend">כמה מילים עליך</label>
        <select id="edit-prompt" value={f.prompt} onChange={e => set({ prompt: e.target.value })}>
          <option value="">בלי</option>
          {ABOUT_PROMPTS.map(p => <option key={p.id} value={p.id}>{p.text}</option>)}
        </select>
        {f.prompt && <>
          <label htmlFor="edit-answer" className="sr-only">התשובה</label>
          <input id="edit-answer" value={f.answer} maxLength={ABOUT_MAX} autoComplete="off" placeholder={`עד ${ABOUT_MAX} תווים`} onChange={e => set({ answer: e.target.value })} {...desc('about')} />
          {chips.length > 0 && <div className="chips-ex" role="group" aria-label="דוגמאות">{chips.map(c => <button key={c} type="button" className="chip" onClick={() => set({ answer: c })}>{c}</button>)}</div>}
        </>}
        {err('about')}
      </div>
      <div className="edit-actions">
        <button type="submit" className="btn btn-primary">שמירה</button>
        <button type="button" className="btn" onClick={onCancel}>ביטול</button>
      </div>
    </form>
  )
}
