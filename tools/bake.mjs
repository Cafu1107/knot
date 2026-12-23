import { readFileSync, writeFileSync } from 'node:fs'
import { BAR, knots, R } from './knots.mjs'

const POINTS = 100, FRAMES = [0, 1, 2, 4, 6, 10]
const STEP = 0.09, D = 2 * R
const len = (a) => Math.hypot(a[0], a[1], a[2])
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
function spline(p) {
  const at = (k) => k < 0 ? p[0].map((v, c) => 2 * v - p[1][c]) : k >= p.length ? p.at(-1).map((v, c) => 2 * v - p.at(-2)[c]) : p[k]
  const out = []
  for (let i = 0; i < p.length - 1; i++) {
    const q = [at(i - 1), p[i], p[i + 1], at(i + 2)], T = [0]
    for (let k = 0; k < 3; k++) T.push(T[k] + Math.sqrt(len(sub(q[k], q[k + 1]))))
    const l = (a, b, ta, tb, t) => a.map((v, c) => v + (b[c] - v) * (t - ta) / (tb - ta))
    for (let j = 0; j < 40; j++) {
      const t = T[1] + (T[2] - T[1]) * j / 40
      const a = l(q[0], q[1], T[0], T[1], t), b = l(q[1], q[2], T[1], T[2], t), c = l(q[2], q[3], T[2], T[3], t)
      out.push(l(l(a, b, T[0], T[2], t), l(b, c, T[1], T[3], t), T[1], T[2], t))
    }
  }
  out.push(p.at(-1)); return out
}
function even(p, n) {
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + len(sub(p[i], p[i - 1])))
  const total = s.at(-1); n ??= Math.round(total / STEP) + 1
  const out = []; let k = 0
  for (let i = 0; i < n; i++) {
    const t = total * i / (n - 1); while (k < s.length - 2 && s[k + 1] < t) k++
    const f = (t - s[k]) / (s[k + 1] - s[k]); out.push(p[k].map((v, c) => v + (p[k + 1][c] - v) * f))
  }
  return out
}
/** Over/under string of each rope, in order of travel, against every rope in the projection. */
function crossings(ropes) {
  const hits = ropes.map(() => [])
  ropes.forEach((A, a) => ropes.forEach((B, b) => {
    if (b < a) return
    for (let i = 0; i < A.length - 1; i++) for (let j = a === b ? i + 2 : 0; j < B.length - 1; j++) {
      const p = A[i], q = A[i + 1], r = B[j], s = B[j + 1]
      const den = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (!den) continue
      const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / den
      const u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / den
      if (t < 0 || t >= 1 || u < 0 || u >= 1) continue
      const dz = p[2] + (q[2] - p[2]) * t - r[2] - (s[2] - r[2]) * u
      hits[a].push([i + t, dz > 0 ? 'O' : 'U', dz]); hits[b].push([j + u, dz > 0 ? 'U' : 'O', dz])
    }
  }))
  return hits.map((h) => h.sort((x, y) => x[0] - y[0]))
}
/** The knot determinant of one rope, from the colouring rule at each crossing: twice the arc on top = the two below. */
function determinant(rope) {
  const at = crossings([rope])[0], n = at.length / 2
  if (!n) return 1
  const unders = at.filter((x) => x[1] === 'U').map((x) => x[0])
  const arc = (x) => unders.filter((u) => u < x).length % n
  // Pair each crossing's two visits: same place in the projection, opposite heights.
  const point = (x) => { const i = Math.floor(x), f = x - i; return rope[i].map((v, c) => v + (rope[i + 1][c] - v) * f) }
  const overs = at.filter((x) => x[1] === 'O').map((x) => x[0])
  const m = unders.map((u, i) => {
    const p = point(u), over = overs.reduce((a, b) => { const d = (x) => { const q = point(x); return Math.hypot(q[0] - p[0], q[1] - p[1]) }; return d(b) < d(a) ? b : a })
    const row = Array(n).fill(0)
    row[arc(over)] += 2; row[i % n] -= 1; row[(i + 1) % n] -= 1
    return row
  }).slice(1).map((r) => r.slice(1))
  let det = 1
  for (let c = 0; c < m.length; c++) {
    const p = m.findIndex((r, i) => i >= c && Math.abs(r[c]) > 1e-9)
    if (p < 0) return 0
    if (p !== c) { [m[p], m[c]] = [m[c], m[p]]; det = -det }
    det *= m[c][c]
    for (let i = c + 1; i < m.length; i++) { const f = m[i][c] / m[c][c]; for (let j = c; j < m.length; j++) m[i][j] -= f * m[c][j] }
  }
  return Math.round(Math.abs(det))
}
function closest(ropes) {
  let m = 9
  ropes.forEach((A, a) => ropes.forEach((B, b) => { if (b >= a) for (let i = 0; i < A.length; i++) for (let j = a === b ? i + 5 : 0; j < B.length; j++) m = Math.min(m, len(sub(A[i], B[j]))) }))
  return m
}
function tighten(k, ropes, steps) {
  const X = ropes.map((r) => r.map((p) => [...p])), rest = X.map((r) => len(sub(r[1], r[0])))
  const frames = [X.map((r) => r.map((p) => [...p]))]
  const flat = X.flatMap((r, a) => r.map((p, i) => ({ p, a, i })))
  const V = flat.map(() => [0, 0, 0])
  const gap = Math.ceil((Math.PI * R * 1.15) / STEP)
  const push = (a, b, min, w = 0.5) => {
    const e = sub(a, b), l = len(e)
    if (l < min && l > 1e-6) { const q = (min - l) / l * w; for (let c = 0; c < 3; c++) { a[c] += e[c] * q; b[c] -= e[c] * q } }
  }
  for (let s = 0; s < steps; s++) {
    const before = flat.map(({ p }) => [...p])
    flat.forEach(({ p }, n) => { for (let c = 0; c < 3; c++) p[c] += V[n][c] * 0.85 })
    X.forEach((r, a) => [0, r.length - 1].forEach((e, w) => { const g = k.pull[a][w], m = Math.hypot(...g) || 1; const pw = 0.028 * Math.min(1, m); for (let c = 0; c < 3; c++) r[e][c] += g[c] / m * pw }))
    const near = []
    for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) {
      if (flat[i].a === flat[j].a && flat[j].i - flat[i].i < gap) continue
      const e = sub(flat[i].p, flat[j].p); if (e[0] * e[0] + e[1] * e[1] + e[2] * e[2] < (D * 1.7) ** 2) near.push([flat[i].p, flat[j].p])
    }
    for (let it = 0; it < 40; it++) {
      X.forEach((r, a) => {
        for (let i = 0; i < r.length - 1; i++) {
          const e = sub(r[i + 1], r[i]), l = len(e), q = (l - rest[a]) / l / 2
          for (let c = 0; c < 3; c++) { r[i][c] += e[c] * q; r[i + 1][c] -= e[c] * q }
        }
        for (let i = 0; i < r.length - 4; i++) push(r[i], r[i + 4], rest[a] * 4 * 0.8, 0.12)
      })
      for (const [a, b] of near) push(a, b, D)
      for (const { p } of flat) {
        if (k.bar) { const l = Math.hypot(p[1], p[2]), m = BAR + R; if (l < m) { p[1] *= m / l; p[2] *= m / l } }
        for (const n of k.pins ?? []) { const x = p[0] - n.x, y = p[1] - n.y, l = Math.hypot(x, y), m = n.r + R; if (l < m) { p[0] = n.x + x * m / l; p[1] = n.y + y * m / l } }
      }
    }
    flat.forEach(({ p }, n) => { for (let c = 0; c < 3; c++) V[n][c] = Math.max(-0.05, Math.min(0.05, p[c] - before[n][c])) })
    if ((s + 1) % (steps / 10) === 0) frames.push(X.map((r) => r.map((p) => [...p])))
  }
  return { frames, tension: Math.max(...X.map((r, a) => Math.max(...r.slice(1).map((p, i) => len(sub(p, r[i])) / rest[a])))), moved: Math.max(...V.map(len)) }
}

// node tools/bake.mjs            bake every knot and write src/rope-data.ts
// node tools/bake.mjs <id|all>   bake and print, write nothing
// node tools/bake.mjs --check    write nothing; exit 1 if a knot crosses in the wrong order or src/rope-data.ts is stale
const args = process.argv.slice(2), check = args.includes('--check')
const [only, variant] = args.filter((a) => a !== '--check')
if (variant === 'broken') for (const p of knots.bowline.ropes[0].slice(18, 24)) p[2] = p[2] > 0 ? -p[2] : p[2]
const data = [], problems = []
for (const [id, k] of Object.entries(knots)) {
  if (only && only !== 'all' && only !== id) continue
  const loose = k.ropes.map((r) => even(spline(r)))
  const c = crossings(loose), code = c.map((h) => h.map((x) => x[1]).join(''))
  const thin = Math.min(...c.flat().map((x) => Math.abs(x[2])))
  // The check looks at the layouts only, so it can skip the slow pull.
  const t = tighten(k, loose, check ? 0 : k.steps ?? 400)
  const end = t.frames.at(-1)
  const dets = k.determinant && loose.map(determinant)
  if (dets && dets.join() !== k.determinant.join()) problems.push(`${id} has determinant ${dets}, the knot needs ${k.determinant}`)
  const want = k.expect ?? k.pinned, ok = !want || code.join() === want.join()
  if (!ok) problems.push(`${id} crosses ${code.join(' / ')}, ${k.expect ? 'the knot needs' : 'pinned at'} ${want.join(' / ')}`)
  if (check) console.log(id.padEnd(17), code.join(' / '), dets ? `det ${dets}` : '')
  else console.log(id.padEnd(17), code.join(' / '), want ? (ok ? (k.expect ? 'expected' : 'as pinned') : 'WRONG, want ' + want) : '', dets ? `det ${dets}` : '', '| loose gap', closest(loose).toFixed(2), 'min dz', thin.toFixed(2), '| tight gap', closest(end).toFixed(2), 'stretch', t.tension.toFixed(3), 'speed', t.moved.toFixed(4), 'tight', crossings(end).map((h) => h.length).join('/'))
  const at = (r, i) => { const p = spline(k.ropes[r]); let s = 0, hit = 0; for (let n = 1; n < p.length; n++) { s += len(sub(p[n], p[n - 1])); if (n === i * 40) hit = s } return i ? +(hit / s).toFixed(4) : 0 }
  const raw = check ? [] : FRAMES.flatMap((n) => t.frames[n].flatMap((r) => even(r, POINTS).flat())).map((v) => Math.round(Math.max(-8, Math.min(8, v)) * 4000))
  data.push(`  '${id}': { ropes: ${k.ropes.length}, bar: ${!!k.bar}, lengths: ${JSON.stringify(k.ropes.map((r) => +spline(r).reduce((s, p, n, all) => n ? s + len(sub(p, all[n - 1])) : 0, 0).toFixed(3)))}, stops: ${JSON.stringify([k.start, ...k.stops].map((s) => s.map((i, r) => at(r, i))))}, data: '${Buffer.from(new Int16Array(raw).buffer).toString('base64')}' },`)
}
const file = `// Generated by tools/bake.mjs\nexport const POINTS = ${POINTS}\nexport const FRAMES = ${FRAMES.length}\nexport interface Baked { ropes: number; bar: boolean; lengths: number[]; stops: number[][]; data: string }\nexport const baked: Record<string, Baked> = {\n${data.join('\n')}\n}\n`
if (check) {
  // Compare what comes from the layouts (ids, rope lengths, step positions), not the simulated frames:
  // those may differ in the last digits from one machine to another.
  const shape = (text) => [...text.matchAll(/'([\w-]+)': \{ ropes: (\d+), bar: (\w+), lengths: (\[[^\]]*\]), stops: (\[\[.*?\]\]),/g)].map((m) => m.slice(1).join(' '))
  const mine = (line) => !only || only === 'all' || line.startsWith(only + ' ')
  const committed = shape(readFileSync('src/rope-data.ts', 'utf8')).filter(mine), fresh = shape(file)
  if (committed.join('\n') !== fresh.join('\n')) problems.push('src/rope-data.ts does not match tools/knots.mjs: run `node tools/bake.mjs` and commit it')
  if (problems.length) {
    console.error('\n' + problems.join('\n'))
    process.exit(1)
  }
  console.log(`\nAll ${fresh.length} knots cross as expected or pinned, and src/rope-data.ts is current.`)
} else if (!only) writeFileSync('src/rope-data.ts', file)
