import { useEffect, useRef } from 'react'
import { glyph, G } from '../instrumentGlyphs.js'

/** The map's own instrument glyph, drawn on a small canvas (decorative: the name is always written next to it). */
export function InstrumentIcon({ name, size = 28 }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current; if (!c) return
    const r = window.devicePixelRatio || 1, ctx = c.getContext('2d'); if (!ctx) return
    c.width = c.height = Math.round(size * r)
    ctx.setTransform(r * size / G, 0, 0, r * size / G, 0, 0); ctx.clearRect(0, 0, G, G)
    glyph(ctx, name, 0, 0, getComputedStyle(c).color || '#22201c')
  }, [name, size])
  return <canvas ref={ref} className="inst-icon" style={{ width: size, height: size }} aria-hidden="true" />
}
