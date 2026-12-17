import { useState } from 'react'
import { locate } from '../../shared/where.js'
import { locationAllowed } from './secure.js'

/** "המיקום שלי": off until tapped. One reading per tap, turned ON THE DEVICE into a neighbourhood (point-in-polygon against the
    shipped outlines), else a pilot town, else "outside". Only that area id leaves this function; the coordinates are dropped here,
    never stored and never sent. A page that is not https is "blocked" before asking. Problems are reported as a reason, so the page can offer the area picker. */
export function LocationButton({ onFound, onProblem }) {
  const [asking, setAsking] = useState(false)
  const ask = () => {
    if (!locationAllowed(location)) { onProblem('blocked'); return } // not https (a file, a chat app's viewer): do not even ask
    if (!navigator.geolocation) { onProblem('unsupported'); return }
    setAsking(true)
    navigator.geolocation.getCurrentPosition(
      p => { setAsking(false); const id = locate(p.coords.latitude, p.coords.longitude); if (id) onFound(id); else onProblem('outside') },
      err => { setAsking(false); onProblem(err.code !== 1 ? 'failed' : window.isSecureContext ? 'denied' : 'blocked') },
      { timeout: 10000, maximumAge: 60000 })
  }
  return <button type="button" className="btn-ctrl" disabled={asking} onClick={ask}>{asking ? 'מאתרים…' : 'המיקום שלי'}</button>
}
