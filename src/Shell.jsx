import { lazy, Suspense, useCallback, useState } from 'react'
import { TABS } from './tabs.js'
import { BottomNav } from './BottomNav.jsx'

// The map (maplibre is ~95% of the JS) is its own chunk, loaded only when גילוי opens. The Card flow and the "אני" page are
// their own chunks too: the shell only knows when to show them.
const DiscoverPage = lazy(() => import('./DiscoverPage.jsx'))
const CardFlow = lazy(() => import('./profile/CardFlow.jsx'))
const MePage = lazy(() => import('./profile/MePage.jsx'))

function EmptyPage({ title }) {
  return (
    <>
      <h1 className="page-title">{title}</h1>
      <div className="page-empty" />
    </>
  )
}

export function Shell() {
  const [tab, setTab] = useState('discover'), [flow, setFlow] = useState(false), [payoff, setPayoff] = useState(0), [meMode, setMeMode] = useState('view')
  const title = TABS.find(t => t.id === tab).label
  const startCard = useCallback(() => setFlow(true), [])
  const flowDone = useCallback(() => { setFlow(false); setTab('discover'); setPayoff(n => n + 1) }, [])
  const payoffDone = useCallback(() => setPayoff(0), [])
  const toMe = useCallback(() => { setMeMode('view'); setTab('me') }, []), toMap = useCallback(() => setTab('discover'), [])
  const toEdit = useCallback(() => { setMeMode('edit'); setTab('me') }, []) // "עריכה" on my own card on the map
  const select = useCallback(id => { setMeMode('view'); setTab(id) }, [])
  if (flow) {
    return (
      <div className="shell">
        <main className="shell-main" id="main"><Suspense fallback={<EmptyPage title="כרטיס חדש" />}><CardFlow onDone={flowDone} onExit={() => setFlow(false)} /></Suspense></main>
      </div>
    )
  }
  return (
    <div className="shell">
      <main className="shell-main" id="main">
        {tab === 'discover'
          ? <Suspense fallback={<EmptyPage title={title} />}><DiscoverPage onStartCard={startCard} onMyCard={toMe} onEditCard={toEdit} payoff={payoff} onPayoffDone={payoffDone} /></Suspense>
          : tab === 'me'
            ? <Suspense fallback={<EmptyPage title={title} />}><MePage key={meMode} initialMode={meMode} onStartCard={startCard} onShowMap={toMap} /></Suspense>
            : <EmptyPage key={tab} title={title} />}
      </main>
      <BottomNav active={tab} onSelect={select} />
    </div>
  )
}
