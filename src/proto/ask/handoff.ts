// The question another page asks the question page to open on ("Should I change jobs?" on a Home card).
import { makeAsk } from '../../shared/makeAsk.ts'

export type QuestionId = 'job' | 'business' | 'home' | 'together' | 'bigday'

const { ask, peek, clear } = makeAsk<QuestionId>()
/** Open the page `ask` on this question next time it is drawn. */
export const askQuestion = (id: QuestionId): void => ask(id)
export const peekQuestion = peek
export const clearQuestion = clear

// Good days opened to choose a matter first, whatever was looked for last ("Another big day").
const { ask: askPlan, peek: peekPlan, clear: clearPlan } = makeAsk<true>()
/** Open Good days on "What are you planning?". */
export const askPlanning = (): void => askPlan(true)
export { peekPlan, clearPlan }
