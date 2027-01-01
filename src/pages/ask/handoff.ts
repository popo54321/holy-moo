// The question another page asks the question page to open on ("Should I change jobs?" on a Home card).
import { makeAsk } from '../../core/ui/makeAsk.ts'

export type QuestionId = 'job' | 'business' | 'money' | 'home' | 'together' | 'bigday' | 'health'

const { ask, peek, clear } = makeAsk<QuestionId | 'any'>()
/** Open the page `ask` on this question next time it is drawn, or on all of them. */
export const askQuestion = (id: QuestionId | 'any'): void => ask(id)
export const peekQuestion = peek
export const clearQuestion = clear

// Good days opened to choose a matter first, whatever was looked for last ("Another event").
const { ask: askPlan, peek: peekPlan, clear: clearPlan } = makeAsk<true>()
/** Open Good days on "What are you planning?". */
export const askPlanning = (): void => askPlan(true)
export { peekPlan, clearPlan }
