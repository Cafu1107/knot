export type V3 = [number, number, number]
/** x, y, z, outward normal (nx, ny, nz), width squeeze */
export type Point = [number, number, number, number, number, number, number]

export const SAMPLES = 150
/** Per sample: position xyz, width direction xyz, half width, distance along the strip */
export const STRIDE = 8
export type Pose = Float32Array
/** The last stretch gets denser samples so the point of the tie stays sharp. */
const POINT = 0.9
const BODY = 132

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t

function centripetal(p: Point[], i: number, u: number): V3 {
  const at = (k: number): V3 => {
    if (k < 0) return [2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1], 2 * p[0][2] - p[1][2]]
    if (k >= p.length) {
      const a = p[p.length - 1], b = p[p.length - 2]
      return [2 * a[0] - b[0], 2 * a[1] - b[1], 2 * a[2] - b[2]]
    }
    return [p[k][0], p[k][1], p[k][2]]
  }
  const q = [at(i - 1), at(i), at(i + 1), at(i + 2)]
  const k = (a: V3, b: V3) => Math.max(1e-3, Math.sqrt(Math.hypot(...sub(a, b))))
  const t0 = 0, t1 = t0 + k(q[0], q[1]), t2 = t1 + k(q[1], q[2]), t3 = t2 + k(q[2], q[3])
  const t = mix(t1, t2, u)
  const l = (a: V3, b: V3, ta: number, tb: number): V3 => {
    const w = (t - ta) / (tb - ta)
    return [mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)]
  }
  const a1 = l(q[0], q[1], t0, t1), a2 = l(q[1], q[2], t1, t2), a3 = l(q[2], q[3], t2, t3)
  return l(l(a1, a2, t0, t2), l(a2, a3, t1, t3), t1, t2)
}

/** Lays a strip of fixed length along the control points; the last leg runs on if the strip is longer. */
export function lay(points: Point[], length: number, halfWidth: (left: number) => number): Pose {
  const a = points[points.length - 2], b = points[points.length - 1]
  const d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]])
  const far: Point = [b[0] + d[0] * 12, b[1] + d[1] * 12, b[2] + d[2] * 12, b[3], b[4], b[5], b[6]]
  const p = [...points, far]
  const pos: V3[] = [], nrm: V3[] = [], q: number[] = [], len: number[] = [0]
  const PER = 24
  for (let i = 0; i < p.length - 1; i++) {
    for (let j = 0; j < PER; j++) {
      const u = j / PER, e = u * u * (3 - 2 * u)
      pos.push(centripetal(p, i, u))
      nrm.push([mix(p[i][3], p[i + 1][3], e), mix(p[i][4], p[i + 1][4], e), mix(p[i][5], p[i + 1][5], e)])
      q.push(mix(p[i][6], p[i + 1][6], e))
      const n = pos.length
      if (n > 1) len.push(len[n - 2] + Math.hypot(...sub(pos[n - 1], pos[n - 2])))
    }
  }
  const out = new Float32Array(SAMPLES * STRIDE)
  let k = 0
  for (let i = 0; i < SAMPLES; i++) {
    const s = i < BODY ? (i / BODY) * (length - POINT) : length - POINT + ((i - BODY) / (SAMPLES - 1 - BODY)) * POINT
    while (k < len.length - 2 && len[k + 1] < s) k++
    const f = Math.min(1, Math.max(0, (s - len[k]) / (len[k + 1] - len[k] || 1)))
    const x: V3 = [0, 1, 2].map((c) => mix(pos[k][c], pos[k + 1][c], f)) as V3
    const t = norm(sub(pos[Math.min(pos.length - 1, k + 2)], pos[Math.max(0, k - 1)]))
    const n: V3 = [0, 1, 2].map((c) => mix(nrm[k][c], nrm[k + 1][c], f)) as V3
    out.set([...x, ...norm(cross(n, t)), halfWidth(length - s) * mix(q[k], q[k + 1], f), s], i * STRIDE)
  }
  return out
}

export function blend(poses: Pose[], t: number, out: Pose): void {
  const x = Math.min(poses.length - 1.0001, Math.max(0, t * (poses.length - 1)))
  const i = Math.floor(x), u = x - i
  const p1 = poses[i], p2 = poses[i + 1] ?? p1, p0 = poses[i - 1] ?? p1, p3 = poses[i + 2] ?? p2
  const u2 = u * u, u3 = u2 * u
  for (let k = 0; k < out.length; k++) {
    const m1 = i > 0 ? (p2[k] - p0[k]) / 2 : 0
    const m2 = i < poses.length - 2 ? (p3[k] - p1[k]) / 2 : 0
    out[k] = (2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * p2[k] + (u3 - u2) * m2
  }
  for (let k = 0; k < out.length; k += STRIDE) {
    const w = norm([out[k + 3], out[k + 4], out[k + 5]])
    out[k + 3] = w[0]; out[k + 4] = w[1]; out[k + 5] = w[2]
  }
}

/** In-between poses that slide the strip along a changing path instead of cutting across it. */
export function feed(a: Point[], b: Point[], n: number, make: (p: Point[], t: number) => Pose): Pose[] {
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    return make(a.map((p, k) => p.map((v, c) => mix(v, b[k][c], t)) as Point), t)
  })
}

export function reach(points: Point[]): number {
  let total = 0, last: V3 | null = null
  for (let i = 0; i < points.length - 1; i++) for (let j = 0; j < 24; j++) {
    const p = centripetal(points, i, j / 24)
    if (last) total += Math.hypot(...sub(p, last))
    last = p
  }
  return total
}
