// The parts of the page an AI can be asked about. Each <AskAi> puts its part here and draws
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

/** The title of the next larger part a part stands in, or null: the reading, or the chart behind it. */
export function holderOf(e: AskEntry, all: readonly AskEntry[]): string | null {
  const around = partOf(e)?.parentElement?.closest('[data-ask]')
  if (!around) return null
  const holder = all.find((x) => partOf(x) === around)
  return holder ? holder.now().title : holderOf({ ...e, at: around as HTMLElement }, all)
}

/**
 * A name for each part that no other has. A title used twice gets what it belongs to before it; two that share that too
 * (the reading's "Lucky signs" and the chart's) get the larger part they stand in; anything still alike is numbered.
 */
export function partNames(parts: readonly { title: string; within: readonly string[]; holder: string | null; /** Said before the title of the whole page: it is never like another's. */ whole?: string }[]): string[] {
  const title = parts.map((x) => x.title)
  const twice = (names: readonly string[], n: string) => names.indexOf(n) !== names.lastIndexOf(n)
  const under = (above: readonly string[], t: string) => (above.length ? `${above.join(' › ')}: ${t}` : t)
  const once = parts.map((x) => (x.whole ? `${x.whole}: ${x.title}` : twice(title, x.title) ? under(x.within, x.title) : x.title))
  const held = parts.map((x, i) => (!x.whole && x.holder && twice(once, once[i]) ? under([...x.within, x.holder], x.title) : once[i]))
  return held.map((n, i) => (twice(held, n) ? `${n} (${held.slice(0, i + 1).filter((x) => x === n).length})` : n))
}

/** What a part belongs to, widest first: the culture, the art. */
export function withinOf(part: Element): string[] {
  const within: string[] = []
  for (let el = part.closest('[data-ask-in]'); el; el = el.parentElement?.closest('[data-ask-in]') ?? null) within.unshift(el.getAttribute('data-ask-in')!)
  return within
}
