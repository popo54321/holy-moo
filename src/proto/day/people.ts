// "Add a person" from anywhere (prototype): a blank form on Birth details, never the form of the person being
// read. Saving it leaves the reading with whoever it was on, and goes back to the page that asked.
//
// For a page that needs a second person (Compatibility, Good days):
//   onClick={() => addSecond('match')}          opens the blank form; once saved, the app opens #match again
//   const [other] = useState(peekAdded)         on that page: the id of the person just saved, or null
//   useEffect(clearAdded, [])                   so that it isn't used twice
import { NEW_FORM, type FormState } from '../../chart/formState.ts'
import type { Given } from '../../chart/BirthFields.tsx'
import { createStore } from '../../core/store/createStore.ts'
import { useStore } from '../../core/store/hooks.ts'
import { addBeside } from '../../people/people.ts'
import { makeAsk } from '../../shared/makeAsk.ts'

/** The form being filled in, and the page that asked for it. */
export interface Adding {
  form: FormState
  given: readonly Given[]
  /** The tab to open once saved; null stays on Birth details. */
  back: string | null
}
/** `added`: whoever was saved last, for the line that says so. */
interface State {
  adding: Adding | null
  added: string | null
}

let state: State = { adding: null, added: null }
const store = createStore(() => state)
const set = (part: Partial<State>) => {
  state = { ...state, ...part }
  store.notify()
}
const { ask, peek, clear } = makeAsk<string>()
/** The id of the person just saved for the page that asked, or null. */
export const peekAdded = peek
export const clearAdded = clear

const here = () => location.hash.replace(/^#/, '') || 'home'

/** Opens a blank form for one more person. `back`: the tab to open once they are saved; without it, the page this was pressed on. */
export function addSecond(back: string = here()): void {
  clear()
  set({ adding: { form: NEW_FORM, given: [], back: back === 'people' ? null : back }, added: null })
  if (here() !== 'people') location.hash = '#people'
  else window.scrollTo({ top: 0 })
}

export const useAdding = (): State => useStore(store)
export const changeAdding = (form: FormState, given: readonly Given[]): void => void (state.adding && set({ adding: { ...state.adding, form, given } }))
/** Leaves the form without saving, and goes back. */
export function dropAdding(): void {
  const back = state.adding?.back
  set({ adding: null })
  if (back) location.hash = `#${back}`
}
/** The page was left with the form open: nothing is kept. */
export const forgetAdding = (): void => void (state.adding && set({ adding: null }))
export function saveAdding(): void {
  const a = state.adding
  if (!a) return
  const id = addBeside(a.form, a.given)
  ask(id)
  set({ adding: null, added: id })
  if (a.back) location.hash = `#${a.back}`
  else window.scrollTo({ top: 0 })
}
/** The line that says who was saved has been read. */
export const forgetAdded = (): void => void (state.added && set({ added: null }))
