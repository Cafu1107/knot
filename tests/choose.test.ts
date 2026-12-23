import { describe, expect, test } from 'vitest'
import { choose, options, type Answer } from '../src/choose'
import { guides } from '../src/guides'
import { fill, hang, HEIGHTS, nextHeight, USUAL } from '../src/height'
import { allWords, turkishLessons } from '../src/i18n'

/** Every path through the questions. */
function paths(answers: Answer[] = []): { answers: Answer[]; ids: string[] }[] {
  const next = choose(answers)
  return Array.isArray(next) ? [{ answers, ids: next }] : options[next].flatMap((a) => paths([...answers, a]))
}

describe('which knot', () => {
  const ids = new Set(guides.map((g) => g.id))
  test('every path ends in real lessons within three presses', () => {
    for (const p of paths()) {
      expect(p.answers.length, p.answers.join(' ')).toBeLessThanOrEqual(3)
      expect(p.ids.length).toBeGreaterThan(0)
      for (const id of p.ids) expect(ids.has(id), id).toBe(true)
    }
  })
  test('every lesson is suggested somewhere, except the one that shows a mistake', () => {
    const suggested = new Set(paths().flatMap((p) => p.ids))
    expect([...ids].filter((id) => !suggested.has(id))).toEqual(['granny'])
  })
  test('every question and answer has words in both languages', () => {
    for (const w of [allWords.en, allWords.tr]) for (const q of Object.keys(options) as (keyof typeof options)[]) {
      expect(w.questions[q]).toBeTruthy()
      for (const a of options[q]) expect(w.answers[a]?.every(Boolean), a).toBe(true)
    }
  })
})

describe('start length by height', () => {
  test('nothing changes at the usual height or when it is not set', () => {
    expect(hang(30, null)).toBe(30)
    expect(hang(30, USUAL)).toBe(30)
  })
  test('taller hangs lower, shorter hangs higher, never upside down', () => {
    for (const base of [30, 35, 40]) {
      const all = HEIGHTS.map((h) => hang(base, h))
      expect(all).toEqual([...all].sort((a, b) => a - b))
      expect(all[0]).toBeGreaterThan(15)
    }
    expect(hang(30, 195)).toBe(39)
  })
  test('the setting goes round in both directions', () => {
    expect(nextHeight(null, 1)).toBe(HEIGHTS[0])
    expect(nextHeight(HEIGHTS[HEIGHTS.length - 1], 1)).toBe(null)
    expect(nextHeight(null, -1)).toBe(HEIGHTS[HEIGHTS.length - 1])
  })
  test('text has {cm} exactly where the step has a length', () => {
    for (const g of guides) g.steps.forEach((s, i) => {
      for (const text of [s.detail, turkishLessons[g.id][2][i][1]]) {
        expect(text.includes('{cm}'), `${g.id} ${i}`).toBe(s.hang !== undefined)
        expect(fill(text, s.hang, 190)).not.toMatch(/[{}]/)
      }
    })
  })
})
