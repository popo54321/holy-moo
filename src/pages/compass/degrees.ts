// Small helpers of the compass page.
import type { Stance } from '../../sections/compass/heading.ts'

/** A bearing as people read it: "180°", "172.5°". */
export const deg = (n: number) => `${Math.round(n * 10) / 10}°`

export const STANCES: Stance[] = ['front', 'back']
