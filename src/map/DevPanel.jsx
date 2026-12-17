import { POINTS } from '../params.js'
import { useFrameReadout } from './useFrameReadout.js'

/** ?dev=1: switch the dataset (0 / 5 / 40 / 2000 points) and the scene, and watch frame times live. */
export function DevPanel({ points, onPoints, scene, map }) {
  const r = useFrameReadout(map)
  return (
    <div className="dev" role="group" aria-label="כלי פיתוח">
      <div className="dev-row">
        {POINTS.map(n => <button key={n} type="button" className="btn-ctrl" aria-pressed={points === n} onClick={() => onPoints(n)}>{n}</button>)}
      </div>
      <div className="dev-row">
        <button type="button" className="btn-ctrl" aria-pressed={scene.mode === '3d'} onClick={() => scene.setMode('3d', { persist: false })}>3D</button>
        <button type="button" className="btn-ctrl" aria-pressed={scene.mode === 'flat'} onClick={() => scene.setMode('flat', { persist: false })}>שטוח</button>
      </div>
      <p className="dev-readout" data-testid="frame-readout">
        {r ? <><bdi>{r.fps.toFixed(0)}</bdi> fps · <bdi>{r.median.toFixed(0)}</bdi> ms · p95 <bdi>{r.p95.toFixed(0)}</bdi> ms</> : <span dir="rtl">זמן פריים: זזו במפה כדי למדוד</span>}
        {scene.meterStats && <small> · התחלה: p95 <bdi>{scene.meterStats.p95.toFixed(0)}</bdi> ms</small>}
      </p>
    </div>
  )
}
