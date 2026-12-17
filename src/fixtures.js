/** Loads the synthetic fixtures: embedded in the standalone page, fetched from /fixtures otherwise. */
export async function loadFixtures() {
  if (window.__RIFF_FIXTURES__) return window.__RIFF_FIXTURES__
  const names = ['people', 'bands', 'shows', 'places']
  const all = await Promise.all(names.map(n => fetch(`/fixtures/${n}.json`).then(r => { if (!r.ok) throw new Error(n); return r.json() })))
  return Object.fromEntries(names.map((n, i) => [n, all[i]]))
}
