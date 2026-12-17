import { placeLine } from '../../shared/where.js'
import { Demo, Tonight, levelLine } from './personText.jsx'

/** The facts on a musician's or band's card, below its title. The SAME component shows someone else's card on the map and my own
    card on the "אני" page (PROFILE-SPEC §6: one component). My own is never a "דוגמה". Never anything finer than a neighbourhood. */
export function PersonFacts({ item, shownHoods, band = false }) {
  return (
    <>
      <p className="muted">{!item.self && <Demo />}{item.availableTonight && <Tonight mine={item.self} />}</p>
      <p>{levelLine(item)}</p>
      <p>{placeLine(item, shownHoods, { withTown: true })}</p>
      {band && <p>{item.members} חברים · חסר/ה: {item.lookingFor.join(', ')}</p>}
    </>
  )
}
