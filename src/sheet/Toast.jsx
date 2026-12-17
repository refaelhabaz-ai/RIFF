import { useEffect, useRef } from 'react'

const SHOW_MS = 5000

/** A short line in a thin strip at the top of the map (role=status); it wraps to two lines on a narrow screen or a large font
    instead of clipping. It hides after ~5 s, also when it carries a link (the area picker stays in the sheet); while focus is inside it, it waits. */
export function Toast({ toast, onClose }) {
  const box = useRef(null)
  useEffect(() => {
    if (!toast) return
    let t
    const tick = () => { if (box.current?.contains(document.activeElement)) t = setTimeout(tick, 1000); else onClose() }
    t = setTimeout(tick, SHOW_MS)
    return () => clearTimeout(t)
  }, [toast, onClose])
  useEffect(() => { if (toast?.focus) box.current?.querySelector('.toast-link')?.focus() }, [toast]) // the payoff hands focus to its link
  return (
    <div className="toast" role="status" ref={box} hidden={!toast}>
      {toast && <>
        <p>{toast.text}</p>
        {toast.action && <button type="button" className="toast-link" onClick={toast.action.run}>{toast.action.label}</button>}
        <button type="button" className="toast-x" aria-label="סגירת ההודעה" onClick={onClose}>✕</button>
      </>}
    </div>
  )
}
