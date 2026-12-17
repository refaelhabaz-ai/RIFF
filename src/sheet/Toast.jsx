import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const SHOW_MS = 5000

/** One short line in a thin strip at the top of the map (role=status). It hides after ~5 s, also when it carries a link (the
    area picker stays in the sheet); while focus is inside it, it waits. The ✕ is shown only when the line leaves room for it. */
export function Toast({ toast, onClose }) {
  const box = useRef(null), [roomForX, setRoomForX] = useState(true)
  useEffect(() => {
    if (!toast) return
    let t
    const tick = () => { if (box.current?.contains(document.activeElement)) t = setTimeout(tick, 1000); else onClose() }
    t = setTimeout(tick, SHOW_MS)
    return () => clearTimeout(t)
  }, [toast, onClose])
  useLayoutEffect(() => { // measure with the ✕, then keep it only if the text still fits on its one line
    if (!toast) return
    setRoomForX(true)
  }, [toast])
  useLayoutEffect(() => {
    const p = box.current?.querySelector('p')
    if (toast && roomForX && p && p.scrollWidth > p.clientWidth + 1) setRoomForX(false)
  })
  return (
    <div className="toast" role="status" ref={box} hidden={!toast}>
      {toast && <>
        <p>{toast.text}</p>
        {toast.action && <button type="button" className="toast-link" onClick={toast.action.run}>{toast.action.label}</button>}
        {roomForX && <button type="button" className="toast-x" aria-label="סגירת ההודעה" onClick={onClose}>✕</button>}
      </>}
    </div>
  )
}
