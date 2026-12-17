/** URL switches: ?points=0|5|40|2000  ?dev=1  ?scene=3d|flat|measure  ?fakeSlow=<ms added to every measured frame, tests only>. */
const POINTS = [0, 5, 40, 2000]
export function readParams(search = '', hash = '') {
  const q = new URLSearchParams(search)
  for (const [k, v] of new URLSearchParams(hash.replace(/^#/, ''))) if (!q.has(k)) q.set(k, v) // #dev=1 works too (file:// links on a phone)
  const points = Number(q.get('points'))
  const scene = q.get('scene')
  return {
    points: POINTS.includes(points) && q.has('points') ? points : 40,
    dev: q.get('dev') === '1',
    scene: ['3d', 'flat', 'measure'].includes(scene) ? scene : null,
    fakeSlow: Math.max(0, Number(q.get('fakeSlow')) || 0),
  }
}
export { POINTS }
