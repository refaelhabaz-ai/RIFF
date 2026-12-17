import { useCallback, useState } from 'react'
import { isAreaId } from '../../shared/where.js'
import { TOWN_IDS } from '../../shared/areas.js'
import { DEFAULT_AREA } from '../listing.js'

const KEY = 'riff-area', OLD_KEY = 'riff-town'
/** The user's area, saved ON THE DEVICE only: a neighbourhood or town id, never a position. Migrates the old saved town. */
function saved() {
  try {
    const id = localStorage.getItem(KEY)
    if (isAreaId(id)) return { id, chosen: true }
    const old = localStorage.getItem(OLD_KEY)
    return old && Object.hasOwn(TOWN_IDS, old) ? { id: TOWN_IDS[old], chosen: true } : { id: DEFAULT_AREA, chosen: false }
  } catch { return { id: DEFAULT_AREA, chosen: false } }
}
/** [areaId, setArea, chosen]: `chosen` is false while we only use the default (Beer Sheva); "my area" is marked on the map only once chosen. */
export function useMyArea() {
  const [{ id, chosen }, setState] = useState(saved)
  const set = useCallback(next => {
    if (!isAreaId(next)) return
    setState({ id: next, chosen: true })
    try { localStorage.setItem(KEY, next); localStorage.removeItem(OLD_KEY) } catch { /* private mode: kept for this visit only */ }
  }, [])
  return [id, set, chosen]
}
