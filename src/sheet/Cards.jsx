import { useEffect, useRef, useState } from 'react'
import { placeLine, pillText } from '../../shared/groups.js'
import { isMusicPlace } from '../map/scene.js'
import { describeWhen } from '../shows.js'
import { Demo, Tonight, levelLine, instrumentNames, personTitle } from './Rows.jsx'
import { useIncremental } from './useIncremental.js'

const CAT = { shop: 'חנות', practice: 'חדר חזרות', learn: 'לימוד', stage: 'במה', community: 'קהילה' }
/** Escape closes a card (and does not also collapse the sheet). */
const esc = onBack => e => { if (e.key === 'Escape') { e.stopPropagation(); onBack() } }
const nav = s => `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`

/** A card replaces the list in the sheet. One primary action each. Messages are stubs: nothing is sent, nothing is saved. */
export function Card({ sel, item, ctx, onBack }) {
  const head = useRef(null), [note, setNote] = useState('')
  useEffect(() => { head.current?.focus() }, [sel.type, sel.id])
  const { shownHoods, now, bandName, placeOf } = ctx
  const stub = text => <><button type="button" className="btn btn-primary" onClick={() => setNote('זו הדגמה: לא נשלחה הודעה')}>{text}</button><p className="note" role="status">{note}</p></>
  let title, body, action
  if (sel.type === 'person' || sel.type === 'band') {
    const b = sel.type === 'band'
    title = b ? `להקה: ${item.name}` : personTitle(item)
    body = <>
      <p className="muted">{!item.self && <Demo />}{item.availableTonight && <Tonight mine={item.self} />}</p>
      <p>{levelLine(item)}</p>
      <p>{placeLine(item, shownHoods, { withTown: true })}</p>
      {b && <p>{item.members} חברים · חסר/ה: {item.lookingFor.join(', ')}</p>}
    </>
    action = item.self // my own Card: no message button; it lives on this device only
      ? <><p className="muted">הכרטיס שלך נשמר רק במכשיר הזה.</p>{ctx.onMyCard && <button type="button" className="btn btn-primary" onClick={ctx.onMyCard}>לכרטיס שלי</button>}</>
      : stub(b ? 'שלח/י הודעה ללהקה' : 'שלח/י הודעה')
  } else if (sel.type === 'show') {
    const p = placeOf(item.placeId)
    title = item.title
    body = <><p className="muted"><Demo /></p><p>{[bandName(item.bandId), describeWhen(item.startsAt, now)].filter(Boolean).join(' · ')}</p><p>{[p?.name, item.town].filter(Boolean).join(' · ')}</p></>
    action = <a className="btn btn-primary" href={nav(item)} target="_blank" rel="noopener noreferrer">ניווט</a>
  } else if (sel.type === 'place') {
    title = item.name
    body = <>
      <p className="muted">{item.demo && <Demo />}{isMusicPlace(item) && <span className="tag">מקום מוזיקה</span>}{item.categories.map(c => <span key={c} className="tag">{CAT[c]}</span>)}</p>
      <p>{[item.address, item.city].filter(Boolean).join(', ')}</p><p>{item.description}</p>
    </>
    action = item.url ? <a className="btn btn-primary" href={item.url} target="_blank" rel="noopener noreferrer">לאתר</a> : null
  } else return <AreaCard sel={sel} area={item} ctx={ctx} onBack={onBack} head={head} />
  return (
    <div className="card" onKeyDown={esc(onBack)}>
      <button type="button" className="btn back" onClick={onBack}>← חזרה לרשימה</button>
      <h2 ref={head} tabIndex={-1} className="card-title">{title}</h2>
      {body}{action}
    </div>
  )
}

function AreaCard({ area, ctx, onBack, head }) {
  const { limit, sentinel, more } = useIncremental(area.members.length, area.id)
  const title = area.level === 'hood' ? `${area.name}, ${area.town}` : area.town
  const empty = !area.people && !area.bands
  const members = [...area.members].sort((a, b) => (b.self ? 1 : 0) - (a.self ? 1 : 0) || (b.availableTonight ? 1 : 0) - (a.availableTonight ? 1 : 0) || a.name.localeCompare(b.name, 'he'))
  return (
    <div className="card" onKeyDown={esc(onBack)}>
      <button type="button" className="btn back" onClick={onBack}>← חזרה לרשימה</button>
      <h2 ref={head} tabIndex={-1} className="card-title">{title}</h2>
      <p className="muted"><span className="tag">אזור משוער</span>{!ctx.filtered && !empty && <span className="tag">{pillText(area).split(' · ').slice(1).join(' · ')}</span>}</p>
      {area.tonight > 0 && <p className="tonight-line">{area.tonight === 1 ? 'זמין/ה אחד/ת הערב' : `${area.tonight} זמינים הערב`}</p>}
      {instrumentNames(area) && <p className="muted">כלים מובילים: {instrumentNames(area)}</p>}
      {empty && (
        <>
          <p>{ctx.filtered ? 'אין התאמה באזור הזה' : 'אין עדיין נגנים'}</p>
          {!ctx.filtered && ctx.onStartCard && <button type="button" className="btn btn-primary" onClick={ctx.onStartCard}>להיות הראשון/ה באזור</button>}
        </>
      )}
      <ul className="rows">
        {members.slice(0, limit).map(m => (
          <li key={m.id} className="row static">
            <span className="row-title">{m.kind === 'band' ? `להקה: ${m.name}` : personTitle(m)}{!m.self && <Demo />}{m.availableTonight && <Tonight mine={m.self} />}</span>
            <span className="row-line">{levelLine(m)}</span>
            <span className="row-where">{placeLine(m, ctx.shownHoods)}</span>
          </li>
        ))}
      </ul>
      {more && <div ref={sentinel} className="sentinel" aria-hidden="true" />}
    </div>
  )
}
