/** "Which knot?": a few questions, at most three presses, then one or two lessons. */
export type Question = 'kind' | 'collar' | 'cloth' | 'job'
export type Answer = 'tie' | 'rope' | 'bow' | 'narrow' | 'classic' | 'wide' | 'thin' | 'thick'
  | 'pole' | 'tent' | 'join' | 'loop' | 'stop' | 'parcel'

export const options: Record<Question, Answer[]> = {
  kind: ['tie', 'rope', 'bow'],
  collar: ['narrow', 'classic', 'wide'],
  cloth: ['thin', 'thick'],
  job: ['pole', 'tent', 'join', 'loop', 'parcel', 'stop'],
}

/** A thin tie needs a bigger knot to fill the same collar, a thick one a smaller knot. */
const ties: Record<string, string[]> = {
  'narrow thin': ['kelvin', 'four-in-hand'],
  'narrow thick': ['oriental', 'four-in-hand'],
  'classic thin': ['half-windsor', 'pratt'],
  'classic thick': ['four-in-hand', 'nicky'],
  'wide thin': ['windsor', 'half-windsor'],
  'wide thick': ['half-windsor', 'pratt'],
}
const jobs: Record<string, string[]> = {
  pole: ['two-half-hitches', 'clove-hitch'],
  tent: ['taut-line'],
  join: ['sheet-bend', 'fishermans'],
  loop: ['bowline'],
  parcel: ['square-knot'],
  stop: ['figure-eight'],
}

/** The next question, or the lessons to suggest (best first). */
export function choose(answers: Answer[]): Question | string[] {
  const [kind, a, b] = answers
  if (!kind) return 'kind'
  if (kind === 'bow') return ['bow-tie']
  if (kind === 'rope') return a ? jobs[a] : 'job'
  if (!a) return 'collar'
  return b ? ties[`${a} ${b}`] : 'cloth'
}
