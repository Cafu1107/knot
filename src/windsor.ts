import { feed, reach, type Point, type Pose } from './ribbon'
import { B, F, L, N, narrow0, narrow1, neckL, neckR, pt, R, start, still, tie, U, W, type Move } from './tie'

/** Every move below is written for a wide end that starts on the wearer's left (side 1) and mirrored for the right (-1). */
type Side = 1 | -1
const flip = (p: Point[], s: Side): Point[] => p.map(([x, y, z, nx, ny, nz, q]) => [x * s, y, z, nx * s, ny, nz, q])
const run = (fixed: Point[], tail: number) => reach(fixed) + tail

const first = [...neckR, pt(0.42, 0.78, 0.14, F), pt(0, 0.24, 0.24, F)]
const crossed = [...first, pt(-0.5, -0.36, 0.26, F), pt(-1.2, -1.5, 0.3, F), pt(-1.7, -2.6, 0.3, F)]
const overMid = W([...neckR, pt(0.5, 0.75, 0.2, F), pt(0.2, -0.3, 0.6, F), pt(-0.1, -2.4, 0.8, F)])
const crossOver = [start, overMid, W(crossed)]

const hang = (s: Side, y: number, z: number, n: typeof F | typeof B) => flip([pt(-0.62, y - 0.42, z, n), pt(-1.25, y - 1.55, z * 0.8, n), pt(-1.75, y - 2.65, z * 0.7, n)], s)

/** Front of one side, round the edge, behind, out on the other side. */
function behind(from: Point[], fixed: Point[], s: Side, z: number): { poses: Pose[]; fixed: Point[] } {
  const edge = flip([pt(-0.46, 0, 0.04, L)], s), back = pt(0, -0.06, -z, B, 0.85)
  const done = [...fixed, ...edge, back], tail = 5.4
  const l = run(done, tail)
  return {
    fixed: done,
    poses: [
      W(from, run(fixed, tail + 0.8)),
      W([...fixed, ...flip([pt(-0.48, -0.12, 0.1, L), pt(-0.64, -1, -0.1, L), pt(-0.72, -3, -0.2, L)], s)], run(fixed, tail + 0.8)),
      W([...fixed, ...edge, ...flip([pt(-0.1, -0.35, -z - 0.13, B), pt(0.1, -1.2, -z - 0.38, B), pt(0.15, -3, -z - 0.48, B)], s)], l),
      W([...done, ...hang(-s as Side, 0.06, -0.2, B)], l),
    ],
  }
}

/** From behind on one side, up the front and down into the neck loop, out behind on the other side (or, with `same`, on the side it came from). */
function into(from: Point[], fixed: Point[], s: Side, z: number, top: number, same = false, deep = 0): { poses: Pose[]; fixed: Point[]; end: Point[] } {
  const o = same ? -1 : 1
  const edge = pt(-0.48, -0.02, 0.04, L, 0.85)
  const path = (h: number) => flip([
    edge,
    pt(-0.27, 0.38, z, F, 0.8),
    pt(-0.12 - 0.12 * h, top - 0.12 + 0.9 * h, z * 0.8 + 0.16 * h, [0, 0.4 * (1 - h), 1], 0.75),
    pt(-0.03 - 0.06 * h, top + 0.04 + 1.25 * h, 0.06, U, 0.75),
    pt(0.02, top - 0.2 + 0.95 * h, -0.2, [0, 0.2, -1], 0.7),
    pt(0.12 * o, 0.6, -0.36 - deep, B, 0.7),
    pt(0.46 * o, 0.06, -0.38 - deep, B, 0.8),
  ], s)
  const out = flip([pt(0.95 * o, -0.7, -0.26, B), pt(1.4 * o, -1.6, -0.15, B), pt(1.85 * o, -2.6, -0.05, B)], s)
  const l0 = reach([...fixed, ...path(0)]) + 1.6, l1 = reach([...fixed, ...path(0)]) + 3.6
  const swing = W([...fixed, ...flip([pt(-0.5, -0.1, 0.1, [-0.7, -0.7, 0]), pt(-1.0, 0.1, 1.1, [0, -1, 0.2]), pt(-1.5, 0.5, 2.6, [0, -1, 0.4])], s)], l0)
  const lift = W([...fixed, ...flip([edge, pt(-0.3, 0.5, z + 0.1, F, 0.85), pt(-0.3, 1.7, z + 0.4, F), pt(-0.25, 3.4, z + 0.4, F)], s)], l0)
  return {
    fixed: [...fixed, ...path(0)],
    end: [...fixed, ...path(0), ...out],
    poses: [W(from, l0), swing, lift, ...feed([...fixed, ...path(1.7), ...out], [...fixed, ...path(0), ...out], 9, (p, t) => W(p, l0 + (l1 - l0) * t))],
  }
}

/** From behind on one side, across the front to the other: the band that shows on the finished knot. */
function across(from: Point[], fixed: Point[], s: Side, z: number): { poses: Pose[]; fixed: Point[]; hanging: Point[] } {
  const round = flip([pt(0.54, 0.04, 0.05, R, 0.9), pt(0.33, 0.06, z - 0.1, F, 0.95)], s), mid = pt(0, 0.08, z, F, 0.95)
  const hanging = [...fixed, ...round, mid, ...hang(s, 0.12, z - 0.12, F)]
  const l = reach([...fixed, ...round, mid]) + 4.4, l0 = reach(fixed) + 3.6
  return {
    hanging,
    fixed: [...fixed, ...round, mid, ...flip([pt(-0.33, 0.1, z - 0.08, F, 0.9), pt(-0.54, 0.12, 0.12, L, 0.85)], s)],
    poses: [
      W(from, l0),
      W([...fixed, ...flip([pt(0.56, -0.1, 0, R), pt(0.7, -1, 0.15, R), pt(0.76, -3, 0.25, R)], s)], l0 + 0.4),
      W([...fixed, ...round, ...flip([pt(0.1, -0.3, z + 0.05, F), pt(0, -1.2, z + 0.25, F), pt(-0.05, -3, z + 0.3, F)], s)], l),
      W(hanging, l),
    ],
  }
}

export const upPath = (d: number, s: Side): Point[] => flip([
  pt(-0.34 - 0.2 * d, 0.02 - 1.35 * d, -0.46, B, 0.7),
  pt(-0.12 + 0.17 * d, 0.02 - 2.15 * d, -0.48 - 0.2 * d, B, 0.7),
  pt(0.5 * d, 0.18 - 1.45 * d, -0.46, B, 0.7),
  pt(0, 0.62, -0.38, B, 0.65),
], s)

/** From the front of one side, behind the knot, up and out of the neck loop, over the front. */
function up(from: Point[], fixed: Point[], s: Side, top: number, z: number, tail: number): { poses: Pose[]; fixed: Point[]; hanging: Point[] } {
  const over = [pt(0, top - 0.1, -0.1, [0, 0.7, -0.7], 0.65), pt(0, top + 0.14, 0.35, U, 0.75), pt(0, 0.72, z + 0.32, F, 0.9)]
  const drop = [pt(0, -0.6, z + 0.42, F), pt(0, -3, z + 0.42, F)]
  const edge = fixed[fixed.length - 1], done = [...fixed, ...upPath(0, s)]
  const l1 = reach([...done, ...over]) + tail, l0 = l1 - 0.9
  const fold = fixed.slice(0, -1)
  return {
    fixed: done,
    hanging: [...done, ...over, ...drop],
    poses: [
      W(from, l0),
      W([...fold, ...flip([pt(-0.54, -0.05, 0.16, L), pt(-0.7, -1, -0.1, L), pt(-0.76, -3, -0.2, L)], s)], l0),
      W([...fold, edge, ...flip([pt(-0.38, -0.7, -0.45, B), pt(-0.1, -1.6, -0.7, B), pt(0.5, -3, -0.8, B)], s)], l0),
      W([...fold, edge, ...flip([pt(-0.42, -0.9, -0.5, B), pt(0.1, -1.9, -0.75, B), pt(1.2, -2.3, -0.75, B), pt(2.6, -1.9, -0.6, B)], s)], l0),
      ...feed([...fixed, ...upPath(1.25, s), ...over, ...drop], [...done, ...over, ...drop], 9, (p, t) => W(p, l0 + (l1 - l0) * t)),
    ],
  }
}

const y = 1.0
/** Down behind the band, then the whole knot drawn up to the collar. */
function finish(from: Point[], done: Point[], s: Side, top: number, z: number, tightFixed: Point[]): { down: Pose[]; tight: Pose[] } {
  const inner = z - 0.2
  const path = (h: number): Point[] => [
    ...done,
    pt(0, top - 0.12 + 0.95 * h, -0.12, [0, 0.3 + 0.2 * (1 - h), -0.8], 0.65),
    pt(0.12 * h * s, top + 0.12 + 1.3 * h, 0.25, U, 0.65),
    pt(0.24 * h * s, top - 0.12 + 0.95 * h, z, F, 0.65),
    pt(0, 0.5, inner + 0.04, F, 0.52),
    pt(0, 0.06, inner, F, 0.46),
    pt(0, -0.5, inner + 0.02, F, 0.68),
    pt(0, -1.2, inner, F),
    pt(0, -3, inner - 0.05, F),
  ]
  const l0 = reach([...done, pt(0, top + 0.14, 0.35, U), pt(0, 0.72, z + 0.32, F)]) + 1.3
  const l1 = reach(path(0).slice(0, -2)) + 2.3
  const tight = [
    ...tightFixed,
    pt(0, 0.42 + y, -0.08, [0, 0.5, -0.8], 0.5), pt(0, 0.5 + y, 0.12, U, 0.5), pt(0, 0.42 + y, 0.32, F, 0.45), pt(0, 0.2 + y, 0.38, F, 0.36),
    pt(0, -0.18 + y, 0.36, F, 0.38), pt(0, -0.55 + y, 0.4, F, 0.52), pt(0, -1.4 + y, 0.38, F, 0.8), pt(0, -3, 0.34, F),
  ]
  const l2 = reach(tight.slice(0, -2)) + 3.5
  const lift = W([...done, pt(0, top + 0.1, -0.12, [0, 0.4, -0.8], 0.65), pt(0.05 * s, top + 0.75, 0.55, U, 0.8), pt(0.2 * s, 1.2, z + 0.95, F), pt(0.25 * s, -0.2, z + 1.1, F), pt(0.1 * s, -2, z + 0.9, F)], l0)
  return {
    down: [W(from, l0), lift, ...feed(path(1.75), path(0), 9, (p, t) => W(p, l0 + (l1 - l0) * t))],
    tight: feed(path(0), tight, 9, (p, t) => W(p, l1 + (l2 - l1) * t)),
  }
}

const narrowTight = N([...neckL.slice(0, 2), pt(-0.78, 1.72, -0.08, [-0.5, 0.2, 1]), pt(-0.32, 0.38 + y, 0, F, 0.85), pt(0, 0.02 + y, 0, F, 0.7), pt(0.02, -0.8 + y, 0, F), pt(0.02, -2, 0, F)])
const tightStart = [...neckR.slice(0, 2), pt(0.78, 1.72, -0.08, [0.5, 0.2, 1]), pt(0.4, 0.44 + y, 0.06, F, 0.85), pt(0, 0.16 + y, 0.18, F, 0.85)]
const tightEdge = (s: Side) => flip([pt(-0.32, 0.02 + y, 0.02, L, 0.7), pt(0, -0.02 + y, -0.16, B, 0.7)], s)
const tightInto = (s: Side, o = 1, deep = 0) => flip([
  pt(-0.37, 0.02 + y, 0.04, L, 0.6), pt(-0.3, 0.24 + y, 0.28, F, 0.6), pt(-0.16, 0.46 + y, 0.2, [0, 0.4, 1], 0.55), pt(-0.06, 0.52 + y, 0.02, U, 0.5),
  pt(0.02, 0.44 + y, -0.14, [0, 0.2, -1], 0.5), pt(0.12 * o, 0.28 + y, -0.26 - deep, B, 0.5), pt(0.36 * o, 0.06 + y, -0.24 - deep, B, 0.6),
], s)
const tightBand = (s: Side) => flip([
  pt(0.47, 0.04 + y, 0.04, R, 0.95), pt(0.32, 0.05 + y, 0.5, F, 1.15), pt(0, 0.03 + y, 0.62, F, 1.25), pt(-0.32, 0.05 + y, 0.51, F, 1.15), pt(-0.47, 0.07 + y, 0.06, L, 0.95),
  pt(-0.24, 0.08 + y, -0.24, B, 0.55), pt(-0.12, 0.12 + y, -0.28, B, 0.55), pt(0, 0.2 + y, -0.28, B, 0.55), pt(0, 0.32 + y, -0.22, B, 0.55),
], s)

const begin = (hang: number): Move => ({ title: 'Wide end on your right', detail: 'Like in a mirror. Hang it {cm} cm ({in} in) lower.', hang, wide: still(start), narrow: still(narrow0), camera: [23, -3.4], guide: 0, seconds: 1 })
const cross: Move = { title: 'Cross over the narrow end', detail: 'Wide end goes to your left', wide: crossOver, narrow: [narrow0, narrow1], camera: [16, -1.5], guide: 92, seconds: 1.8 }
const move = (title: string, detail: string, wide: Pose[], camera: [number, number], seconds: number, guide: Move['guide'] = 0): Move => ({ title, detail, wide, camera, seconds, guide, narrow: still(narrow1) })
const UP: Move['guide'] = [[0, -0.2, -0.5], [0, 0.6, -0.4], [0, 1.85, 0]]
const DOWN: Move['guide'] = [[0, 2.2, 0.6], [0, 0.6, 0.45], [0, -1.5, 0.5]]
const PULL: Move['guide'] = [[0.95, -0.3, 0.3], [0.95, 0.4, 0.3], [0.95, 0.9, 0.3]]
const tighten = (wide: Pose[]): Move => ({ title: 'Tighten', detail: 'Hold the narrow end, slide the knot up', wide, narrow: [narrow1, narrowTight], camera: [15.5, -1.1], guide: PULL, seconds: 2.6 })

function half(): Move[] {
  const b = behind(crossed, first, 1, 0.22)
  const behindEnd = [...b.fixed, ...hang(-1, 0.06, -0.2, B)]
  const i = into(behindEnd, b.fixed, -1, 0.48, 0.95)
  const intoEnd = [...i.fixed, ...flip([pt(0.95, -0.7, -0.26, B), pt(1.4, -1.6, -0.15, B), pt(1.85, -2.6, -0.05, B)], -1)]
  const a = across(intoEnd, i.fixed, -1, 0.82)
  const u = up(a.hanging, a.fixed, -1, 1.12, 0.82, 1.3)
  const f = finish(u.hanging, u.fixed, -1, 1.12, 0.82, [...tightStart, ...tightEdge(1), ...tightInto(-1), ...tightBand(-1)])
  return [
    begin(35), cross,
    move('Wrap behind', 'Under the narrow end, back to your right', b.poses, [14.5, -1.15], 2.4),
    move('Up and into the neck loop', 'Over the front, down behind, out to your left', i.poses, [15, -0.3], 4.2),
    move('Across the front', 'Over the knot, to your right', a.poses, [14.5, -1.15], 2.6),
    move('Up through the neck loop', 'From behind, push the tip up and out', u.poses, [14, -0.8], 4.2, UP),
    move('Down behind the front band', 'Tuck the tip through and pull it down', f.down, [14.5, -0.3], 4, DOWN),
    tighten(f.tight),
  ]
}

function full(): Move[] {
  const edge = pt(-0.44, 0, 0.06, L, 0.85)
  const u1 = up(crossed, [...first, edge], 1, 1.0, 0.34, 3.2)
  const side = [...u1.fixed, pt(0.02, 0.94, -0.1, [0, 0.7, -0.7], 0.65), pt(0.1, 1.08, 0.3, U, 0.7), pt(0.32, 0.72, 0.42, F, 0.8)]
  const right = [pt(0.75, -0.2, 0.4, F), pt(1.3, -1.4, 0.4, F), pt(1.75, -2.5, 0.4, F)]
  const b = behind([...side, ...right], side, -1, 0.42)
  const l = reach(side) + 6.2
  const down = [W(u1.hanging, reach(u1.fixed) + 5), W([...side, ...right], l), ...b.poses.slice(1)]
  const i = into([...b.fixed, ...hang(1, 0.06, -0.2, B)], b.fixed, 1, 0.56, 1.12)
  const intoEnd = [...i.fixed, pt(0.95, -0.7, -0.26, B), pt(1.4, -1.6, -0.15, B), pt(1.85, -2.6, -0.05, B)]
  const a = across(intoEnd, i.fixed, 1, 0.92)
  const u = up(a.hanging, a.fixed, 1, 1.26, 0.92, 1.3)
  const tightUp = [
    pt(-0.3, 0.02 + y, 0.02, L, 0.6), pt(-0.18, 0.06 + y, -0.18, B, 0.5), pt(-0.08, 0.1 + y, -0.2, B, 0.5), pt(0, 0.16 + y, -0.2, B, 0.5), pt(0, 0.28 + y, -0.16, B, 0.5),
    pt(0.02, 0.4 + y, -0.06, [0, 0.7, -0.7], 0.5), pt(0.1, 0.46 + y, 0.12, U, 0.55), pt(0.26, 0.32 + y, 0.26, F, 0.6),
    pt(0.36, 0.02 + y, 0.03, R, 0.65), pt(0, -0.02 + y, -0.24, B, 0.65),
  ]
  const f = finish(u.hanging, u.fixed, 1, 1.26, 0.92, [...tightStart, ...tightUp, ...tightInto(1), ...tightBand(1)])
  return [
    begin(40), cross,
    move('Up through the neck loop', 'From behind, then let it fall in front', u1.poses, [15, -0.8], 4.2, UP),
    move('Right, then behind', 'Down on your right, behind, out to your left', down, [15, -1.1], 3.6),
    move('Up and into the neck loop', 'Over the front, down behind, out to your right', i.poses, [15, -0.3], 4.2),
    move('Across the front', 'Over the knot, to your left', a.poses, [14.5, -1.15], 2.6),
    move('Up through the neck loop', 'From behind, push the tip up and out', u.poses, [14, -0.8], 4.2, UP),
    move('Down behind the front band', 'Tuck the tip through and pull it down', f.down, [14.5, -0.3], 4, DOWN),
    tighten(f.tight),
  ]
}

export const halfWindsor = tie('half-windsor', 'Half Windsor', 'Fuller, for most collars', half())
export const windsor = tie('windsor', 'Windsor', 'Wide and formal', full())

/** The Pratt is tied inside out: every normal turned round shows the seam side. */
const inv = (p: Point[]): Point[] => p.map(([x, y, z, nx, ny, nz, q]) => [x, y, z, -nx, -ny, -nz, q])
/** What the inside-out knots share: the crossing under the narrow end, and the parts of the tight knot it leaves. */
function insideOut() {
  const neck = inv(neckR)
  const startOut = W([...neck, pt(0.62, 0.7, 0.05, B), pt(0.56, -0.5, 0.1, B), pt(0.56, -2.4, 0.1, B)])
  const under = [...neck, pt(0.42, 0.78, -0.14, B), pt(0, 0.24, -0.24, B), pt(-0.24, -0.04, -0.24, B, 0.9)]
  const underEnd = [...under, ...hang(1, 0.06, -0.22, B)]
  const underMid = W([...neck, pt(0.5, 0.75, -0.2, B), pt(0.2, -0.3, -0.55, B), pt(-0.1, -2.4, -0.75, B)])
  const narrowOut = (p: Point[]) => N(inv([...neckL, ...p]))
  const n0 = narrowOut([pt(-0.62, 0.7, 0, F), pt(-0.56, -0.5, 0, F), pt(-0.56, -2, 0, F)])
  const n1 = narrowOut([pt(-0.36, 0.72, 0, F), pt(-0.03, 0.05, 0, F, 0.9), pt(0.04, -0.9, 0, F), pt(0.04, -2, 0, F)])
  const nTight = N(inv([...neckL.slice(0, 2), pt(-0.78, 1.72, -0.08, [-0.5, 0.2, 1]), pt(-0.32, 0.38 + y, 0, F, 0.85), pt(0, 0.02 + y, 0, F, 0.7), pt(0.02, -0.8 + y, 0, F), pt(0.02, -2, 0, F)]))
  return {
    under, underEnd,
    tightUnder: [
      ...inv([...neckR.slice(0, 2), pt(0.78, 1.72, -0.08, [0.5, 0.2, 1])]),
      pt(0.4, 0.44 + y, -0.1, B, 0.85), pt(0, 0.16 + y, -0.2, B, 0.85), pt(-0.2, 0.04 + y, -0.2, B, 0.8),
    ],
    opening: (detail: string, cm?: number): Move[] => [
      { title: 'Wide end on your right, inside out', detail, hang: cm, wide: still(startOut), narrow: still(n0), camera: [23, -3.4], guide: 0, seconds: 1 },
      { title: 'Cross under the narrow end', detail: 'Wide end goes to your left', wide: [startOut, underMid, W(underEnd)], narrow: [n0, n1], camera: [16, -1.5], guide: 92, seconds: 1.8 },
    ],
    step: (title: string, detail: string, wide: Pose[], camera: [number, number], seconds: number, guide: Move['guide'] = 0): Move => ({ title, detail, wide, camera, seconds, guide, narrow: still(n1) }),
    closing: (wide: Pose[]): Move => ({ ...tighten(wide), narrow: [n1, nTight] }),
  }
}

/** Two knots that start alike (Lo Ci) and part at the neck loop: the Pratt comes back out on the side it went in from, the Nicky on the other. */
function prattOrNicky(same: boolean): Move[] {
  const { under, underEnd, tightUnder, opening, step, closing } = insideOut()
  const s: Side = same ? -1 : 1
  const i = into(underEnd, under, 1, 0.48, 0.95, same)
  const a = across(i.end, i.fixed, s, 0.82)
  const u = up(a.hanging, a.fixed, s, 1.12, 0.82, 1.3)
  const f = finish(u.hanging, u.fixed, s, 1.12, 0.82, [...tightUnder, ...tightInto(1, same ? -1 : 1), ...tightBand(s)])
  return [
    ...opening('Seam side out, like in a mirror. Hang it {cm} cm ({in} in) lower.', 30),
    step('Up and into the neck loop', `Over the front, down behind, ${same ? 'back out to your left' : 'out to your right'}`, i.poses, [15, -0.3], 4.2),
    step('Across the front', `Over the knot, to your ${same ? 'right' : 'left'}`, a.poses, [14.5, -1.15], 2.6),
    step('Up through the neck loop', 'From behind, push the tip up and out', u.poses, [14, -0.8], 4.2, UP),
    step('Down behind the front band', 'Tuck the tip through and pull it down', f.down, [14.5, -0.3], 4, DOWN),
    closing(f.tight),
  ]
}
/** Lo Ci Lo Ri Co T */
export const prattKnot = tie('pratt', 'Pratt', 'Neat and medium, also called the Shelby', prattOrNicky(true))
/** Lo Ci Ro Li Co T */
export const nickyKnot = tie('nicky', 'Nicky', 'Like the Pratt, but easier to undo', prattOrNicky(false))

/** The Plattsburgh (Lo Ci Ro Ci Lo Ri Co T): once round each side of the neck loop, a wide cone. */
function plattsburgh(): Move[] {
  const { under, underEnd, tightUnder, opening, step, closing } = insideOut()
  const i1 = into(underEnd, under, 1, 0.44, 0.95)
  const i2 = into(i1.end, i1.fixed, -1, 0.58, 1.1, false, 0.1)
  const a = across(i2.end, i2.fixed, -1, 0.92)
  const u = up(a.hanging, a.fixed, -1, 1.26, 0.92, 1.3)
  const f = finish(u.hanging, u.fixed, -1, 1.26, 0.92, [...tightUnder, ...tightInto(1), ...tightInto(-1, 1, 0.06), ...tightBand(-1)])
  return [
    ...opening('Seam side out, like in a mirror. Hang it {cm} cm ({in} in) lower.', 35),
    step('Up and into the neck loop', 'Over the front, down behind, out to your right', i1.poses, [15, -0.3], 4.2),
    step('Again from the right', 'Up the front, into the loop, out to your left', i2.poses, [15, -0.3], 4.2),
    step('Across the front', 'Over the knot, to your right', a.poses, [14.5, -1.15], 2.6),
    step('Up through the neck loop', 'From behind, push the tip up and out', u.poses, [14, -0.8], 4.2, UP),
    step('Down behind the front band', 'Tuck the tip through and pull it down', f.down, [14.5, -0.3], 4, DOWN),
    closing(f.tight),
  ]
}
export const plattsburghKnot = tie('plattsburgh', 'Plattsburgh', 'A wide cone, for thin ties', plattsburgh())

/** The Oriental (small knot, Lo Ri Co T): the Pratt's start, then straight across and through. */
function oriental(): Move[] {
  const { under, underEnd, tightUnder, opening, step, closing } = insideOut()
  const a = across(underEnd, under, -1, 0.5)
  const u = up(a.hanging, a.fixed, -1, 1.0, 0.5, 1.3)
  const f = finish(u.hanging, u.fixed, -1, 1.0, 0.5, [...tightUnder, ...tightBand(-1)])
  return [
    ...opening('Seam side out, like in a mirror. Wide end well below the narrow one.'),
    step('Across the front', 'Over the narrow end, to your right', a.poses, [14.5, -1.15], 2.6),
    step('Up through the neck loop', 'From behind, push the tip up and out', u.poses, [14, -0.8], 4.2, UP),
    step('Down behind the front band', 'Tuck the tip through and pull it down', f.down, [14.5, -0.3], 4, DOWN),
    closing(f.tight),
  ]
}
export const orientalKnot = tie('oriental', 'Oriental', 'The smallest, for thick ties', oriental())

const tightTurn = (s: Side) => flip([
  pt(0.4, 0.04 + y, 0.02, R, 0.8), pt(0.24, 0.04 + y, 0.28, F, 0.85), pt(0, 0.03 + y, 0.34, F, 0.9), pt(-0.26, 0.04 + y, 0.26, F, 0.85),
  pt(-0.4, 0.04 + y, 0.02, L, 0.75), pt(0, 0 + y, -0.24, B, 0.7),
], s)

/** The Kelvin (Lo Ri Lo Ri Co T): the Oriental with one more turn round the narrow end. */
function kelvin(): Move[] {
  const { under, underEnd, tightUnder, opening, step, closing } = insideOut()
  const a1 = across(underEnd, under, -1, 0.42)
  const b = behind(a1.hanging, a1.fixed.slice(0, -1), -1, 0.4)
  const a2 = across([...b.fixed, ...hang(1, 0.06, -0.2, B)], b.fixed, -1, 0.72)
  const u = up(a2.hanging, a2.fixed, -1, 1.1, 0.72, 1.3)
  const f = finish(u.hanging, u.fixed, -1, 1.1, 0.72, [...tightUnder, ...tightTurn(-1), ...tightBand(-1)])
  return [
    ...opening('Seam side out, like in a mirror. Hang it {cm} cm ({in} in) lower.', 33),
    step('Across the front', 'Over the narrow end, to your right', a1.poses, [14.5, -1.15], 2.6),
    step('Wrap behind', 'Under the narrow end, back to your left', b.poses, [14.5, -1.15], 2.4),
    step('Across the front again', 'Over the first turn, to your right', a2.poses, [14.5, -1.15], 2.6),
    step('Up through the neck loop', 'From behind, push the tip up and out', u.poses, [14, -0.8], 4.2, UP),
    step('Down behind the front band', 'Tuck the tip through and pull it down', f.down, [14.5, -0.3], 4, DOWN),
    closing(f.tight),
  ]
}
export const kelvinKnot = tie('kelvin', 'Kelvin', 'A fuller four-in-hand, for thin ties', kelvin())

/** The Victoria (Li Ro Li Ro Li Co T): the four-in-hand with one more turn round the narrow end. */
function victoria(): Move[] {
  const b1 = behind(crossed, first, 1, 0.22)
  const a1 = across([...b1.fixed, ...hang(-1, 0.06, -0.2, B)], b1.fixed, 1, 0.42)
  const b2 = behind(a1.hanging, a1.fixed.slice(0, -1), 1, 0.4)
  const a2 = across([...b2.fixed, ...hang(-1, 0.06, -0.2, B)], b2.fixed, 1, 0.72)
  const u = up(a2.hanging, a2.fixed, 1, 1.1, 0.72, 1.3)
  const f = finish(u.hanging, u.fixed, 1, 1.1, 0.72, [...tightStart, ...tightEdge(1), ...tightTurn(1), ...tightBand(1)])
  return [
    begin(33), cross,
    move('Wrap behind', 'Under the narrow end, back to your right', b1.poses, [14.5, -1.15], 2.4),
    move('Across the front', 'Over the first turn, to your left', a1.poses, [14.5, -1.15], 2.6),
    move('Wrap behind again', 'Under the narrow end, back to your right', b2.poses, [14.5, -1.15], 2.4),
    move('Across the front again', 'Over both turns, to your left', a2.poses, [14.5, -1.15], 2.6),
    move('Up through the neck loop', 'From behind, push the tip up and out', u.poses, [14, -0.8], 4.2, UP),
    move('Down behind the front band', 'Tuck the tip through and pull it down', f.down, [14.5, -0.3], 4, DOWN),
    tighten(f.tight),
  ]
}
export const victoriaKnot = tie('victoria', 'Victoria', 'A long, thick four-in-hand', victoria())
