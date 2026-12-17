// Short tones for the Card flow, made with WebAudio (no sound files). OFF by default; the choice is kept on the device ("riff-sound").
// Deterministic: the same answer always gives the same tone. No AudioContext exists until sound is on AND something is tapped.
const KEY = 'riff-sound'
const NOTE = { 'גיטרה': [196, 'triangle'], 'בס': [82, 'sawtooth'], 'תופים': [0, 'noise'], 'קלידים': [262, 'sine'], 'שירה': [330, 'sine'], 'כינור': [392, 'triangle'], 'חצוצרה': [349, 'square'], 'סקסופון': [233, 'sawtooth'] }

export const soundOn = () => { try { return localStorage.getItem(KEY) === 'on' } catch { return false } }
export function setSoundOn(on) { try { on ? localStorage.setItem(KEY, 'on') : localStorage.removeItem(KEY) } catch { /* private mode */ } }

let ctx = null
function tone(freq, type, at = 0, len = 0.35, vol = 0.08) {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx ??= new AC()
  const t = ctx.currentTime + at, g = ctx.createGain()
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(ctx.destination)
  if (type === 'noise') {
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate), d = buf.getChannelData(0)
    let seed = 1; for (let i = 0; i < d.length; i++) { seed = (seed * 16807) % 2147483647; d[i] = (seed / 2147483647 * 2 - 1) * (1 - i / d.length) }
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(g); src.start(t)
  } else { const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.connect(g); o.start(t); o.stop(t + len) }
}

/** kind: 'instrument' (value = its name) | 'level' (1-3 rising notes) | 'click' | 'chord'. Silent when off or the page is hidden. */
export function play(kind, value) {
  if (!soundOn() || document.hidden) return
  if (kind === 'instrument') { const [f, t] = NOTE[value] ?? [262, 'sine']; tone(f, t) }
  else if (kind === 'level') for (let i = 0; i < value; i++) tone(262 * 2 ** (i * 4 / 12), 'sine', i * 0.09, 0.2)
  else if (kind === 'chord') { tone(262, 'sine', 0, 0.4, 0.05); tone(330, 'sine', 0.06, 0.4, 0.05) }
  else tone(880, 'sine', 0, 0.06, 0.04)
}
