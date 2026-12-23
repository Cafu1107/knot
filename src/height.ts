/** The start lengths in the lessons suit someone of this height with a tie of the usual length. */
export const USUAL = 175
export const HEIGHTS = [155, 160, 165, 170, 175, 180, 185, 190, 195, 200]
/** From here on a Windsor in a tie of the usual length often ends above the belt. */
export const TALL = 190

/**
 * How much lower the wide end hangs at the start.
 * Collar to belt is a little under a quarter of a person's height. What the wide end gains the narrow end loses,
 * so the difference between the two ends changes by twice that.
 */
const PER_CM = 2 * 0.225
export const hang = (base: number, height: number | null): number => Math.round(base + ((height ?? USUAL) - USUAL) * PER_CM)

/** Fills {cm} and {in} in a step's text. */
export function fill(text: string, base: number | undefined, height: number | null): string {
  if (base === undefined) return text
  const cm = hang(base, height)
  return text.replace('{cm}', String(cm)).replace('{in}', String(Math.round(cm / 2.54)))
}
/** Next or previous height; stepping past either end gives "not set". */
export function nextHeight(now: number | null, by: 1 | -1): number | null {
  const all = [null, ...HEIGHTS]
  return all[(all.indexOf(now) + by + all.length) % all.length]
}
