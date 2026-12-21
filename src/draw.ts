import { line, type Scene } from './guide'
import { Renderer, type Line, type Look } from './render'
import type { V3 } from './ribbon'

const LOOKS: Record<'wide' | 'narrow', Look> = {
  wide: { face: [1, 0.62, 0.16], stripe: [1, 0.88, 0.6], back: [0.5, 0.27, 0.1] },
  narrow: { face: [0.16, 0.68, 0.95], stripe: [0.7, 0.93, 1], back: [0.08, 0.3, 0.45] },
}
const INK: V3 = [0.36, 0.38, 0.42]
const mirror = (l: V3[]): V3[] => l.map(([x, y, z]) => [-x, y, z])
const shirt: Line[] = [
  line([0.82, 3.6, -0.9], [0.78, 2.9, -0.9], [0.86, 2.45, -0.9]),
  line([0.98, 2.5, -0.9], [1.5, 1.6, -0.6], [1.34, 0.72, -0.35]),
  line([1.34, 0.72, -0.35], [0.7, 1.0, -0.35], [0.1, 1.42, -0.35]),
  line([1.42, 1.75, -1], [2.6, 1.5, -1.1], [3.7, 0.9, -1.2]),
].flatMap((points) => [points, mirror(points)]).map((points) => ({ points, width: 0.018, color: INK }))

export function draw(r: Renderer, scene: Scene, camera: [number, number], yaw: number): void {
  r.begin(camera[0], camera[1], yaw, scene.bar ? 0.14 : 0.08)
  if (scene.shirt) {
    r.neck(0.84, 1.35, 3.8, -1.3)
    for (const l of shirt) r.line(l)
  }
  if (scene.bar) r.rope([[-3, 0, 0], [0, 0, 0], [3, 0, 0]], 6, 0.36, [0, 1], INK, INK, true)
  for (const b of scene.ribbons ?? []) r.ribbon(b.pose, LOOKS[b.look], scene.twoFaced)
  for (const p of scene.ropes ?? []) r.rope(p.points, p.length, 0.12, p.tint, LOOKS.narrow.face, LOOKS.wide.face)
  if (scene.arrow) r.line({ points: scene.arrow, width: 0.032, color: [1, 1, 1], arrow: true })
}
