// Marker icons drawn on a canvas and registered with map.addImage (no image files).
import { pillText, pillKey } from '../../shared/groups.js'
import { glyph, G } from '../instrumentGlyphs.js'

const RATIO = 2
const C = { tx: '#22201c', white: '#fff', shop: '#6b625a', practice: '#2d6a9f', stage: '#7a3d8f', learn: '#9a6b00', community: '#1f7a6b', tan: '#a07a3f', red: '#cf3818', mine: '#b92f12' }

function draw(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(w * RATIO); c.height = Math.ceil(h * RATIO)
  const ctx = c.getContext('2d')
  ctx.scale(RATIO, RATIO); paint(ctx, w, h)
  return ctx.getImageData(0, 0, c.width, c.height)
}
const diamond = (ctx, s) => { ctx.beginPath(); ctx.moveTo(s / 2, 3); ctx.lineTo(s - 3, s / 2); ctx.lineTo(s / 2, s - 3); ctx.lineTo(3, s / 2); ctx.closePath(); ctx.fillStyle = C.tx; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.white; ctx.stroke() }
const pin = color => (ctx, s) => {
  const cx = s / 2, r = 10, top = 3
  ctx.beginPath(); ctx.arc(cx, top + r, r, Math.PI * 0.82, Math.PI * 0.18, false); ctx.lineTo(cx, s - 2); ctx.closePath()
  ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.white; ctx.stroke()
  ctx.beginPath(); ctx.arc(cx, top + r, 3.5, 0, 7); ctx.fillStyle = C.white; ctx.fill()
}
const STATIC = { show: [26, diamond], 'pin-shop': [28, pin(C.shop)], 'pin-practice': [28, pin(C.practice)], 'pin-stage': [28, pin(C.stage)], 'pin-learn': [28, pin(C.learn)], 'pin-community': [28, pin(C.community)] }
export function addIcons(map) {
  for (const [name, [size, paint]] of Object.entries(STATIC)) if (!map.hasImage(name)) map.addImage(name, draw(size, size, paint), { pixelRatio: RATIO })
}

// ---- area pills: "שכונה א · 5 נגנים" + at most 2 instrument icons (+ a small red dot when someone is available tonight; the same dot in 3D and flat) ----
// The selected area's pill is inverted (dark, white text). The user's own area ("המיקום שלי" / the picker) gets a thick red-brown
// outline and starts with the words "האזור שלי". Nothing else on the map marks a selection, "my area" or "tonight".
const maxPillW = () => Math.min(window.innerWidth || 480, 480) - 40
const PILL_H = 30, FONT = '700 13px Heebo, system-ui, sans-serif'
function pillImage(area, { selected = false, filtered = false, mine = false } = {}) {
  const text = pillText(area, filtered, mine), dot = area.tonight > 0
  const m = document.createElement('canvas').getContext('2d'); m.font = FONT
  const textW = Math.ceil(m.measureText(text).width), width = n => 12 + textW + (n ? 8 + n * (G + 4) : 0) + (dot ? 18 : 0) + 12
  // narrow screens: a pill never gets wider than the screen allows; the icons go first (the names are in the list), text and dot stay
  let icons = area.instruments
  while (icons.length && width(icons.length) > maxPillW()) icons = icons.slice(0, -1)
  const w = width(icons.length)
  return { w, data: draw(w, PILL_H, (ctx, W, H) => {
    ctx.beginPath(); ctx.roundRect(1.5, 1.5, W - 3, H - 3, (H - 3) / 2); ctx.fillStyle = selected ? C.tx : 'rgba(255,255,255,.96)'; ctx.fill(); ctx.lineWidth = mine && !selected ? 3 : 1.5; ctx.strokeStyle = selected ? C.tx : mine ? C.mine : C.tan; ctx.stroke()
    const ink = selected ? C.white : C.tx
    ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.font = FONT; ctx.fillStyle = ink
    let x = W - 12
    ctx.fillText(text, x, H / 2 + 1); x -= textW + 8
    for (const name of icons) { glyph(ctx, name, x - G, (H - G) / 2, ink); x -= G + 4 }
    if (dot) { ctx.beginPath(); ctx.arc(14, H / 2, 4.5, 0, 7); ctx.fillStyle = C.red; ctx.fill() }
  }) }
}
let pillKeys = new Set()
/** Makes sure every area has its pill image, and drops the images of areas that are gone. Waits for the web font first. */
export async function ensurePills(map, areas, opts = {}) {
  try { await document.fonts.load(FONT, 'אבג') } catch { /* fall back to the system font */ }
  const o = a => ({ selected: a.id === opts.selectedId, filtered: !!opts.filtered, mine: a.id === opts.mineId })
  const want = new Set(areas.map(a => pillKey(a, o(a))))
  for (const a of areas) { const k = pillKey(a, o(a)); if (!map.hasImage(k)) map.addImage(k, pillImage(a, o(a)).data, { pixelRatio: RATIO }) }
  for (const k of pillKeys) if (!want.has(k) && map.hasImage(k)) map.removeImage(k)
  pillKeys = want
}
