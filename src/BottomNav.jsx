import { useRef } from 'react'
import { TABS, nextTabIndex } from './tabs.js'
import { Icon } from './Icons.jsx'

export function BottomNav({ active, onSelect }) {
  const refs = useRef([])
  function onKeyDown(e, i) {
    const next = nextTabIndex(e.key, i, TABS.length)
    if (next < 0) return
    e.preventDefault()
    refs.current[next]?.focus()
  }
  return (
    <nav aria-label="ניווט ראשי">
      <ul className="nav">
        {TABS.map((t, i) => (
          <li key={t.id}>
            <button
              ref={el => (refs.current[i] = el)}
              type="button"
              className="nav-tab"
              aria-current={active === t.id ? 'page' : undefined}
              onClick={() => onSelect(t.id)}
              onKeyDown={e => onKeyDown(e, i)}
            >
              <Icon name={t.id} />
              <span>{t.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
