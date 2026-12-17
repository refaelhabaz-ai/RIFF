import { useEffect, useRef, useState } from 'react'
import { chooseInitialMode, isWeakDevice, shouldFallBack, createFrameMeter, summarize, FALLBACK } from './scene.js'
import { applyMode, applyMotion, updateTowers, resetTowers } from './sceneLayers.js'
import { reducedMotion, reducedMotionQuery } from '../motion.js'

const KEY = 'riff-scene'
function gpuRenderer() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl')
    const ext = gl?.getExtension('WEBGL_debug_renderer_info')
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''
  } catch { return '' }
}
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } }

/** Decided once, before the map exists: { mode: '3d' | 'flat', measure: boolean }. */
export const initialScene = param => chooseInitialMode({ param, stored: read(), weak: isWeakDevice({ renderer: gpuRenderer(), deviceMemory: navigator.deviceMemory }) })

/** 3D on by default; falls back to flat when frames are slow (measured once, after load); a manual choice always wins and is remembered. */
export function useScene({ map, places, initial, fakeSlow }) {
  const [mode, setModeState] = useState(initial.mode)
  const [notice, setNotice] = useState(false)
  const [meterStats, setMeterStats] = useState(null)
  const measuring = useRef(initial.measure)
  const first = useRef(true)

  const setMode = (m, { persist = true } = {}) => {
    measuring.current = false
    if (persist) try { localStorage.setItem(KEY, m) } catch { /* private mode */ }
    setNotice(false); setModeState(m)
  }

  // apply the mode to the map (the first time without animation; later with it, unless reduced motion)
  useEffect(() => {
    if (!map) return
    applyMode(map, mode, { animate: !first.current && !reducedMotion() }); first.current = false
  }, [map, mode])

  // towers follow the camera centre; heights follow the reduced-motion setting
  useEffect(() => {
    if (!map) return
    resetTowers(); updateTowers(map, places)
    const move = () => updateTowers(map, places)
    map.on('moveend', move)
    const q = reducedMotionQuery(), onQ = () => applyMotion(map, q.matches)
    q.addEventListener('change', onQ)
    return () => { map.off('moveend', move); q.removeEventListener('change', onQ) }
  }, [map, places])

  // Measure frame time once, when the map is loaded and idle: repaint the initial view for 90 frames and time them.
  // The camera is not moved. (Passively watching renders does not work: an idle map renders nothing.)
  useEffect(() => {
    if (!map || !measuring.current) return
    const meter = createFrameMeter({ fakeSlow })
    let timer
    const decide = () => {
      map.off('render', onRender); clearTimeout(timer)
      if (!measuring.current) return
      measuring.current = false
      setMeterStats(summarize(meter.frames))
      if (shouldFallBack(meter.frames)) { setModeState('flat'); setNotice(true) }
    }
    const onRender = () => { if (meter.push(performance.now())) decide(); else map.triggerRepaint() }
    const start = () => { if (!measuring.current) return; map.on('render', onRender); map.triggerRepaint(); timer = setTimeout(decide, FALLBACK.windowMs) }
    if (map.loaded() && !map.isMoving()) start(); else map.once('idle', start)
    return () => { map.off('render', onRender); map.off('idle', start); clearTimeout(timer) }
  }, [map, fakeSlow])

  return { mode, setMode, notice, dismissNotice: () => setNotice(false), meterStats, frames: FALLBACK.frames }
}
