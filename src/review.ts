/** When to ask "do you still know it?" about a finished lesson: after 3 days, then further and further apart. */
const DAY = 86_400_000
export const GAPS = [3, 7, 21, 60]

/** Lesson id to [times remembered, last watched to the end]. */
export type Reviews = Record<string, [times: number, last: number]>

const wait = (times: number) => GAPS[Math.min(times, GAPS.length - 1)] * DAY
const isDue = ([times, last]: [number, number], now: number) => now - last >= wait(times)

/** The lesson was watched to its end. Watching it again early keeps the gap; coming back when it was due widens it. */
export function watched(all: Reviews, id: string, now: number): Reviews {
  const was = all[id]
  return { ...all, [id]: [was ? was[0] + (isDue(was, now) ? 1 : 0) : 0, now] }
}
/** The one lesson to ask about: the longest overdue. */
export function due(all: Reviews, ids: Iterable<string>, now: number): { id: string; days: number } | null {
  let best: { id: string; days: number } | null = null, most = -1
  for (const id of ids) {
    const r = all[id]
    if (!r || !isDue(r, now)) continue
    const over = now - r[1] - wait(r[0])
    if (over > most) { most = over; best = { id, days: Math.floor((now - r[1]) / DAY) } }
  }
  return best
}
/** What was stored, ignoring anything that is not a review; lessons finished before reviews existed start counting now. */
export function readReviews(text: string, learned: Iterable<string>, now: number): Reviews {
  const out: Reviews = {}
  try {
    for (const [id, r] of Object.entries(JSON.parse(text || '{}') as Record<string, unknown>)) {
      if (Array.isArray(r) && r.length === 2 && r.every(Number.isFinite)) out[id] = [Math.max(0, Math.floor(r[0])), Math.min(now, r[1])]
    }
  } catch { /* start over */ }
  for (const id of learned) out[id] ??= [0, now]
  return out
}
