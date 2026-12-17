import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MapView } from './map/MapView.jsx'
import { DevPanel } from './map/DevPanel.jsx'
import { MapSheet } from './sheet/MapSheet.jsx'
import { Filters } from './sheet/Filters.jsx'
import { ListView } from './sheet/ListView.jsx'
import { Card } from './sheet/Cards.jsx'
import { LocationButton } from './sheet/LocationButton.jsx'
import { Toast } from './sheet/Toast.jsx'
import { PROBLEM } from './sheet/locationText.js'
import { useMyArea } from './sheet/useMyArea.js'
import { focusOn } from './sheet/camera.js'
import { snapSizes } from './sheet/snap.js'
import { useConnectivity } from './useConnectivity.js'
import { reducedMotion } from './motion.js'
import { loadFixtures } from './fixtures.js'
import { buildDataset } from './data.js'
import { readParams } from './params.js'
import { withTimes } from './shows.js'
import { buildListing, filterItems, mapFilter, mapFiltered, NO_FILTER } from './listing.js'
import { groupAreas, MIN_GROUP, TOWN_IDS } from '../shared/groups.js'
import { myArea, areaIdOf, areaById, youAreIn } from '../shared/where.js'
import { store } from './profile/appStore.js'
import { asPerson } from '../shared/profile.js'
import { payoffLine } from './profile/flow.js'
import { growPill } from './map/growPill.js'
import './sheet/sheet.css'

const TAPS = 5 // standalone page on a phone often drops ?dev=1: tap the title 5 times instead
const SHORT_MAP = 420
const CONTROLS_H = 112 // the 3D toggle + "המיקום שלי" column, top of the map

/** For screen readers: the areas on the map, by name and count (the visual map is pills; this is its text twin). */
const areasSpoken = (areas, filtered) => {
  const top = areas.filter(a => a.members.length).sort((a, b) => b.members.length - a.members.length).slice(0, 8)
  return top.length ? `. אזורים במפה: ${top.map(a => `${a.name} ${a.members.length}`).join(', ')}` : filtered ? '' : '. אין עדיין נגנים באף אזור'
}

export default function DiscoverPage({ onStartCard, onMyCard, onEditCard, payoff = 0, onPayoffDone }) {
  const params = useMemo(() => readParams(location.search, location.hash), [])
  const [fixtures, setFixtures] = useState(null), [failed, setFailed] = useState(false)
  const [points, setPoints] = useState(params.points), [taps, setTaps] = useState(0)
  const [areaId, setArea, chosen] = useMyArea(), [filters, setFilters] = useState(NO_FILTER), [toast, setToast] = useState(null), [areaOpen, setAreaOpen] = useState(false)
  const me = useMemo(() => myArea(areaId), [areaId]), town = me.town
  const [snap, setSnap] = useState('half'), [sel, setSel] = useState(null), [map, setMap] = useState(null), [boxH, setBoxH] = useState(560)
  const now = useMemo(() => new Date(), [])
  const dev = params.dev || (__STANDALONE__ && taps >= TAPS)
  const from = useRef(null), page = useRef(null)
  useEffect(() => { loadFixtures().then(setFixtures, () => setFailed(true)) }, [])
  const profile = useMemo(() => store.load(), []) // my Card, from this device only (read again each time the page opens)

  const base = useMemo(() => fixtures && buildDataset(fixtures, points), [fixtures, points])
  // "me" is one more musician in my area, in the same shape as everyone else (never finer than a neighbourhood)
  const meP = useMemo(() => asPerson(profile, now), [profile, now])
  const data = useMemo(() => base && { ...base, people: meP ? [meP, ...base.people] : base.people, shows: withTimes(base.shows, now) }, [base, now, meP])
  const mf = mapFilter(filters), filtered = mapFiltered(filters)
  const lookup = useMemo(() => data && { person: new Map(data.people.map(x => [x.id, x])), band: new Map(data.bands.map(x => [x.id, x])), show: new Map(data.shows.map(x => [x.id, x])), place: new Map(data.places.map(x => [x.id, x])) }, [data])
  // the area a selection lights up: an area itself, or the area a person/band/place/show belongs to (people: never finer than that)
  const selArea = !sel || !lookup ? null : sel.type === 'area' ? sel.id : lookup[sel.type]?.get(sel.id) ? areaIdOf({ ...lookup[sel.type].get(sel.id), kind: sel.type }) : null
  const groups = useMemo(() => { if (!data) return null; const l = filterItems(data, mf, now); return groupAreas({ people: l.people, bands: l.bands }, MIN_GROUP, [areaId, selArea].filter(Boolean)) }, [data, mf.chip, mf.instrument, now, areaId, selArea]) // eslint-disable-line react-hooks/exhaustive-deps
  const listing = useMemo(() => data && buildListing(data, filters, me, groups, now), [data, filters, me, groups, now])
  const offline = useConnectivity(map)

  const setTown = useCallback(t => setArea(TOWN_IDS[t]), [setArea])
  const item = !sel || !groups ? null : sel.type === 'area' ? groups.areas.find(a => a.id === sel.id) : lookup[sel.type]?.get(sel.id)
  const selectedAreaId = item ? selArea : null

  const open = useCallback((type, id, rowKey) => {
    from.current = rowKey ?? null; setSel({ type, id }); setSnap('half') // a card always shows at half: the camera frames the target for exactly that, so it is never behind the sheet
  }, [])
  const back = () => setSel(null)
  useEffect(() => { // the selection that no longer exists (a filter removed it, the dataset changed) closes its card
    if (sel && !item) setSel(null)
  }, [sel, item])
  useEffect(() => { // a selection (list row, map tap) moves the camera to its AREA, the one its inverted pill marks
    if (!item || !map || !selArea) return
    focusOn(map, areaById(selArea), { bottom: snapSizes(boxH).half, reduced: reducedMotion() })
  }, [sel?.type, sel?.id, map]) // eslint-disable-line react-hooks/exhaustive-deps
  const pickArea = useCallback(() => { setToast(null); setSel(null); setSnap('half'); setAreaOpen(true); requestAnimationFrame(() => requestAnimationFrame(() => page.current?.querySelector('#area-town')?.focus())) }, [])
  const onFound = useCallback(id => { // "המיקום שלי": an area id only (the coordinates never got here); confirm, highlight, fly there
    setArea(id); setSel(null); setSnap('half')
    setToast({ text: youAreIn(myArea(id)) })
    if (map) focusOn(map, areaById(id), { bottom: snapSizes(boxH).half, reduced: reducedMotion() })
  }, [map, boxH, setArea])
  const onProblem = useCallback(why => setToast({ text: PROBLEM[why], action: { label: 'בחירת אזור', run: pickArea } }), [pickArea])
  const onPicked = useCallback(id => { setArea(id); if (map) focusOn(map, areaById(id), { bottom: snapSizes(boxH).half, reduced: reducedMotion() }) }, [map, boxH, setArea])
  const wasOpen = useRef(false)
  useEffect(() => { // back: focus returns to the row that opened the card
    if (sel) { wasOpen.current = true; return }
    if (!wasOpen.current) return
    wasOpen.current = false
    const row = from.current && page.current?.querySelector(`[data-rowkey="${CSS.escape(from.current)}"]`)
    ;(row ?? page.current?.querySelector('#list-heading'))?.focus()
  }, [sel])
  useEffect(() => { setSel(null) }, [points])
  useEffect(() => { // keep the camera usable behind the sheet: measure the map box
    if (!page.current) return
    const el = page.current.querySelector('.map'); if (!el) return
    const ro = new ResizeObserver(() => setBoxH(el.clientHeight)); ro.observe(el); setBoxH(el.clientHeight)
    return () => ro.disconnect()
  }, [data])

  const framed = useRef(null)
  useEffect(() => { // once: the home view is centred in the part of the map the (half-open) sheet leaves visible
    if (!map || framed.current === map || boxH < 200) return
    framed.current = map
    const short = boxH < SHORT_MAP // landscape phones: start at peek so the map is still the main thing
    if (short) setSnap('peek')
    const bottom = short ? snapSizes(boxH).peek : snapSizes(boxH).half
    // centre on my area's own pill, below the control column, so its pill is never under the buttons or off the screen edge
    map.jumpTo({ center: me.center, padding: { top: CONTROLS_H, left: 0, right: 0, bottom } })
    if (!data.people.length && !data.bands.length) { // sparse: frame the anchors around the town (spec "Sparse map")
      const pts = [...data.places.filter(p => p.city === town), ...data.shows.filter(s => s.town === town)].map(p => [p.lon, p.lat])
      if (pts.length > 1) map.fitBounds([[Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1]))], [Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))]], { padding: { top: CONTROLS_H + 20, left: 40, right: 40, bottom: bottom + 40 }, maxZoom: 14.5, duration: 0 })
    }
  }, [map, boxH])
  useEffect(() => { // the Card was just finished: the sheet drops, the camera goes to my area, my pill grows in, one line says so
    if (!payoff || !map || framed.current !== map || !profile) return
    const reduced = reducedMotion()
    setSel(null); setSnap('peek')
    focusOn(map, areaById(areaId), { bottom: snapSizes(boxH).peek, reduced })
    growPill(map, areaId, reduced)
    setToast({ text: payoffLine(profile), action: { label: 'לכרטיס שלי', run: onMyCard }, focus: true })
    onPayoffDone?.()
  }, [payoff, map, boxH]) // eslint-disable-line react-hooks/exhaustive-deps
  const closeToast = useCallback(() => setToast(null), [])
  const onHit = useCallback(h => { if (!h) { setSel(null); return } open(h.type, h.id, null) }, [open])
  const skip = e => { e.preventDefault(); setSnap(s => (s === 'peek' ? 'half' : s)); requestAnimationFrame(() => requestAnimationFrame(() => page.current?.querySelector('#list-heading')?.focus())) }
  const ctx = useMemo(() => data && ({
    shownHoods: groups.shownHoods, now, filtered, points,
    onOpen: r => (r.kind === 'nearTown' ? setTown(r.item.town) : open(r.kind, r.item.id, r.key)),
    bandName: id => data.bands.find(b => b.id === id)?.name ?? '',
    placeOf: id => data.places.find(p => p.id === id),
    onStartCard: profile ? null : onStartCard, onMyCard, onEditCard,
  }), [data, groups, now, filtered, points, open, setTown, profile, onStartCard, onMyCard, onEditCard])

  return (
    <div className="discover" ref={page}>
      <a className="skip" href="#list-heading" onClick={skip}>דלג/י לרשימה</a>
      <h1 className="page-title" onClick={() => __STANDALONE__ && setTaps(t => t + 1)}>גילוי</h1>
      {failed && <p role="alert" className="map-status">הנתונים לא נטענו</p>}
      {data && (
        <MapView dataset={data} groups={groups} selectedId={selectedAreaId} mineId={chosen ? areaId : null} filtered={filtered} onHit={onHit} onMap={setMap} params={{ ...params, dev }}
          controls={<LocationButton onFound={onFound} onProblem={onProblem} />}>
          {({ scene, status }) => (
            <>
              {dev && status === 'ready' && <DevPanel points={points} onPoints={setPoints} scene={scene} map={map} />}
              <Toast toast={toast} onClose={closeToast} />
              <MapSheet containerH={boxH} snap={snap} onSnap={setSnap}
                header={<>
                  {offline && <p className="offline" role="status">אין חיבור — מוצג מה שנשמר</p>}
                  <p className="sr-only" role="status" data-testid="summary">{listing.summary}{areasSpoken(groups.areas, filtered)}</p>
                </>}>
                <div hidden={!!(sel && item)}><Filters filters={filters} onChange={setFilters} areaId={areaId} onArea={onPicked} areaOpen={areaOpen} onAreaOpen={setAreaOpen} data={data} /></div>
                {sel && item && <Card sel={sel} item={item} ctx={ctx} onBack={back} />}
                <ListView listing={listing} ctx={ctx} filters={filters} onFilters={setFilters} town={town} onTown={setTown} hidden={!!(sel && item)} />
              </MapSheet>
            </>
          )}
        </MapView>
      )}
    </div>
  )
}
