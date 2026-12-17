// The 3D scene as pure functions (selection, geometry, expressions, mode decision) so they can be unit tested.
export const SCENE = { pitch: 50, bearing: -16, buildingMinZoom: 13, buildingFullZoom: 14.5, towerMinZoom: 12, towerHeight: 43, towerColor: '#ff9c48' }
export const MAX_TOWERS = 12

/** A "music place": a stage or rehearsal room, or a demo place. Not a shop, not learning-only. No partnership is implied. */
export const isMusicPlace = p => !!p && (p.demo === true || p.categories?.some(c => c === 'stage' || c === 'practice')) && Number.isFinite(p.lat) && Number.isFinite(p.lon)

/** The nearest MAX_TOWERS music places to the camera centre [lon, lat]. */
export function towersOf(places, center) {
  const [lon, lat] = center
  const d2 = p => (p.lon - lon) ** 2 + (p.lat - lat) ** 2
  return places.filter(isMusicPlace).sort((a, b) => d2(a) - d2(b) || a.id.localeCompare(b.id)).slice(0, MAX_TOWERS)
}

/** GeoJSON for the towers: a point per place (halo) and an 8-sided footprint (~15 m across) for the extrusion. */
export function towerGeometry(places) {
  const points = { type: 'FeatureCollection', features: [] }, footprints = { type: 'FeatureCollection', features: [] }
  for (const { id, lon, lat } of places) {
    points.features.push({ type: 'Feature', properties: { id }, geometry: { type: 'Point', coordinates: [lon, lat] } })
    const ry = 0.000068, rx = ry / Math.cos(lat * Math.PI / 180)
    const ring = Array.from({ length: 8 }, (_, i) => { const a = 2 * Math.PI * i / 8; return [lon + Math.cos(a) * rx, lat + Math.sin(a) * ry] })
    ring.push(ring[0])
    footprints.features.push({ type: 'Feature', properties: { id }, geometry: { type: 'Polygon', coordinates: [ring] } })
  }
  return { points, footprints }
}

const measured = ['min', 170, ['max', 0, ['to-number', ['coalesce', ['get', 'render_height'], ['get', 'height'], 7], 7]]]
const baseOf = ['min', measured, ['max', 0, ['to-number', ['coalesce', ['get', 'render_min_height'], 0], 0]]]
/** Building height expression. Grows from 0 at z13 to full at z14.5; with reduced motion it is full from z13 (nothing grows in). */
export function risingBy(value, reduced) {
  return reduced
    ? ['step', ['zoom'], 0, SCENE.buildingMinZoom, value]
    : ['interpolate', ['linear'], ['zoom'], SCENE.buildingMinZoom, 0, SCENE.buildingFullZoom, value]
}
export const buildingHeight = reduced => risingBy(measured, reduced)
export const buildingBase = reduced => risingBy(baseOf, reduced)
export const towerHeight = reduced => reduced
  ? ['step', ['zoom'], 0, SCENE.towerMinZoom, SCENE.towerHeight]
  : ['interpolate', ['linear'], ['zoom'], SCENE.towerMinZoom, 0, 13.8, SCENE.towerHeight]

// ---- place pins ride on top of their towers (3D) ----
const mpp = (zoom, lat) => 78271.517 * Math.cos(lat * Math.PI / 180) / 2 ** zoom // metres per CSS pixel (512 px tiles)
export function towerHeightAt(zoom, reduced = false) {
  if (reduced) return zoom >= SCENE.towerMinZoom ? SCENE.towerHeight : 0
  return zoom <= SCENE.towerMinZoom ? 0 : zoom >= 13.8 ? SCENE.towerHeight : SCENE.towerHeight * (zoom - SCENE.towerMinZoom) / (13.8 - SCENE.towerMinZoom)
}
/** How many screen pixels a tower's top is above its base at this zoom (a height projected through the camera pitch). */
export const pinLiftPx = (zoom, lat = 31.24, reduced = false, pitch = SCENE.pitch) => towerHeightAt(zoom, reduced) * Math.cos(pitch * Math.PI / 180) / mpp(zoom, lat)
/** `icon-offset` for the places layer in 3D: music places (feature property music = 1) lift their pin to the tower top; other places stay put. */
export function pinOffset(lat = 31.24, reduced = false) {
  const zooms = reduced ? [11.9, 12] : []
  for (let z = 12; z <= 18; z += 0.5) zooms.push(z)
  const stops = zooms.flatMap(z => [z, ['case', ['==', ['get', 'music'], 1], ['literal', [0, -Math.round(pinLiftPx(z, lat, reduced) * 10) / 10]], ['literal', [0, 0]]]])
  return ['interpolate', ['linear'], ['zoom'], ...stops]
}

// ---- mode decision ----
export const WEAK_GPU = /swiftshader|llvmpipe|software|basic render|microsoft basic/i
/** Weak device = a software renderer, or at most 2 GB of memory (where the browser reports it). */
export const isWeakDevice = ({ renderer = '', deviceMemory } = {}) => WEAK_GPU.test(renderer) || (typeof deviceMemory === 'number' && deviceMemory <= 2)

/** Initial mode. A forced ?scene wins, then the user's stored choice, then the weak-device check; otherwise 3D and measure. */
export function chooseInitialMode({ param = null, stored = null, weak = false } = {}) {
  if (param === '3d') return { mode: '3d', measure: false }
  if (param === 'flat') return { mode: 'flat', measure: false }
  if (param === 'measure') return { mode: '3d', measure: true }
  if (stored === '3d' || stored === 'flat') return { mode: stored, measure: false }
  return weak ? { mode: 'flat', measure: false } : { mode: '3d', measure: true }
}

// ---- frame meter (pure part) ----
export const FALLBACK = { p95Ms: 33, frames: 90, minFrames: 40, skip: 8, maxGapMs: 250, windowMs: 20000 }
export function percentile(values, p) {
  if (!values.length) return 0
  const s = [...values].sort((a, b) => a - b)
  return s[Math.min(s.length - 1, Math.ceil(p / 100 * s.length) - 1)]
}
export const summarize = frames => ({ n: frames.length, median: percentile(frames, 50), p95: percentile(frames, 95) })
/** True when enough frames were seen and their p95 is above the limit. Not enough frames means no decision (false). */
export const shouldFallBack = (frames, o = FALLBACK) => frames.length >= o.minFrames && percentile(frames, 95) > o.p95Ms

/** Collects deltas between consecutive render events (the caller repaints the idle map in a loop). Idle gaps (> maxGapMs) are not frames and are ignored; the first `skip` are warm-up. */
export function createFrameMeter({ fakeSlow = 0, o = FALLBACK } = {}) {
  let last = null, seen = 0
  const frames = []
  return {
    frames,
    push(now) {
      const dt = last === null ? null : now - last
      last = now
      if (dt === null || dt > o.maxGapMs) return false
      if (++seen <= o.skip) return false
      frames.push(dt + fakeSlow)
      return frames.length >= o.frames
    },
  }
}
