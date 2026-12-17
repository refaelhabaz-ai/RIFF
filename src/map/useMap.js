import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import { HOME_VIEW, STYLE_URL, transformRequest, ensureRtlPlugin } from '../mapConfig.js'
import { transformBaseStyle } from './labels.js'
import { addIcons } from './icons.js'
import { addAreaGround, addTopLayers } from './layers.js'
import { addSceneLayers } from './sceneLayers.js'
import { reducedMotion } from '../motion.js'

const STYLE_TIMEOUT_MS = 8000
// MapLibre's own accessible names, in Hebrew.
const HE_LOCALE = { 'Map.Title': 'מפה', 'AttributionControl.ToggleAttribution': 'הצגת ייחוס המפה', 'AttributionControl.MapFeedback': 'משוב על המפה' }
/** The compact attribution starts collapsed (the (i) button stays visible and opens it): expanded it covers the controls on short screens. */
const collapseAttribution = m => m.getContainer().querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show')

/** Creates the map and reports 'loading' | 'ready' | 'failed'. A tile error never replaces a loaded map; only the style failing (or WebGL dying) does. */
export function useMap({ initialMode }) {
  const box = useRef(null)
  const [map, setMap] = useState(null)
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  const modeRef = useRef(initialMode)

  useEffect(() => {
    let m, timer, loaded = false
    const fail = () => { clearTimeout(timer); setMap(null); setStatus('failed') }
    setStatus('loading')
    ensureRtlPlugin()
    try {
      m = new maplibregl.Map({
        container: box.current, transformRequest,
        center: HOME_VIEW.center, zoom: HOME_VIEW.zoom, minZoom: 7.5, maxZoom: 17.5, maxPitch: 60,
        pitch: modeRef.current === '3d' ? 50 : 0, bearing: modeRef.current === '3d' ? -16 : 0,
        maxBounds: [[33.9, 30.4], [35.7, 32.1]], dragRotate: false, pitchWithRotate: false, validateStyle: false,
        attributionControl: { compact: true }, locale: HE_LOCALE, pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      })
    } catch { fail(); return }
    m.setStyle(STYLE_URL, { transformStyle: (_prev, next) => transformBaseStyle(next) })
    m.touchZoomRotate.disableRotation(); m.touchPitch.disable(); m.keyboard.disableRotation()
    timer = setTimeout(() => { if (!loaded) fail() }, STYLE_TIMEOUT_MS)
    m.on('error', e => { if (!loaded && /\/styles\/positron/.test(e.error?.url || '')) fail() })
    m.on('webglcontextlost', fail)
    m.on('load', () => {
      loaded = true; clearTimeout(timer)
      addIcons(m); addAreaGround(m); addSceneLayers(m, reducedMotion()); addTopLayers(m)
      collapseAttribution(m); requestAnimationFrame(() => collapseAttribution(m))
      setMap(m); setStatus('ready')
    })
    return () => { clearTimeout(timer); m.remove(); setMap(null) }
  }, [attempt])

  return { box, map, status, retry: () => setAttempt(a => a + 1) }
}
