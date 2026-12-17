// One-time data build: neighbourhood outlines from OpenStreetMap via Nominatim (ODbL, © OpenStreetMap contributors).
// Writes shared/areas.json (committed). The app never calls Nominatim. Polite: 1 request/second, own User-Agent.
// Usage: node scripts/fetch-areas.mjs   (needs network access to nominatim.openstreetmap.org)
import { writeFile } from 'node:fs/promises'

const UA = 'riff-core-areas/0.1 (one-time build script)'
const BS_VIEW = '34.70,31.32,34.88,31.19' // left,top,right,bottom around Beer Sheva
const CANDIDATES = ['שכונה א', 'שכונה ב', 'שכונה ג', 'שכונה ד', 'שכונה ה', 'שכונה ו', 'שכונה ט', 'שכונה י', 'שכונה יא', 'שכונה יב', 'רמות', 'נווה זאב', 'נווה נוי', 'נאות לון', 'נחל בקע', 'העיר העתיקה', 'נווה מנחם', 'קרית יהל', 'הנחלים', 'נווה אילן', 'מרכז העיר', 'דליה', 'רמות א', 'קרית גנים', 'נווה עוז', 'שכונת הגבעה']
const sleep = ms => new Promise(r => setTimeout(r, ms))
const out = []

async function search(q, extra = '') {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=he&polygon_geojson=1&polygon_threshold=0.0004&q=${encodeURIComponent(q)}${extra}`
  const r = await fetch(url, { headers: { 'User-Agent': UA } })
  if (!r.ok) throw new Error(q + ' ' + r.status)
  await sleep(1100)
  return r.json()
}
const ring = g => g.type === 'Polygon' ? g.coordinates[0] : g.type === 'MultiPolygon' ? g.coordinates.sort((a, b) => b[0].length - a[0].length)[0][0] : null
const round = c => c.map(([x, y]) => [Math.round(x * 1e5) / 1e5, Math.round(y * 1e5) / 1e5])

for (const name of CANDIDATES) {
  const hits = await search(`${name}, באר שבע`, `&viewbox=${BS_VIEW}&bounded=1`)
  const h = hits.find(x => /(suburb|neighbourhood|quarter|city_block)/.test(x.addresstype || x.type) && ring(x.geojson) && /באר שבע/.test(x.display_name))
  console.log(name, '->', h ? `${h.name} (${h.addresstype}) ${ring(h.geojson).length} pts` : 'not found')
  if (h) out.push({ osm: `${h.osm_type}/${h.osm_id}`, name: h.name, lat: +h.lat, lon: +h.lon, ring: round(ring(h.geojson)) })
}
// Smaller towns: do they have neighbourhoods in OSM?
for (const town of ['עומר', 'מיתר', 'להבים', 'אופקים', 'נתיבות']) {
  const hits = await search(`שכונה ${town}`)
  const subs = hits.filter(x => /(suburb|neighbourhood|quarter)/.test(x.addresstype || x.type) && x.display_name.includes(town))
  console.log(town, '-> neighbourhoods in OSM:', subs.map(s => s.name).join(', ') || 'none')
}
await writeFile('scripts/areas-raw.json', JSON.stringify(out))
console.log('kept', out.length)
