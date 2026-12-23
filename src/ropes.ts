import type { Guide, Scene, Step } from './guide'
import type { V3 } from './ribbon'
import { baked, FRAMES, POINTS } from './rope-data'

type Text = [title: string, detail: string]
const BLUE: [number, number] = [2, 2], ORANGE: [number, number] = [-1, -1]
/** Both ends move at once here, and the arrow follows the orange one, the first. */
const PARCEL = new Set(['square-knot', 'granny'])

function rope(id: string, name: string, use: string, camera: [number, number], texts: Text[]): Guide {
  const b = baked[id]
  let decoded: Int16Array | null = null
  const data = () => decoded ??= new Int16Array(Uint8Array.from(atob(b.data), (c) => c.charCodeAt(0)).buffer)
  const node = (frame: number, r: number, i: number): V3 => {
    const o = ((frame * b.ropes + r) * POINTS + Math.min(POINTS - 1, Math.max(0, i))) * 3, d = data()
    return [d[o] / 4000, d[o + 1] / 4000, d[o + 2] / 4000]
  }
  const curve = (r: number, x: number, from: number, to: number, n: number): V3[] => {
    const f = Math.min(FRAMES - 2, Math.floor(x)), w = x - f
    const key = Array.from({ length: POINTS + 2 }, (_, i): V3 => {
      const a = node(f, r, i - 1)
      if (!w) return a
      const c = node(f + 1, r, i - 1)
      return [a[0] + (c[0] - a[0]) * w, a[1] + (c[1] - a[1]) * w, a[2] + (c[2] - a[2]) * w]
    })
    return Array.from({ length: n + 1 }, (_, i): V3 => {
      const s = (from + (to - from) * i / n) * (POINTS - 1), k = Math.min(POINTS - 2, Math.floor(s)), u = s - k
      const [p, q, v, z] = [key[k], key[k + 1], key[k + 2], key[Math.min(POINTS + 1, k + 3)]]
      return [0, 1, 2].map((c) => 0.5 * (2 * q[c] + (v[c] - p[c]) * u + (2 * p[c] - 5 * q[c] + 4 * v[c] - z[c]) * u * u + (3 * q[c] - p[c] - 3 * v[c] + z[c]) * u * u * u)) as V3
    })
  }
  const scene = (frame: number, ends: number[]): Scene => ({
    bar: b.bar,
    ropes: ends.map((end, r) => ({
      points: curve(r, frame, 0, end, 220),
      length: b.lengths[r] * end,
      tint: b.ropes > 1 ? (r === (PARCEL.has(id) ? 1 : 0) ? BLUE : ORANGE) : [b.stops[0][0] / end - 0.01, b.stops[0][0] / end + 0.01],
    })),
  })
  const last = b.stops.length - 1
  const steps = texts.map(([title, detail], i): Step => i < last
    ? {
        title, detail, camera, seconds: 2.4,
        scene(t) {
          const ends = b.stops[i].map((a, r) => a + (b.stops[i + 1][r] - a) * t)
          const moving = ends.flatMap((_, r) => b.stops[i + 1][r] > b.stops[i][r] ? [r] : [])
          const lead = moving.length > 1 ? 0 : moving[0]
          const to = b.stops[i + 1][lead], out = scene(0, ends)
          if (to - ends[lead] > 0.03) out.arrow = curve(lead, 0, ends[lead] + 0.012, to - 0.012, 40)
          return out
        },
      }
    : { title, detail, camera, seconds: 2.6, scene: (t) => scene(t * (FRAMES - 1), b.stops[last]) })
  return { id, name, use, group: 'Ropes', steps }
}

export const ropes: Guide[] = [
  rope('bowline', 'Bowline', 'A loop that will not slip', [16, -0.7], [
    ['Make a small loop', 'The working end crosses on top'],
    ['Up through the loop', 'From behind. Leave a big loop below'],
    ['Around the back', 'Pass behind the standing part'],
    ['Back down the loop', 'In the way it came out'],
    ['Pull tight', 'Hold the end, pull the standing part'],
  ]),
  rope('square-knot', 'Square knot', 'Ties two ends of a parcel', [13, 0], [
    ['Left over right', 'Then under, and up'],
    ['Right over left', 'The same again, mirrored'],
    ['Pull tight', 'Two flat loops, side by side'],
  ]),
  rope('granny', 'Granny knot', 'The common mistake: it slips or jams', [13, 0], [
    ['Left over right', 'Then under, and up. Right so far'],
    ['Left over right again', 'The mistake: this one should be mirrored'],
    ['Pull, and look', 'The ends stick out across the rope'],
  ]),
  rope('fishermans', "Fisherman's knot", 'Joins two thin lines end to end', [13, 0], [
    ['Wrap the orange around', 'In front of both lines, then behind'],
    ['Through its own loop', 'Under the turn you just made'],
    ['Same with the blue', 'Wrap it around the orange line'],
    ['Through its own loop', 'Like the orange one, mirrored'],
    ['Pull tight', 'Pull both long lines until the knots meet'],
  ]),
  rope('two-half-hitches', 'Two half hitches', 'Hangs a line on a pole', [14, -0.9], [
    ['Over the pole', 'Front to back, then down'],
    ['Cross in front', 'Over the standing part'],
    ['Behind, then out', 'Come out through the gap'],
    ['Do it once more', 'Same way, just below'],
    ['Pull tight', 'Slide both turns up to the pole'],
  ]),
  rope('taut-line', 'Taut-line hitch', 'Adjustable tent line', [15.5, -1.2], [
    ['Around the pole', 'Front to back, then down'],
    ['Wrap inside the loop', 'Once around the standing part'],
    ['Wrap again', 'Above the first, towards the pole'],
    ['One turn below', 'Outside the loop, same direction'],
    ['Pull tight', 'Slide it to set the tension'],
  ]),
  rope('clove-hitch', 'Clove hitch', 'Fast start on a post', [12.5, 0], [
    ['Over the pole', 'Front to back'],
    ['Cross over', 'Up across the first turn'],
    ['Around, then under', 'Behind the pole, beneath the cross'],
    ['Pull tight', 'Pull both ends'],
  ]),
  rope('sheet-bend', 'Sheet bend', 'Joins two different ropes', [13.5, 0], [
    ['Up through the fold', 'From behind. Fold the thicker rope'],
    ['Around the back', 'Behind both legs of the fold'],
    ['Under itself', 'Over the fold, beneath its own rope'],
    ['Pull tight', 'Hold the fold, pull the orange rope'],
  ]),
  rope('figure-eight', 'Figure eight', 'Stops a rope slipping out', [13, 0], [
    ['Make a loop', 'Cross over the standing part'],
    ['Go behind', 'Around the back of it'],
    ['Through the loop', 'In at the front, out at the back'],
    ['Pull tight', 'Pull both ends'],
  ]),
]
