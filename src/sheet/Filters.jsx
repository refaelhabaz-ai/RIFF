import { useEffect, useRef, useState } from 'react'
import { AreaPicker } from './AreaPicker.jsx'
import { myArea } from '../../shared/where.js'
import { CHIPS, INSTRUMENT_LIST, chipEnabled, hasFilter, NO_FILTER } from '../listing.js'

/** Area, instrument and show-type chips. Filters never hide anchors (places, shows) and the chips that cannot match anything are disabled. */
/** Which ends of the chip row have more chips hidden past them (RTL: scrollLeft runs 0 -> negative). Drives the edge fades. */
function useEdges() {
  const ref = useRef(null), [edges, setEdges] = useState({ start: false, end: false })
  useEffect(() => {
    const el = ref.current; if (!el) return
    const check = () => { const x = Math.abs(el.scrollLeft), max = el.scrollWidth - el.clientWidth; setEdges({ start: x > 2, end: x < max - 2 }) }
    check(); el.addEventListener('scroll', check, { passive: true })
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null; ro?.observe(el)
    return () => { el.removeEventListener('scroll', check); ro?.disconnect() }
  }, [])
  return [ref, edges]
}

/** Touch and mouse do not leave a focus ring on the filters; the keyboard does (a real focus ring). Set once for the page. */
let modality = false
function trackModality() {
  if (modality || typeof document === 'undefined') return
  modality = true
  const root = document.documentElement
  addEventListener('pointerdown', () => { root.dataset.pointer = '' }, true)
  addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey) delete root.dataset.pointer }, true)
}

/** One row: the area chip ("רמות, באר שבע ▾", opens the town/neighbourhood choice), the instrument chip, then the show-type chips. */
export function Filters({ filters, onChange, areaId, onArea, areaOpen, onAreaOpen, data }) {
  const [row, edges] = useEdges(), chipRef = useRef(null)
  useEffect(trackModality, [])
  const me = myArea(areaId), areaLabel = me.level === 'hood' ? `${me.name}, ${me.town}` : me.town
  const done = () => { onAreaOpen(false); requestAnimationFrame(() => chipRef.current?.focus()) }
  return (
    <div className="filters">
      <div ref={row} className="chips" role="group" aria-label="אזור וסינון" data-more-start={edges.start ? '' : undefined} data-more-end={edges.end ? '' : undefined}>
        <button ref={chipRef} id="area-chip" type="button" className="chip chip-pick" aria-expanded={areaOpen} aria-controls="area-panel" onClick={() => onAreaOpen(!areaOpen)}>
          <span className="sr-only">האזור שלי: </span>{areaLabel}<span aria-hidden="true" className="caret">▾</span>
        </button>
        <label className="chip chip-pick chip-select" data-on={filters.instrument ? '' : undefined}>
          <span aria-hidden="true">{filters.instrument || 'כלי נגינה'}<span className="caret">▾</span></span>
          <select id="instrument" aria-label="אני מנגן/ת על…" value={filters.instrument} onChange={e => onChange({ ...filters, instrument: e.target.value })}>
            <option value="">כל הכלים</option>
            {INSTRUMENT_LIST.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
        </label>
        {CHIPS.map(([id, label]) => {
          const on = filters.chip === id, ok = chipEnabled(id, data)
          return <button key={id} type="button" className="chip" aria-pressed={on} disabled={!ok} onClick={() => onChange({ ...filters, chip: id })}>{label}</button>
        })}
      </div>
      {areaOpen && <AreaPicker areaId={areaId} onArea={onArea} onDone={done} />}
      {hasFilter(filters) && <button type="button" className="link" onClick={() => onChange(NO_FILTER)}>ניקוי הסינון</button>}
    </div>
  )
}
