// The app's one ProfileStore. localStorage when the browser allows it; otherwise (private mode, storage full) a memory copy that
// lives until the page is closed, and `persistent` says so (the profile page tells the user).
import { createStore } from './store.js'

function pickStorage() {
  try {
    const k = 'riff-probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k)
    return { storage: localStorage, persistent: true }
  } catch {
    const m = new Map()
    return { storage: { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }, persistent: false }
  }
}
const picked = pickStorage()
export const persistent = picked.persistent
export const store = createStore(picked.storage)
