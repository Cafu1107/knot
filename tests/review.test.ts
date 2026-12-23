import { describe, expect, test } from 'vitest'
import { due, GAPS, readReviews, watched, type Reviews } from '../src/review'

const DAY = 86_400_000, T = 1_800_000_000_000

describe('review reminder', () => {
  test('asks after three days, not before', () => {
    const r = watched({}, 'windsor', T)
    expect(due(r, ['windsor'], T + 2.9 * DAY)).toBe(null)
    expect(due(r, ['windsor'], T + 3 * DAY)).toEqual({ id: 'windsor', days: 3 })
  })
  test('each time it was due and watched, the next gap is longer', () => {
    let r: Reviews = watched({}, 'pratt', T), now = T
    for (const gap of [...GAPS, GAPS[GAPS.length - 1]]) {
      expect(due(r, ['pratt'], now + gap * DAY - 1)).toBe(null)
      now += gap * DAY
      expect(due(r, ['pratt'], now)?.id).toBe('pratt')
      r = watched(r, 'pratt', now)
    }
  })
  test('watching it early does not count as remembering', () => {
    const r = watched(watched({}, 'pratt', T), 'pratt', T + DAY)
    expect(r.pratt).toEqual([0, T + DAY])
  })
  test('picks the longest overdue, and only from lessons that exist', () => {
    const r: Reviews = { a: [0, T], b: [0, T - DAY], gone: [0, 0] }
    expect(due(r, ['a', 'b'], T + 5 * DAY)?.id).toBe('b')
  })
  test('broken storage is ignored and old ticks start now', () => {
    expect(readReviews('{oops', ['a'], T)).toEqual({ a: [0, T] })
    expect(readReviews('{"a":"x","b":[1,2],"c":[null,3]}', [], T)).toEqual({ b: [1, 2] })
    expect(readReviews('null', [], T)).toEqual({})
  })
})
