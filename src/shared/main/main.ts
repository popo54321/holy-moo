// One tradition answers first; the others wait a tap away (from the study of a real reader's complaint
// that choosing many arts at once is confusing, 28 December 2026). Nothing chosen is taken off: this only says whose
// answer stands on top. Until somebody picks one, it is worked out from the choices made before.
import { ART_BASE } from '../../arts/base.ts'
import type { ArtId, CultureId } from '../../arts/ids.ts'
import { createStore } from '../../core/store/createStore.ts'
import { useStore } from '../../core/store/hooks.ts'
import { KEYS } from '../../core/store/keys.ts'
import { readJson, writeJson } from '../../core/store/storage.ts'
import { getLang, useLang, type Lang } from '../../i18n/lang.ts'
import { getTradition } from '../tradition.ts'
import { getLensState, lensCultures, lensView, useLens, type LensView } from '../lens/lens.ts'
import { cultureName } from '../lens/lensLabel.ts'
import { GROUPS, groupOfArt } from '../../systems/groups.ts'

interface Saved {
  /** The main tradition, when one was picked. */
  c?: CultureId
  /** Keep the other traditions open under the answer. */
  open?: boolean
  /** The one-time card that says which is main has been read. */
  seen?: boolean
}

let cache: Saved | null = null
const get = (): Saved => (cache ??= readJson<Saved | null>(KEYS.main, null) ?? {})
// A people file from another phone can bring the main tradition too.
const store = createStore(get, KEYS.main, () => _resetMainCache())
/** Reads the saved choice afresh. */
export const _resetMainCache = (): void => {
  cache = null
}
const save = (part: Partial<Saved>): void => {
  cache = { ...get(), ...part }
  writeJson(KEYS.main, cache)
  store.notify()
}
export const setMain = (c: CultureId): void => save({ c })
export const setKeepOpen = (open: boolean): void => save({ open, seen: true })
export const mainSeen = (): void => save({ seen: true })

/** The main tradition among the cultures chosen: the one picked, else the one followed, else the one Home showed, else Thai for a Thai reader, else the first ticked. */
export function mainCulture(lens: LensView = lensView(getLensState()), lang: Lang = getLang()): CultureId {
  const held = lensCultures(lens.lens)
  const s = get()
  if (s.c && held.includes(s.c)) return s.c
  const followed = getTradition()
  const byTradition = followed && held.find((c) => GROUPS.find((g) => g.id === c)!.arts.some((a) => ART_BASE[a].tradition === followed))
  const home = readJson<ArtId | null>(KEYS.homeArt, null)
  if (home && lens.arts.includes(home)) return groupOfArt(home)
  if (byTradition) return lang === 'th' && held.includes('thai') && ART_BASE.thai.tradition === followed ? 'thai' : byTradition
  if (lang === 'th' && held.includes('thai')) return 'thai'
  return held[0]
}

/** The art that speaks for the main tradition among `names` (the arts a page has), or null when the main tradition has none there. */
export function mainArtOf(names: readonly ArtId[], c: CultureId = mainCulture()): ArtId | null {
  const arts = GROUPS.find((g) => g.id === c)?.arts ?? []
  return arts.find((a) => names.includes(a)) ?? null
}

/** The main tradition's art among `names`, for a page that keeps an art of its own. */
export const mainFirst = (names: readonly ArtId[]): ArtId | null => (mainArtOf(names))

export interface MainView {
  culture: CultureId
  /** "ไทย" */
  name: string
  /** The other cultures chosen, in the order they were ticked. */
  others: CultureId[]
  /** They stay open under the answer. */
  keepOpen: boolean
  /** One was picked, or the card about it was read. */
  known: boolean
  artOf: (names: readonly ArtId[]) => ArtId | null
}

export function useMain(): MainView {
  const s = useStore(store)
  const lens = useLens()
  const [lang] = useLang()
  const culture = mainCulture(lens, lang)
  return {
    culture,
    name: cultureName(culture, lang),
    others: lensCultures(lens.lens).filter((c) => c !== culture),
    keepOpen: !!s.open,
    known: !!s.c || !!s.seen,
    artOf: (names) => mainArtOf(names, culture),
  }
}
