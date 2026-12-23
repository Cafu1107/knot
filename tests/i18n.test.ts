import { beforeAll, describe, expect, test } from 'vitest'
import { guides } from '../src/guides'
import { allWords, missing, setLang, turkishLessons } from '../src/i18n'

// setLang sets <html lang>; give it a minimal document outside the browser.
beforeAll(() => {
  ;(globalThis as { document?: unknown }).document ??= { documentElement: {} }
})

describe('Turkish lessons', () => {
  test('every lesson has one Turkish line per step', () => {
    expect(missing(guides)).toEqual([])
  })

  test('no Turkish lesson is left over for a knot that is gone', () => {
    const ids = new Set(guides.map((g) => g.id))
    expect(Object.keys(turkishLessons).filter((id) => !ids.has(id))).toEqual([])
  })

  test.each(Object.entries(turkishLessons))('%s has no empty text', (_id, [name, use, steps]) => {
    expect(name.trim()).not.toBe('')
    expect(use.trim()).not.toBe('')
    for (const [title, detail] of steps) {
      expect(title.trim()).not.toBe('')
      expect(detail.trim()).not.toBe('')
    }
  })

  test('switching to Turkish and back gives the English text again', () => {
    const before = guides.map((g) => [g.name, g.use, g.steps.map((s) => [s.title, s.detail])])
    setLang('tr', guides)
    expect(guides.find((g) => g.id === 'windsor')!.steps[0].title).not.toBe(before[2][2][0][0])
    setLang('en', guides)
    expect(guides.map((g) => [g.name, g.use, g.steps.map((s) => [s.title, s.detail])])).toEqual(before)
  })
})

describe('interface words', () => {
  test('Turkish has a non-empty word for every English one', () => {
    for (const [key, value] of Object.entries(allWords.en)) {
      const t = allWords.tr[key as keyof typeof allWords.tr]
      expect(typeof t, key).toBe(typeof value)
      if (typeof t === 'string') expect(t.trim(), key).not.toBe('')
      else if (typeof t === 'object') expect(Object.keys(t)).toEqual(Object.keys(value))
      else if (key === 'heightOn') expect((t as (a: number, b: number) => string)(180, 71)).toContain('180')
      else if (key.startsWith('remember')) expect((t as (a: unknown) => string)(42)).toContain('42')
      else expect((t as (a: number, b: number) => string)(2, 5)).toMatch(/2.*5/)
    }
  })
})

describe('lessons', () => {
  test.each(guides.map((g) => [g.id, g] as const))('%s has steps that can be drawn', (_id, g) => {
    expect(g.steps.length).toBeGreaterThanOrEqual(3)
    for (const s of g.steps) {
      expect(s.seconds).toBeGreaterThan(0)
      for (const t of [0, 0.5, 1]) {
        const scene = s.scene(t)
        const points = [...(scene.ribbons ?? []).flatMap((r) => Array.from(r.pose)), ...(scene.ropes ?? []).flatMap((r) => r.points.flat())]
        expect(points.length).toBeGreaterThan(0)
        expect(points.every(Number.isFinite)).toBe(true)
      }
    }
  })
})
