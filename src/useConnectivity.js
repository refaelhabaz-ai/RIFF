import { useEffect, useState } from 'react'

/** "Are we offline?": the browser says so, or the map keeps failing to load tiles (4 errors within 10 s; cleared by the next tile
    that loads, or by the browser coming back online, since errors from while it was offline say nothing about now). */
export function useConnectivity(map) {
  const [online, setOnline] = useState(() => navigator.onLine !== false)
  const [tilesFailing, setTilesFailing] = useState(false)
  useEffect(() => {
    const on = () => { setOnline(true); setTilesFailing(false) }, off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  useEffect(() => {
    if (!map) return
    let errs = []
    const err = e => { if (!e.tile && !/tiles|\.pbf|\.mvt/.test(e.error?.url || '')) return; const t = Date.now(); errs = [...errs.filter(x => t - x < 10000), t]; if (errs.length >= 4) setTilesFailing(true) }
    const ok = e => { if (e.dataType === 'source' && e.tile) { errs = []; setTilesFailing(false) } }
    map.on('error', err); map.on('data', ok)
    return () => { map.off('error', err); map.off('data', ok) }
  }, [map])
  return !online || tilesFailing
}
