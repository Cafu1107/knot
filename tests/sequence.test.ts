import { describe, expect, test } from 'vitest'
import { guides } from '../src/guides'
import { SAMPLES, STRIDE } from '../src/ribbon'

/**
 * Fink and Mao's notation (The 85 Ways to Tie a Tie), seen in a mirror: the wide end goes to the Left, the Right or
 * the Centre (the neck loop), towards the shirt (i) or away from it (o); T is the last tuck through the front band.
 * "Li" lands on the left after passing in front, "Lo" after passing behind.
 */
const definitions: Record<string, string> = {
  oriental: 'Lo Ri Co T',
  'four-in-hand': 'Li Ro Li Co T',
  kelvin: 'Lo Ri Lo Ri Co T',
  nicky: 'Lo Ci Ro Li Co T',
  pratt: 'Lo Ci Lo Ri Co T',
  victoria: 'Li Ro Li Ro Li Co T',
  'half-windsor': 'Li Ro Ci Lo Ri Co T',
  plattsburgh: 'Lo Ci Ro Ci Lo Ri Co T',
  windsor: 'Li Co Ri Lo Ci Ro Li Co T',
}

/** Reads the moves off the drawn strip itself: where it goes round a side, and which way it passes the neck loop. */
function sequence(pose: Float32Array): string {
  const p = Array.from({ length: SAMPLES }, (_, i) => [pose[i * STRIDE], pose[i * STRIDE + 1], pose[i * STRIDE + 2]])
  // The strip starts behind the neck and comes down on the right; the knot begins where it first nears the middle.
  const from = p.findIndex(([x, y, z], i) => i > 5 && z > -0.9 && y < 0.9 && x < 0.35)
  const moves: string[] = []
  let at = 'R'
  let middle: number[] = []
  for (let i = from; i < SAMPLES; i++) {
    const [x, y, z] = p[i]
    if (y > 0.8 && at !== 'C') {
      // Over the top: in front before it means into the loop.
      const before = p[i - 1][2]
      at = 'C'
      moves.push(before > 0 ? 'Ci' : 'Co')
      middle = []
      continue
    }
    if (y > 0.6) continue
    if (Math.abs(x) < 0.25) middle.push(z)
    const side = x < -0.38 ? 'L' : x > 0.38 ? 'R' : ''
    if (!side || side === at) continue
    if (at === 'C') moves.push(side + (moves[moves.length - 1] === 'Ci' ? 'o' : 'i'))
    else moves.push(side + (middle.reduce((a, b) => a + b, 0) / middle.length > 0 ? 'i' : 'o'))
    at = side
    middle = []
  }
  return moves.join(' ')
}

describe('tie knots follow their definition', () => {
  const ties = guides.filter((g) => g.group === 'Ties' && g.id !== 'bow-tie')
  test('every tie has one', () => expect(ties.map((g) => g.id).sort()).toEqual(Object.keys(definitions).sort()))

  test.each(ties.map((g) => [g.id, g] as const))('%s', (id, g) => {
    const last = g.steps.length - 3
    expect(g.steps[last].title).toBe('Up through the neck loop')
    expect(g.steps[last + 1].title).toBe('Down behind the front band')
    const wide = g.steps[last].scene(1).ribbons!.find((r) => r.look === 'wide')!.pose
    expect(`${sequence(wide)} T`).toBe(definitions[id])
  })

  test.each(ties.map((g) => [g.id, g] as const))('%s: the words name the side the wide end goes to', (id, g) => {
    const sides = definitions[id].split(' ').filter((m) => /^[LR]/.test(m)).map((m) => (m[0] === 'L' ? 'left' : 'right'))
    const said = g.steps.slice(1, -3).flatMap((s) => s.detail.match(/left|right/g) ?? [])
    expect(said.length ? said[said.length - 1] : '').toBe(sides[sides.length - 1])
  })
})
