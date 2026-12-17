export function SceneToggle({ mode, onChange }) {
  const on = mode === '3d'
  return <button type="button" className="btn-ctrl" aria-pressed={on} aria-label="תלת־ממד" onClick={() => onChange(on ? 'flat' : '3d')}>3D</button>
}
