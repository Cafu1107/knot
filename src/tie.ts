import { line, type Guide } from './guide'
import { blend, lay, SAMPLES, STRIDE, type Point, type Pose, type V3 } from './ribbon'

export interface Move {
  title: string
  detail: string
  wide: Pose[]
  narrow: Pose[]
  camera: [number, number]
  /** Arrow: a sample of the wide end to follow, or a curve of its own */
  guide: number | [V3, V3, V3]
  seconds: number
  hang?: number
}

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export const tip = (left: number, half: number) => Math.min(1, left / (half * 1.05))
export const wideHalf = (left: number) => { const h = 0.56 - 0.36 * smooth(2.2, 7.2, left); return h * tip(left, h) }
export const narrowHalf = (left: number) => { const h = 0.26 - 0.06 * smooth(0.6, 2.6, left); return h * tip(left, h) }
/** The strip is let out while it runs through the knot, so the end always clears it. */
export const W = (p: Point[], length = 11.2) => lay(p, length, wideHalf)
export const N = (p: Point[]) => lay(p, 6.6, narrowHalf)
export const between = (a: number, b: number) => (p: Point[], t: number) => W(p, a + (b - a) * t)

export const F = [0, 0, 1] as const, B = [0, 0, -1] as const, L = [-1, 0, 0] as const, R = [1, 0, 0] as const, U = [0, 1, 0] as const
export type Dir = readonly [number, number, number]
export const pt = (x: number, y: number, z: number, n: Dir, q = 1): Point => [x, y, z, n[0], n[1], n[2], q]

export const neckR = [pt(0, 2.35, -2.2, B), pt(1.1, 2.15, -1.2, R), pt(0.86, 1.6, -0.05, [0.5, 0.2, 1])]
export const neckL = [pt(0, 2.35, -2.2, B), pt(-1.1, 2.15, -1.2, L), pt(-0.86, 1.6, -0.05, [-0.5, 0.2, 1])]

export const narrow0 = N([...neckL, pt(-0.62, 0.7, 0, F), pt(-0.56, -0.5, 0, F), pt(-0.56, -2, 0, F)])
export const narrow1 = N([...neckL, pt(-0.36, 0.72, 0, F), pt(-0.03, 0.05, 0, F, 0.9), pt(0.04, -0.9, 0, F), pt(0.04, -2, 0, F)])
export const start = W([...neckR, pt(0.62, 0.7, 0.05, F), pt(0.56, -0.5, 0.1, F), pt(0.56, -2.4, 0.1, F)])
export const still = (p: Pose) => [p, p]

export function tie(id: string, name: string, use: string, moves: Move[], twoFaced = false): Guide {
  const wide = new Float32Array(SAMPLES * STRIDE), narrow = new Float32Array(SAMPLES * STRIDE)
  return {
    id, name, use, group: 'Ties',
    steps: moves.map((m) => {
      let arrow: V3[] | undefined
      const guide = m.guide
      const path = () => arrow ??= typeof guide === 'number'
        ? Array.from({ length: 41 }, (_, i): V3 => {
            blend(m.wide, i / 40, wide)
            const o = guide * STRIDE
            return [wide[o], wide[o + 1], wide[o + 2] + 0.08]
          })
        : line(guide[0], guide[1], guide[2], 40)
      return {
        title: m.title, detail: m.detail, camera: m.camera, seconds: m.seconds, hang: m.hang,
        scene(t) {
          const shown = guide && t < (typeof guide === 'number' ? 0.98 : 0.12) ? path() : undefined
          blend(m.wide, t, wide)
          blend(m.narrow, t, narrow)
          return { shirt: true, twoFaced, arrow: shown, ribbons: [{ pose: narrow, look: 'narrow' }, { pose: wide, look: 'wide' }] }
        },
      }
    }),
  }
}
