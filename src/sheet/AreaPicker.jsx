import { TOWNS } from '../../shared/towns.js'
import { TOWN_IDS, hoodsOf } from '../../shared/areas.js'
import { myArea } from '../../shared/where.js'

/** "האזור שלי": town, then (where the town has them) neighbourhood. Saved on the device by the caller (an area id, never a position).
    Picking a neighbourhood, or a town that has none, closes the choice and returns to the chip. */
export function AreaPicker({ areaId, onArea, onDone, id = 'area-panel', legend = 'האזור שלי', idPrefix = 'area' }) {
  const me = myArea(areaId), hoods = hoodsOf(me.town).sort((a, b) => a.name.localeCompare(b.name, 'he'))
  return (
    <fieldset id={id} className="area-picker">
      <legend className="sr-only">{legend}</legend>
      <label>
        <span>יישוב</span>
        <select id={`${idPrefix}-town`} value={me.town} onChange={e => { const t = e.target.value; onArea(TOWN_IDS[t]); if (!hoodsOf(t).length) onDone() }}>
          {Object.keys(TOWNS).map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>
      {hoods.length > 0 && (
        <label>
          <span>שכונה</span>
          <select id={`${idPrefix}-hood`} value={me.level === 'hood' ? me.id : ''} onChange={e => { onArea(e.target.value || TOWN_IDS[me.town]); if (e.target.value) onDone() }}>
            <option value="">כל העיר</option>
            {hoods.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </label>
      )}
    </fieldset>
  )
}
