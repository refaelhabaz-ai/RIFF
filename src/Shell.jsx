import { lazy, Suspense, useState } from 'react'
import { TABS } from './tabs.js'
import { BottomNav } from './BottomNav.jsx'

// The map (maplibre is ~95% of the JS) is its own chunk, loaded only when גילוי opens.
const DiscoverPage = lazy(() => import('./DiscoverPage.jsx'))

function EmptyPage({ title }) {
  return (
    <>
      <h1 className="page-title">{title}</h1>
      <div className="page-empty" />
    </>
  )
}

export function Shell() {
  const [tab, setTab] = useState('discover')
  const title = TABS.find(t => t.id === tab).label
  return (
    <div className="shell">
      <main className="shell-main" id="main">
        {tab === 'discover'
          ? <Suspense fallback={<EmptyPage title={title} />}><DiscoverPage /></Suspense>
          : <EmptyPage key={tab} title={title} />}
      </main>
      <BottomNav active={tab} onSelect={setTab} />
    </div>
  )
}
