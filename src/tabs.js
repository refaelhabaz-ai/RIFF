export const TABS = [
  { id: 'home', label: 'בית' },
  { id: 'discover', label: 'גילוי' },
  { id: 'band', label: 'הלהקה' },
  { id: 'learn', label: 'לומדים' },
  { id: 'me', label: 'אני' },
]

/** Index of the tab to focus for an arrow/Home/End key. In RTL the first tab is on the right, so ArrowLeft moves forward. */
export function nextTabIndex(key, current, count, rtl = true) {
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight', back = rtl ? 'ArrowRight' : 'ArrowLeft'
  if (key === forward) return (current + 1) % count
  if (key === back) return (current - 1 + count) % count
  return -1
}
