import { useEffect, useState } from 'react'
import { summarize } from './scene.js'

/** Live frame times for the dev panel: the last 60 rendered frames. null while the map is idle (an idle map renders nothing). */
export function useFrameReadout(map) {
  const [r, setR] = useState(null)
  useEffect(() => {
    if (!map) return
    const buf = []
    let last = null, lastRender = 0
    const on = () => {
      const now = performance.now()
      if (last !== null && now - last < 250) { buf.push(now - last); if (buf.length > 60) buf.shift() }
      last = now; lastRender = now
    }
    map.on('render', on)
    const t = setInterval(() => {
      if (performance.now() - lastRender > 1500 || buf.length < 5) return setR(null)
      const s = summarize(buf), mean = buf.reduce((a, b) => a + b, 0) / buf.length
      setR({ median: s.median, p95: s.p95, fps: 1000 / mean })
    }, 500)
    return () => { map.off('render', on); clearInterval(t) }
  }, [map])
  return r
}
