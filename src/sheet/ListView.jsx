import { useState } from 'react'
import { Row } from './Rows.jsx'
import { useIncremental } from './useIncremental.js'
import { hasFilter, NO_FILTER } from '../listing.js'

/** The list: the accessible twin of the map. Sections in the spec's order; the sparse states carry their calls to action ("להיות הראשון/ה באזור" opens the Card; invites are stubs: nothing is sent). */
export function ListView({ listing, ctx, filters, onFilters, town, onTown, hidden }) {
  const { sections, rowCount, state } = listing, { shownHoods, now, filtered, onOpen, bandName } = ctx
  const { limit, sentinel, more } = useIncremental(rowCount, `${town}|${filters.chip}|${filters.instrument}|${ctx.points}`)
  const [note, setNote] = useState('')
  let budget = limit
  const shown = sections.map(s => { const rows = s.rows.slice(0, Math.max(0, budget)); budget -= rows.length; return { ...s, rows } }).filter(s => s.rows.length)
  const people = sections.filter(s => ['missing', 'musicians', 'far'].includes(s.id)).reduce((n, s) => n + s.rows.length, 0)
  const nearest = sections.find(s => s.id === 'closest')?.rows[0]
  const invite = async () => {
    try { await navigator.clipboard?.writeText(location.href); setNote('הקישור הועתק. זו הדגמה: לא נשלח דבר') } catch { setNote('זו הדגמה: לא נשלח דבר') }
  }
  return (
    <div className="list" hidden={hidden}>
      <h2 id="list-heading" tabIndex={-1} className="list-heading">רשימה</h2>
      {state === 'zero' && (
        <div className="cta">
          <p className="cta-msg">עוד אין נגנים ב{town}</p>
          {ctx.onStartCard && <button type="button" className="btn btn-primary" onClick={ctx.onStartCard}>להיות הראשון/ה באזור</button>}
          {nearest && <button type="button" className="btn" onClick={() => onTown(nearest.item.town)}>לראות נגנים באזור קרוב</button>}
        </div>
      )}
      {state === 'noMatch' && (
        <div className="cta">
          <p className="cta-msg">אין התאמה ב{town}</p>
          <p className="muted">{listing.nearestMatch ? `ההתאמה הקרובה: ${listing.nearestMatch.name} ב${listing.nearestMatch.town}` : 'אין התאמה בכל האזור'}</p>
          {hasFilter(filters) && <button type="button" className="btn" onClick={() => onFilters(NO_FILTER)}>ניקוי הסינון</button>}
        </div>
      )}
      {state === 'shows' && !sections.some(s => s.id === 'shows') && <p className="cta-msg">אין הופעות השבוע ב{town}</p>}
      <p className="note" role="status">{note}</p>
      {shown.map(s => (
        <section key={s.id} aria-labelledby={`h-${s.id}`}>
          <h3 id={`h-${s.id}`} className="list-section">{s.title}</h3>
          <ul className="rows">{s.rows.map(r => <Row key={r.key} r={r} shownHoods={shownHoods} now={now} filtered={filtered} onOpen={onOpen} bandName={bandName} />)}</ul>
        </section>
      ))}
      {more && <div ref={sentinel} className="sentinel" aria-hidden="true" />}
      {state === 'normal' && people > 0 && people <= 8 && !hasFilter(filters) && (
        <button type="button" className="btn invite" onClick={invite}>מכירים עוד נגנים ב{town}? להזמין</button>
      )}
    </div>
  )
}
