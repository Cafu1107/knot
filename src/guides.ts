import { fourInHand } from './four-in-hand'
import { bowTie } from './bow-tie'
import type { Guide } from './guide'
import { ropes } from './ropes'
import { halfWindsor, orientalKnot, prattKnot, windsor } from './windsor'

export const guides: Guide[] = [fourInHand, halfWindsor, windsor, prattKnot, orientalKnot, bowTie, ...ropes]
