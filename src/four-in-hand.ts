import { feed, type Point } from './ribbon'
import { B, between, F, L, N, narrow0, narrow1, neckL, neckR, pt, R, start, still, tie, U, W } from './tie'


const overMid = W([...neckR, pt(0.5, 0.75, 0.2, F), pt(0.2, -0.3, 0.6, F), pt(-0.1, -2.4, 0.8, F)])

const first = [...neckR, pt(0.42, 0.78, 0.14, F), pt(0.0, 0.24, 0.24, F)]
const left1 = pt(-0.42, 0.0, 0.04, L)
const back1 = pt(0, -0.06, -0.22, B, 0.9)
const right1 = pt(0.44, 0.04, 0.02, R, 0.9)
const over = W([...first, pt(-0.5, -0.36, 0.26, F), pt(-1.2, -1.5, 0.3, F), pt(-1.7, -2.6, 0.3, F)])

const behindEdge = W([...first, pt(-0.44, -0.12, 0.1, L), pt(-0.62, -1, -0.1, L), pt(-0.7, -3, -0.2, L)])
const behindMid = W([...first, left1, pt(-0.1, -0.35, -0.35, B), pt(0.1, -1.2, -0.6, B), pt(0.15, -3, -0.7, B)])
const behind = W([...first, left1, back1, pt(0.55, -0.36, -0.16, B), pt(1.2, -1.5, -0.05, B), pt(1.7, -2.6, 0, B)])

const wrap = [...first, left1, back1, right1, pt(0.3, 0.06, 0.5, F, 0.95)]
const frontEdge = W([...first, left1, back1, pt(0.46, -0.1, 0, R), pt(0.62, -1, 0.15, R), pt(0.7, -3, 0.25, R)])
const frontMid = W([...wrap, pt(0.1, -0.3, 0.6, F), pt(0, -1.2, 0.85, F), pt(-0.05, -3, 0.9, F)])
const band = pt(0, 0.08, 0.6, F, 0.95)
const front = W([...wrap, band, pt(-0.58, -0.3, 0.5, F), pt(-1.25, -1.45, 0.4, F), pt(-1.75, -2.55, 0.4, F)])

const left2 = pt(-0.5, 0.12, 0.12, L, 0.85)
const banded = [...wrap, band, pt(-0.32, 0.1, 0.52, F, 0.9), left2]
const upEdge = W([...wrap, band, pt(-0.5, -0.05, 0.2, L), pt(-0.66, -1, -0.1, L), pt(-0.72, -3, -0.2, L)])
const upMid = W([...banded, pt(-0.35, -0.7, -0.4, B), pt(-0.1, -1.6, -0.7, B), pt(0.5, -3, -0.8, B)])
const upTurn = W([...banded, pt(-0.4, -0.9, -0.45, B), pt(0.1, -1.9, -0.75, B), pt(1.2, -2.3, -0.75, B), pt(2.6, -1.9, -0.6, B)])
const upPath = (d: number): Point[] => [
  ...banded,
  pt(-0.32 - 0.2 * d, 0.02 - 1.35 * d, -0.4, B, 0.75),
  pt(-0.12 + 0.17 * d, 0.0 - 2.15 * d, -0.42 - 0.2 * d, B, 0.75),
  pt(0.0 + 0.5 * d, 0.16 - 1.45 * d, -0.4, B, 0.75),
  pt(0, 0.6, -0.26, B, 0.7),
]
const above = [pt(0, 1.0, 0.0, [0, 0.7, -0.7], 0.7), pt(0, 1.22, 0.45, U, 0.8)]
const upHang = [...above, pt(0, 0.7, 1.0, F, 0.9), pt(0, -0.6, 1.1, F), pt(0, -3, 1.1, F)]
const upFeed = feed([...upPath(1.25), ...upHang], [...upPath(0), ...upHang], 9, between(11.2, 12.2))

const downPath = (h: number): Point[] => [
  ...upPath(0),
  pt(0, 0.98 + 0.9 * h, -0.02, [0, 0.3 + 0.2 * (1 - h), -0.8], 0.7),
  pt(0.12 * h, 1.2 + 1.3 * h, 0.3, U, 0.7),
  pt(0.24 * h, 0.95 + 0.9 * h, 0.58, F, 0.7),
  pt(0, 0.45, 0.4, F, 0.55),
  pt(0, 0.05, 0.36, F, 0.5),
  pt(0, -0.5, 0.38, F, 0.7),
  pt(0, -1.2, 0.42, F),
  pt(0, -3, 0.36, F),
]
const downLift = W([...upPath(0), pt(0, 1.3, -0.02, [0, 0.4, -0.8], 0.7), pt(0.05, 1.9, 0.6, U, 0.8), pt(0.2, 1.2, 1.5, F), pt(0.25, -0.2, 1.7, F), pt(0.1, -2, 1.5, F)], 12.2)
const downFeed = feed(downPath(1.75), downPath(0), 9, between(12.2, 13.9))

const y = 1.02
const tight: Point[] = [
  ...neckR.slice(0, 2),
  pt(0.78, 1.72, -0.08, [0.5, 0.2, 1]),
  pt(0.34, 0.36 + y, 0.06, F, 0.85),
  pt(0.0, 0.14 + y, 0.18, F, 0.85),
  pt(-0.26, 0.02 + y, 0.02, L, 0.8),
  pt(0, -0.02 + y, -0.14, B, 0.8),
  pt(0.4, 0.03 + y, 0.04, R, 0.9),
  pt(0.27, 0.03 + y, 0.4, F, 1.05),
  pt(0, 0.03 + y, 0.5, F, 1.15),
  pt(-0.27, 0.05 + y, 0.41, F, 1.05),
  pt(-0.4, 0.06 + y, 0.06, L, 0.9),
  pt(-0.2, 0.06 + y, -0.2, B, 0.6),
  pt(-0.1, 0.1 + y, -0.24, B, 0.6),
  pt(0, 0.18 + y, -0.24, B, 0.6),
  pt(0, 0.3 + y, -0.18, B, 0.6),
  pt(0, 0.38 + y, -0.04, [0, 0.5, -0.8], 0.55),
  pt(0, 0.41 + y, 0.1, U, 0.55),
  pt(0, 0.36 + y, 0.2, F, 0.45),
  pt(0, 0.18 + y, 0.24, F, 0.36),
  pt(0, -0.15 + y, 0.25, F, 0.38),
  pt(0, -0.5 + y, 0.3, F, 0.52),
  pt(0, -1.4 + y, 0.32, F, 0.8),
  pt(0, -3, 0.3, F),
]
const tightFeed = feed(downPath(0), tight, 9, between(13.9, 11.6))
const narrowTight = N([...neckL.slice(0, 2), pt(-0.78, 1.72, -0.08, [-0.5, 0.2, 1]), pt(-0.3, 0.36 + y, 0, F, 0.85), pt(0, 0.02 + y, 0, F, 0.7), pt(0.02, -0.8 + y, 0, F), pt(0.02, -2, 0, F)])

export const fourInHand = tie('four-in-hand', 'Four-in-hand', 'The everyday tie knot', [
  { title: 'Wide end on your right', detail: 'Like in a mirror. Hang it {cm} cm ({in} in) lower.', hang: 30, wide: still(start), narrow: still(narrow0), camera: [23, -3.4], guide: 0, seconds: 1 },
  { title: 'Cross over the narrow end', detail: 'Wide end goes to your left', wide: [start, overMid, over], narrow: [narrow0, narrow1], camera: [16, -1.5], guide: 92, seconds: 1.8 },
  { title: 'Wrap behind', detail: 'Under the narrow end, back to your right', wide: [over, behindEdge, behindMid, behind], narrow: still(narrow1), camera: [14.5, -1.15], guide: 96, seconds: 2.4 },
  { title: 'Across the front', detail: 'Over the knot, to your left again', wide: [behind, frontEdge, frontMid, front], narrow: still(narrow1), camera: [14.5, -1.15], guide: 104, seconds: 2.4 },
  { title: 'Up through the neck loop', detail: 'From behind, push the tip up and out', wide: [front, upEdge, upMid, upTurn, ...upFeed], narrow: still(narrow1), camera: [13.5, -0.95], guide: [[0, -0.2, -0.5], [0, 0.6, -0.4], [0, 1.75, 0]], seconds: 4.2 },
  { title: 'Down behind the front band', detail: 'Tuck the tip through and pull it down', wide: [upFeed[8], downLift, ...downFeed], narrow: still(narrow1), camera: [14.5, -0.3], guide: [[0, 2.2, 0.5], [0, 0.6, 0.36], [0, -1.5, 0.45]], seconds: 4 },
  { title: 'Tighten', detail: 'Hold the narrow end, slide the knot up', wide: tightFeed, narrow: [narrow1, narrowTight], camera: [15.5, -1.1], guide: [[0.85, -0.3, 0.3], [0.85, 0.4, 0.3], [0.85, 0.9, 0.3]], seconds: 2.6 },
])
