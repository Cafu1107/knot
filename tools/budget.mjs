// Fails when the app's JavaScript and CSS, gzipped, pass the budget. The glasses load it over the phone's link.
import { readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const LIMIT = 100 * 1024
const files = readdirSync('dist/assets').filter((f) => /\.(js|css)$/.test(f))
const total = files.reduce((sum, f) => sum + gzipSync(readFileSync(`dist/assets/${f}`), { level: 9 }).length, 0)
console.log(`JS + CSS: ${(total / 1024).toFixed(1)} KB gzipped of ${LIMIT / 1024} KB`)
if (total > LIMIT) process.exit(1)
