// A Wednesday birth with no time (prototype): Thai custom counts Wednesday night as a birth day of its own, with
// other colours, so it is asked in one tap. The answer is a guessed time (J82), which can be changed.
import { guessedTime, type FormState } from '../../chart/formState.ts'
import { weekdayOf, ymdOf } from '../../core/time/index.ts'

/** The form with "not sure" said, which is kept with it so that it isn't asked again. */
type NightForm = FormState & { nightAsked?: true }

export const isWednesday = (f: FormState): boolean => !!f.date && weekdayOf(ymdOf(f.date)) === 3
const noTime = (f: FormState): boolean => f.timeUnknown || !f.time
/** Day or night is still open, and nobody has said they don't know. */
export const needsNight = (f: FormState): boolean => isWednesday(f) && noTime(f) && !(f as NightForm).nightAsked
export const nightUnknown = (f: FormState): FormState => ({ ...f, nightAsked: true }) as NightForm

/** The hours that stand for a part of the day. 18:00 begins Wednesday night. */
export const ROUGH = { morning: '09:00', afternoon: '14:00', evening: '17:00', night: '21:00' } as const
export type Rough = keyof typeof ROUGH
/** "Day" says no more than that, so it stands at noon. */
export const DAY = '12:00'
export const withGuess = (f: FormState, time: string): FormState => ({ ...f, time, timeUnknown: false, timeGuess: { time } })
/** A rough time can still be given: there is none, or only a guess. */
export const canGuess = (f: FormState): boolean => noTime(f) || !!guessedTime(f)
export const isNight = (time: string): boolean => time >= '18:00' || time < '06:00'
