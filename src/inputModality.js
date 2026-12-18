// Focus rings for the keyboard only (PROFILE-REDESIGN-SPEC §2.7): <html data-input="pointer|keyboard"> follows the last input used.
// app.css hides the ring under "pointer" (a tap or a click never leaves a ring) and shows it under "keyboard".
const KEYS = /^(Tab|Arrow|Home|End|PageUp|PageDown|Enter| |Escape)/
export function trackInputModality(win = globalThis.window) {
  const root = win?.document?.documentElement
  if (!root || root.dataset.input) return
  root.dataset.input = 'pointer'
  win.addEventListener('pointerdown', () => { root.dataset.input = 'pointer' }, true)
  win.addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey && KEYS.test(e.key)) root.dataset.input = 'keyboard' }, true)
}
