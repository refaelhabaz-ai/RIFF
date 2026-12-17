import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

export const ORIGIN = 'https://tiles.openfreemap.org'
/** Town view: Beer Sheva, the default town. */
export const HOME_VIEW = { center: [34.7925, 31.2457], zoom: 11.5 }

// Standalone build: tiles straight from OpenFreeMap. Served build: through our own /api/map proxy (cached, no third-party requests).
export const STYLE_URL = __STANDALONE__ ? `${ORIGIN}/styles/positron` : `${location.origin}/api/map/styles/positron`
export const transformRequest = __STANDALONE__
  ? undefined
  : url => (url.startsWith(ORIGIN) ? { url: location.origin + '/api/map' + url.slice(ORIGIN.length) } : { url })

let rtlReady
/** Registers the RTL text plugin once, so Hebrew labels shape correctly. The plugin is served from our own origin. */
export function ensureRtlPlugin() {
  rtlReady ??= (async () => {
    if (maplibregl.getRTLTextPluginStatus() !== 'unavailable') return
    let url = `${location.origin}/maplibre/rtl-text.js`
    if (__STANDALONE__) {
      const { default: src } = await import('../public/maplibre/rtl-text.js?raw')
      // A blob: URL is refused by the worker when the page runs from file:// (opaque origin); a data: URL works.
      url = 'data:text/javascript;base64,' + btoa(unescape(encodeURIComponent(src)))
    }
    await maplibregl.setRTLTextPlugin(url, false)
  })().catch(e => { console.error("rtl plugin failed:", e?.message || e) })
  return rtlReady
}
