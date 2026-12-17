// The on-device step counter (PROFILE-SPEC §7), only with ?dev=1 (or #dev=1). Nothing is ever sent anywhere: it is a readout on
// the "אני" page for testing the flow by hand. Key "riff-metrics": { steps: [{ in, done } x 6], cards, lastMs }.
import { readParams } from '../params.js'

const KEY = 'riff-metrics'
export const metricsOn = () => readParams(location.search, location.hash).dev
const empty = () => ({ steps: Array.from({ length: 6 }, () => ({ in: 0, done: 0 })), cards: 0, lastMs: null })
export function readMetrics() { try { const m = JSON.parse(localStorage.getItem(KEY)); return m?.steps?.length === 6 ? m : empty() } catch { return empty() } }
function update(fn) { if (!metricsOn()) return; const m = readMetrics(); fn(m); try { localStorage.setItem(KEY, JSON.stringify(m)) } catch { /* private mode */ } }
export const stepEntered = i => update(m => { m.steps[i].in++ })
export const stepDone = i => update(m => { m.steps[i].done++ })
export const cardFinished = ms => update(m => { m.cards++; m.lastMs = Math.round(ms) })
