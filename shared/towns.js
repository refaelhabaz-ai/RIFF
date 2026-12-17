// The six pilot towns. r = rough radius in km. Locations are only ever shown at town level.
export const TOWNS = {
  'באר שבע': { lat: 31.2457, lon: 34.7925, r: 2.4 },
  'עומר': { lat: 31.2659, lon: 34.8476, r: 1.1 },
  'מיתר': { lat: 31.3271, lon: 34.9384, r: 0.9 },
  'להבים': { lat: 31.3703, lon: 34.8137, r: 0.8 },
  'אופקים': { lat: 31.3126, lon: 34.6209, r: 1.1 },
  'נתיבות': { lat: 31.4214, lon: 34.5884, r: 1.1 },
}

const rad = Math.PI / 180

/** Great-circle distance in km between two [lon, lat] points. */
export function km(a, b) {
  const dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)))
}

