import type { Pose, V3 } from './ribbon'

export interface Scene {
  ribbons?: { pose: Pose; look: 'wide' | 'narrow' }[]
  ropes?: { points: V3[]; length: number; tint: [from: number, to: number] }[]
  bar?: boolean
  shirt?: boolean
  /** Both sides of the fabric look the same */
  twoFaced?: boolean
  arrow?: V3[]
}
export interface Step {
  title: string
  detail: string
  /** Distance and centre height of the camera */
  camera: [number, number]
  seconds: number
  /** How many cm lower the wide end hangs, for {cm} and {in} in the text; adjusted to the wearer's height */
  hang?: number
  scene(t: number): Scene
}
export interface Guide {
  id: string
  name: string
  use: string
  group: 'Ties' | 'Ropes'
  steps: Step[]
}
export const line = (a: V3, b: V3, c: V3, n = 16): V3[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t
  return [0, 1, 2].map((k) => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]) as V3
})
