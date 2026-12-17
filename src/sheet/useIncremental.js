import { useEffect, useRef, useState } from 'react'

/** Renders long lists in steps: `limit` grows by `step` whenever the sentinel scrolls into view. There is no cap, only a first screenful. */
export function useIncremental(total, resetKey, step = 50) {
  const [limit, setLimit] = useState(step), sentinel = useRef(null)
  useEffect(() => { setLimit(step) }, [resetKey, step])
  useEffect(() => {
    const el = sentinel.current
    if (!el || limit >= total || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) setLimit(l => l + step) }, { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [limit, total, step])
  return { limit, sentinel, more: limit < total }
}
