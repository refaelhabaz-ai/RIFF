import { SCENE, buildingHeight, buildingBase, towerHeight, towersOf, towerGeometry, pinOffset } from './scene.js'
import { reducedMotion } from '../motion.js'

const EMPTY = { type: 'FeatureCollection', features: [] }

/** Adds the (initially hidden) 3D layers under the base map's labels: raised buildings, music-place towers and their halos. */
export function addSceneLayers(map, reduced) {
  const layers = map.getStyle().layers
  const before = layers.find(l => l.type === 'symbol')?.id
  const base = layers.find(l => l['source-layer'] === 'building' && l.type === 'fill')
  if (base) map.addLayer({
    id: 'riff-buildings', type: 'fill-extrusion', source: base.source, 'source-layer': 'building', minzoom: SCENE.buildingMinZoom, layout: { visibility: 'none' },
    paint: { 'fill-extrusion-color': '#d9d2c8', 'fill-extrusion-opacity': 0.85, 'fill-extrusion-vertical-gradient': true, 'fill-extrusion-base': buildingBase(reduced), 'fill-extrusion-height': buildingHeight(reduced) },
  }, before)
  map.addSource('riff-towers', { type: 'geojson', data: EMPTY })
  map.addSource('riff-tower-points', { type: 'geojson', data: EMPTY })
  map.addLayer({ id: 'riff-tower-halo', type: 'circle', source: 'riff-tower-points', minzoom: 11.8, layout: { visibility: 'none' },
    paint: { 'circle-color': '#ffc76b', 'circle-opacity': 0.38, 'circle-blur': 0.7, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 9, 15, 44], 'circle-pitch-alignment': 'map', 'circle-pitch-scale': 'map' } }, before)
  map.addLayer({ id: 'riff-tower', type: 'fill-extrusion', source: 'riff-towers', minzoom: SCENE.towerMinZoom, layout: { visibility: 'none' },
    paint: { 'fill-extrusion-color': SCENE.towerColor, 'fill-extrusion-opacity': 0.96, 'fill-extrusion-vertical-gradient': true, 'fill-extrusion-base': 0, 'fill-extrusion-height': towerHeight(reduced) } }, before)
}

const SCENE_LAYERS = ['riff-buildings', 'riff-tower-halo', 'riff-tower']
export function applyMode(map, mode, { animate = false } = {}) {
  const on = mode === '3d'
  for (const id of SCENE_LAYERS) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none')
  // 3D: only the place pins change (they ride up to the top of their towers). Areas look exactly the same in 3D and flat.
  if (map.getLayer('places')) map.setLayoutProperty('places', 'icon-offset', on ? pinOffset(31.24, reducedMotion()) : [0, 0])
  const cam = { pitch: on ? SCENE.pitch : 0, bearing: on ? SCENE.bearing : 0 }
  if (animate) map.easeTo({ ...cam, duration: 600 }); else map.jumpTo(cam)
}

/** Reduced motion changes how heights are expressed (full from z13, no grow-in). */
export function applyMotion(map, reduced) {
  if (map.getLayer('riff-buildings')) { map.setPaintProperty('riff-buildings', 'fill-extrusion-height', buildingHeight(reduced)); map.setPaintProperty('riff-buildings', 'fill-extrusion-base', buildingBase(reduced)) }
  if (map.getLayer('riff-tower')) map.setPaintProperty('riff-tower', 'fill-extrusion-height', towerHeight(reduced))
  if (map.getLayer('places') && map.getLayoutProperty('riff-tower', 'visibility') === 'visible') map.setLayoutProperty('places', 'icon-offset', pinOffset(31.24, reduced))
}

let lastSig = ''
/** (Re)selects the nearest music places to the camera centre and feeds the tower sources. */
export function updateTowers(map, places) {
  const c = map.getCenter(), chosen = towersOf(places, [c.lng, c.lat]), sig = chosen.map(p => p.id).join()
  if (sig === lastSig) return
  lastSig = sig
  const { points, footprints } = towerGeometry(chosen)
  map.getSource('riff-tower-points')?.setData(points); map.getSource('riff-towers')?.setData(footprints)
}
export const resetTowers = () => { lastSig = '' }
