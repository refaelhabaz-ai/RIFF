// Copies the RTL text plugin out of node_modules so the page loads it from our own origin (no third-party request).
import { copyFile, mkdir } from 'node:fs/promises'
await mkdir('public/maplibre', { recursive: true })
await copyFile('node_modules/@mapbox/mapbox-gl-rtl-text/dist/mapbox-gl-rtl-text.js', 'public/maplibre/rtl-text.js')
