import { feed, lay, reach, type Point, type Pose } from './ribbon'
import { B, F, L, neckL, neckR, pt, R, still, tie, U, type Move } from './tie'
import { upPath } from './windsor'

const bump = (x: number, at: number, w: number) => Math.exp(-(((x - at) / w) ** 2))
/** Flared end, waist where the bow is pinched, a second flare where it folds, then the thin neck band. */
const half = (left: number) => (0.17 + 0.36 * bump(left, 0.15, 0.75) + 0.36 * bump(left, 2.65, 0.75)) * Math.min(1, 0.55 + left * 5)
const S = (p: Point[], length: number) => lay(p, length, half)
const DOWN = [0, -1, 0] as const

const blueNeck = [...neckL, pt(-0.36, 0.72, 0, F), pt(-0.03, 0.05, 0, F, 0.9)]
const hang = [...blueNeck, pt(0, -0.35, 0.1, F), pt(0, -0.7, 0.12, F), pt(0, -1.1, 0.12, F), pt(0, -1.6, 0.12, F), pt(0, -2.1, 0.12, F), pt(0, -2.7, 0.12, F), pt(0, -3.2, 0.12, F), pt(0, -3.8, 0.12, F)]
const lifted = [...blueNeck, pt(0, -0.35, 0.16, F, 0.9), pt(-0.3, -0.6, 0.5, F), pt(-0.65, -0.85, 0.85, F), pt(-0.95, -1.15, 0.8, [-0.8, -0.6, 0]), pt(-0.55, -1.2, 0.62, B), pt(0.1, -1.25, 0.65, B), pt(0.75, -1.35, 0.7, B), pt(1.3, -1.45, 0.75, B)]
const bow = [...blueNeck, pt(0, -0.28, 0.2, F, 0.85), pt(-0.34, -0.1, 0.68, F, 0.9), pt(-0.85, 0.04, 0.86, F), pt(-1.36, 0.05, 0.76, L), pt(-0.85, 0.05, 0.64, B), pt(0, 0.04, 0.58, B), pt(0.8, 0.04, 0.62, B), pt(1.32, 0.04, 0.66, B)]
const blueLength = reach(bow) + 0.1, orangeLength = blueLength + 1.5
const blueStart = S([...neckL, pt(-0.62, 0.7, 0, F), pt(-0.56, -0.5, 0, F), pt(-0.56, -2, 0, F)], blueLength)
const BLUE = (p: Point[]) => S(p, blueLength)
const blueHang = BLUE(hang), blueBow = BLUE(bow)
const fold = [...feed(hang, lifted, 6, BLUE), ...feed(lifted, bow, 6, BLUE).slice(1)]

const O = (p: Point[]) => S(p, orangeLength)
const orangeStart = O([...neckR, pt(0.62, 0.7, 0.05, F), pt(0.56, -0.5, 0.1, F), pt(0.56, -2.4, 0.1, F)])
const overMid = O([...neckR, pt(0.5, 0.75, 0.2, F), pt(0.2, -0.3, 0.6, F), pt(-0.1, -2.4, 0.8, F)])
const first = [...neckR, pt(0.42, 0.78, 0.14, F), pt(0, 0.24, 0.24, F)]
const over = O([...first, pt(-0.5, -0.36, 0.26, F), pt(-1.2, -1.5, 0.3, F), pt(-1.7, -2.6, 0.3, F)])

const edge = pt(-0.44, 0, 0.06, L, 0.95)
const looped = [...first, edge, ...upPath(0, 1)]
const raised = [pt(0, 1.0, -0.06, [0, 0.3, -1], 0.95), pt(0.12, 1.5, 0.12, B), pt(0.4, 2.3, 0.5, B), pt(0.75, 3.2, 0.9, B)]
const upEdge = O([...first, pt(-0.46, -0.05, 0.12, L), pt(-0.66, -1, -0.1, L), pt(-0.72, -3, -0.2, L)])
const upMid = O([...first, edge, pt(-0.36, -0.7, -0.4, B), pt(-0.1, -1.6, -0.7, B), pt(0.5, -3, -0.8, B)])
const upTurn = O([...first, edge, pt(-0.4, -0.9, -0.45, B), pt(0.1, -1.9, -0.75, B), pt(1.2, -2.3, -0.75, B), pt(2.6, -1.9, -0.6, B)])
const through = feed([...first, edge, ...upPath(1.1, 1), ...raised], [...looped, ...raised], 9, O)

const top = [pt(0, 1.0, -0.06, [0, 0.4, -0.8], 0.95), pt(0, 1.16, 0.4, U), pt(0, 0.72, 1.0, F), pt(0, 0.1, 1.14, F, 0.95)]
const tailed = (p: Point[]) => [...looped, ...top, ...p]
const dropped = tailed([pt(0, -0.45, 1.06, F), pt(0, -0.8, 1.0, F), pt(0, -1.1, 0.95, F), pt(0, -1.5, 0.95, F), pt(0, -1.9, 0.95, F), pt(0, -2.3, 0.95, F), pt(0, -2.8, 0.95, F), pt(0, -3.4, 0.95, F)])
const dropMid = O([...looped, pt(0, 1.05, -0.06, [0, 0.4, -0.8], 0.95), pt(0.05, 1.7, 0.6, U), pt(0.1, 1.5, 1.7, F), pt(0.1, 0.2, 2.1, F), pt(0, -1.6, 1.7, F)])
/** The folded end, moved as one piece. */
const folded = (dx: number, y: number, z: number, lead: Point[]): Point[] => tailed([
  ...lead, pt(0.62 + dx, y - 0.02, z - 0.06, B), pt(1.34 + dx, y, z + 0.04, R), pt(0.66 + dx, y, z + 0.12, F), pt(-0.1 + dx, y, z + 0.1, F), pt(-0.85 + dx, y, z + 0.12, F), pt(-1.36 + dx, y, z + 0.14, F),
])
const bent = folded(0, -1.55, 1.1, [pt(0, -0.45, 1.1, F), pt(0.05, -1.1, 1.05, F)])
const below = folded(-1.5, -1.25, 0.4, [pt(0, -0.5, 0.95, [0, -0.6, 0.8]), pt(-0.2, -0.85, 0.5, [0, -0.6, -0.5])])
const beside = folded(-1.5, -0.1, 0.36, [pt(0, -0.42, 0.92, [0, -0.7, 0.7]), pt(-0.12, -0.5, 0.42, DOWN)])
const pushed = folded(0, 0.02, 0.36, [pt(0, -0.4, 0.9, [0, -0.7, 0.7]), pt(0, -0.42, 0.42, DOWN)])

const long = reach([...pushed]) + 0.1
const stretch = (a: number, b: number) => (p: Point[], t: number) => S(p, a + (b - a) * t)
const tuck: Pose[] = [
  ...feed(dropped, bent, 6, stretch(orangeLength, long)),
  ...feed(bent, below, 5, stretch(long, long)).slice(1),
  ...feed(below, beside, 5, stretch(long, long)).slice(1),
  ...feed(beside, pushed, 6, stretch(long, long)).slice(1),
]

const RISE = 1.06
const raise = (p: Point[], neck: Point[], squeeze: number, spread: number): Point[] => p.map((q, i) => i < 3
  ? neck[i]
  : [q[0] * (i < 5 ? 0.85 : i >= p.length - 6 ? spread : 1), q[1] * (i >= p.length - 6 ? 1 : q[1] > 0 ? 0.42 : 0.75) + RISE, q[2] * 0.8, q[3], q[4], q[5], q[6] * (i < p.length - 6 ? squeeze : 1)])
const collar = (p: Point[], s: 1 | -1) => [...p.slice(0, 2), pt(0.78 * s, 1.72, -0.08, [0.5 * s, 0.2, 1])]
const blueTight = raise(bow, collar(neckL, -1), 0.9, 1), orangeTight = raise(pushed, collar(neckR, 1), 0.85, 1.12)
const orangeEnd = reach(orangeTight) + 0.1, blueEnd = reach(blueTight) + 0.1

const moves: Move[] = [
  { title: 'Longer end on your right', detail: 'Like in a mirror. Hang it 4 cm (1.5 in) lower.', wide: still(orangeStart), narrow: still(blueStart), camera: [22, -3.15], guide: 0, seconds: 1 },
  { title: 'Cross over the short end', detail: 'Long end goes to your left', wide: [orangeStart, overMid, over], narrow: [blueStart, blueHang], camera: [19.5, -2.4], guide: 100, seconds: 1.8 },
  { title: 'Up through the neck loop', detail: 'From behind. Leave it up there', wide: [over, upEdge, upMid, upTurn, ...through], narrow: still(blueHang), camera: [15, -0.5], guide: [[0, -0.2, -0.5], [0, 0.6, -0.4], [0, 1.85, 0]], seconds: 3.8 },
  { title: 'Fold the short end', detail: 'Into a bow, flat across the front', wide: still(through[8]), narrow: fold, camera: [13, -0.4], guide: [[0.2, -2.4, 0.6], [-1.5, -2, 0.9], [-1.5, -0.4, 0.9]], seconds: 2.8 },
  { title: 'Drop the long end', detail: 'Straight down over the middle', wide: [through[8], dropMid, O(dropped)], narrow: still(blueBow), camera: [13.5, -0.5], guide: [[0.3, 2.1, 1.3], [0, 1.4, 2], [0, -1.6, 1.4]], seconds: 2.2 },
  { title: 'Fold it, push it through', detail: 'Behind the first bow, from your left', wide: tuck, narrow: still(blueBow), camera: [13, -0.5], guide: 0, seconds: 5 },
  { title: 'Pull it even', detail: 'Tug the folded sides, not the ends', wide: feed(pushed, orangeTight, 7, stretch(long, orangeEnd)), narrow: feed(bow, blueTight, 7, stretch(blueLength, blueEnd)), camera: [11, 0.2], guide: 0, seconds: 2.4 },
]
export const bowTie = tie('bow-tie', 'Bow tie', 'The real one, not clip-on', moves, true)
