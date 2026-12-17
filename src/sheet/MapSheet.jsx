import { useEffect, useRef, useState } from 'react'
import { snapSizes, nearestSnap, stepSnap, cycleSnap, SNAP_LABEL } from './snap.js'

/** The bottom sheet: a header that can be dragged (grip button, summary) and a body that scrolls. Three snaps. The body is `inert` at
    peek, so the hidden list is never reachable by keyboard or screen reader. The grip is a real button with a state. */
export function MapSheet({ containerH, snap, onSnap, header, children }) {
  const el = useRef(null), grip = useRef(null), start = useRef(null), moved = useRef(false)
  const [drag, setDrag] = useState(null)
  const sizes = snapSizes(containerH), h = drag ?? sizes[snap]
  useEffect(() => { el.current?.parentElement?.style.setProperty('--sheet-h', `${h}px`) }, [h])

  const down = e => {
    if (e.button > 0) return
    start.current = { y: e.clientY, h, last: [{ y: e.clientY, t: e.timeStamp }] }; moved.current = false
    const move = ev => {
      const s = start.current; if (!s) return
      if (Math.abs(ev.clientY - s.y) > 6) moved.current = true
      if (!moved.current) return
      s.last = [...s.last.slice(-3), { y: ev.clientY, t: ev.timeStamp }]
      setDrag(Math.min(sizes.full, Math.max(sizes.peek, s.h + s.y - ev.clientY)))
    }
    const up = ev => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      const s = start.current; start.current = null
      if (s && moved.current) {
        const a = s.last[0], b = s.last[s.last.length - 1], v = b.t > a.t ? ((a.y - b.y) / (b.t - a.t)) * 1000 : 0
        onSnap(nearestSnap(sizes, Math.min(sizes.full, Math.max(sizes.peek, s.h + s.y - ev.clientY)), v))
      }
      setDrag(null)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }
  const key = e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); onSnap(stepSnap(snap, e.key === 'ArrowUp' ? 1 : -1)) }
    else if (e.key === 'Escape' && snap !== 'peek') { onSnap('peek'); grip.current?.focus() } // the body goes inert: keep focus somewhere real
  }
  return (
    <section ref={el} className="sheet" data-snap={snap} data-dragging={drag !== null ? '' : undefined} style={{ height: h }} aria-label="חלונית הגילוי" onKeyDown={key}>
      <div className="sheet-head" onPointerDown={down}>
        <button ref={grip} type="button" className="sheet-grip" aria-expanded={snap !== 'peek'} aria-controls="sheet-body" aria-label={`גודל החלונית: ${SNAP_LABEL[snap]}. לחצו או גררו כדי לשנות`}
          onClick={() => { if (!moved.current) onSnap(cycleSnap(snap)) }}><span aria-hidden="true" /></button>
        {header}
      </div>
      <div id="sheet-body" className="sheet-body" inert={snap === 'peek'}>{children}</div>
    </section>
  )
}
