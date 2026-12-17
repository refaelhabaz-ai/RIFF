// ProfileStore (PROFILE-SPEC §3, option A): the profile lives ON THIS DEVICE only, in localStorage.
// B (an account) later replaces this file with the same three calls. The area is not copied into the profile:
// it is read from and written to `riff-area`, the one place "my area" lives (useMyArea).
import { cleanProfile } from '../../shared/profile.js'
import { isAreaId } from '../../shared/where.js'

export const KEYS = { profile: 'riff-profile', draft: 'riff-profile-draft', area: 'riff-area', sound: 'riff-sound' }
const DRAFT_DAYS = 7
const read = (s, k) => { try { return JSON.parse(s.getItem(k)) } catch { return null } }
const write = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); return true } catch { return false } }
const drop = (s, k) => { try { s.removeItem(k) } catch { /* private mode */ } }

/** `storage` is localStorage in the app, a fake in tests. Every write returns false when the browser refuses to store. */
export function createStore(storage, clock = () => new Date()) {
  const area = () => { try { const id = storage.getItem(KEYS.area); return isAreaId(id) ? id : null } catch { return null } }
  return {
    /** The saved, complete profile, or null. */
    load() {
      const raw = read(storage, KEYS.profile)
      if (!raw) return null
      const { profile, problems } = cleanProfile({ ...raw, area: area() })
      return problems.length ? null : profile
    },
    /** Saves a complete profile (cleaned first). Returns { ok, problems }. */
    save(p) {
      const now = clock().toISOString()
      const { profile, problems } = cleanProfile({ ...p, createdAt: p.createdAt ?? now, updatedAt: now })
      if (problems.length) return { ok: false, problems }
      const { area: id, ...rest } = profile
      let ok = write(storage, KEYS.profile, rest)
      try { storage.setItem(KEYS.area, id) } catch { ok = false }
      return { ok, problems: [] }
    },
    /** "מחיקת הכרטיס שלי": the profile, the draft and the sound choice go. riff-area stays (it is the viewer's area too). */
    remove() { drop(storage, KEYS.profile); drop(storage, KEYS.draft); drop(storage, KEYS.sound) },
    draft: {
      /** The unfinished answers, or null when there are none or they are older than 7 days. */
      load() {
        const d = read(storage, KEYS.draft)
        if (!d || typeof d !== 'object' || !Number.isFinite(Date.parse(d.savedAt))) return null
        if (clock() - Date.parse(d.savedAt) > DRAFT_DAYS * 864e5) { drop(storage, KEYS.draft); return null }
        const { profile } = cleanProfile({ ...d.answers, area: d.answers?.area })
        return { answers: profile, savedAt: d.savedAt }
      },
      save(answers) { return write(storage, KEYS.draft, { answers: cleanProfile(answers).profile, savedAt: clock().toISOString() }) },
      remove() { drop(storage, KEYS.draft) },
    },
  }
}
