import { useEffect, useRef, useState } from 'react'
import '../controls.css'
import './map.css'
import { useMap } from './useMap.js'
import { useScene, initialScene } from './useScene.js'
import { setAreas, setAnchors, hitAt } from './layers.js'
import { SceneToggle } from './SceneToggle.jsx'

/** The map: loading / failed states, the control column (3D toggle + whatever `controls` adds), the caption and the fall-back notice.
    dataset = { places, shows } (anchors); groups = { areas } from groupAreas(); `selectedId` = the area whose pill is drawn inverted;
    `filtered` = a filter is on (empty towns then say "אין התאמה"); `onHit({ type, id } | null)` = what a tap landed on.
    `children({ scene, map })` renders overlays (sheet, dev panel). */
export function MapView({ dataset, groups, selectedId = null, mineId = null, filtered = false, onHit, onMap, controls, params, children }) {
  const [initial] = useState(() => initialScene(params.scene))
  const { box, map, status, retry } = useMap({ initialMode: initial.mode })
  const scene = useScene({ map, places: dataset.places, initial, fakeSlow: params.fakeSlow })
  const hit = useRef(onHit); hit.current = onHit

  useEffect(() => { if (map) setAnchors(map, dataset) }, [map, dataset])
  useEffect(() => { if (map) setAreas(map, groups.areas, { selectedId, filtered, mineId }) }, [map, groups, selectedId, filtered, mineId])
  useEffect(() => {
    if (!map) return
    const tap = e => hit.current?.(hitAt(map, e.point))
    map.on('click', tap)
    return () => map.off('click', tap)
  }, [map])
  useEffect(() => { onMap?.(map) }, [map, onMap])
  useEffect(() => { if (params.dev) window.__riffMap = map }, [map, params.dev])

  return (
    <div className="map" data-status={status} data-scene={scene.mode} data-measured={scene.meterStats ? scene.meterStats.n : ''} data-notice={scene.notice ? '' : undefined}>
      <div ref={box} className="map-canvas" role="region" aria-label="מפה" tabIndex={-1} />
      {status === 'loading' && <p className="map-status" role="status">טוענים מפה…</p>}
      {status === 'failed' && (
        <div className="map-error" role="alert">
          <p><strong>המפה לא נטענה</strong></p>
          <p className="muted">הרשימה למטה ממשיכה לעבוד</p>
          <button type="button" className="btn" onClick={retry}>ניסיון חוזר</button>
        </div>
      )}
      {status === 'ready' && <p className="map-caption">אזורים משוערים, לא גבולות רשמיים</p>}
      {status !== 'loading' && <div className="map-ctrl">{status === 'ready' && <SceneToggle mode={scene.mode} onChange={scene.setMode} />}{controls}</div>}
      {scene.notice && (
        <p className="map-notice" role="status">
          <span>עברנו למפה שטוחה כדי שהמפה תזוז חלק</span>
          <button type="button" className="btn-x" onClick={scene.dismissNotice} aria-label="סגירת ההודעה">✕</button>
        </p>
      )}
      {children?.({ scene, map, status })}
    </div>
  )
}
