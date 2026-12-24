import { fourInHand } from './four-in-hand'
import { bowTie } from './bow-tie'
import type { Guide } from './guide'
import { ropes } from './ropes'
import { halfWindsor, kelvinKnot, nickyKnot, orientalKnot, plattsburghKnot, prattKnot, victoriaKnot, windsor } from './windsor'

export const guides: Guide[] = [fourInHand, halfWindsor, windsor, prattKnot, nickyKnot, kelvinKnot, victoriaKnot, plattsburghKnot, orientalKnot, bowTie, ...ropes]
