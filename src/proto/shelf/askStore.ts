// The parts of the page an AI can be asked about. In the new version each <AskAi> puts its part here and draws
// nothing in its place; the one button at the foot of the page (AskFoot.tsx) lists them.
import type { Person } from '../../people/people.ts'
import { createStore } from '../../core/store/createStore.ts'
import { useStore } from '../../core/store/hooks.ts'

export interface AskOf {
  title: string
  people?: readonly Person[]
  whole?: 'page' | 'all'
}
export interface AskEntry {
  /** An unseen mark inside the part. */
  at: HTMLElement
  /** The panel it stands in, over the page. The page's own foot doesn't count its parts; the panel has one button of its own. */
  panel: Element | null
  /** What the part is called now: a card can change its title while it stands. */
  now: () => AskOf
}

let state: { entries: readonly AskEntry[]; feet: number } = { entries: [], feet: 0 }
const store = createStore(() => state)
const set = (part: Partial<typeof state>) => {
  state = { ...state, ...part }
  store.notify()
}

/** Adds a part; gives back how to take it off. */
export function addAsk(entry: AskEntry): () => void {
  set({ entries: [...state.entries, entry] })
  return () => set({ entries: state.entries.filter((x) => x !== entry) })
}
/** The page has a foot of its own, so none is added for it. */
export function addFoot(): () => void {
  set({ feet: state.feet + 1 })
  return () => set({ feet: state.feet - 1 })
}
export const useAsk = () => useStore(store)

export const partOf = (e: AskEntry): Element | null => e.at.closest('[data-ask]')

/** The parts in the order of the page, the whole page first. */
export function inPageOrder(entries: readonly AskEntry[]): AskEntry[] {
  const rank = (e: AskEntry) => (e.now().whole ? 0 : 1)
  return entries
    .filter((e) => partOf(e))
    .sort((a, b) => rank(a) - rank(b) || (a.at.compareDocumentPosition(b.at) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
}

/** What a part belongs to, widest first: the culture, the art. */
export function withinOf(part: Element): string[] {
  const within: string[] = []
  for (let el = part.closest('[data-ask-in]'); el; el = el.parentElement?.closest('[data-ask-in]') ?? null) within.unshift(el.getAttribute('data-ask-in')!)
  return within
}
