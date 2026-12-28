// What the new Good days page searches for, and the memory of it: it is still there on the next visit, after another
// person was read, and after a new person was added (testers Nok, Mei and Ploy each lost theirs).
import { useState } from 'react'
import { purposeById } from '../../calendar/purposes.ts'
import type { Place } from '../../chart/engine/places.ts'
import { addDays, isoOf, todayIso, ymdOf } from '../../core/time/index.ts'
import { homePlace } from '../../shared/homeTown/homeTown.ts'
import type { GoodDaysAsk } from '../../pages/gooddays/handoff.ts'
import type { Search } from '../../pages/gooddays/useSearch.ts'

/** Hours a person can use, in minutes of the day. */
export interface Hours {
  from: number
  to: number
}
export type HoursChoice = 'any' | 'morning' | 'day' | 'evening' | 'own'
export const HOURS: Record<Exclude<HoursChoice, 'any' | 'own'>, Hours> = { morning: { from: 300, to: 720 }, day: { from: 420, to: 1020 }, evening: { from: 1020, to: 1260 } }

export interface NewSearch extends Search {
  /** A matter has been picked, so there is an answer to show. */
  picked: boolean
  hours: HoursChoice
  /** The person's own hours, for `own`. */
  own: Hours
  /** The second person's id, or ''. */
  second: string
}

export const hoursOf = (s: Pick<NewSearch, 'hours' | 'own'>): Hours | null => (s.hours === 'any' ? null : s.hours === 'own' ? s.own : HOURS[s.hours])

// Not in KEYS (core/store/keys.ts), as this is a prototype. If it is built, it goes there.
const KEY = 'bazi.goodDaysSearch.v1'
const FRESH = (): NewSearch => ({
  purposeId: 'contract',
  from: todayIso(),
  daysText: '30',
  when: 'all',
  sortBy: 'score',
  placeChoice: homePlace() ? 'home' : 'bangkok',
  town: null,
  daytime: false,
  useChart: true,
  picked: false,
  hours: 'any',
  own: { from: 480, to: 1080 },
  second: '',
})

const oneOf = <T extends string>(v: unknown, xs: readonly T[], other: T): T => (xs.includes(v as T) ? (v as T) : other)
const minute = (v: unknown, other: number) => (typeof v === 'number' && v >= 0 && v <= 1440 ? v : other)

function load(): NewSearch {
  const fresh = FRESH()
  try {
    const x = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<NewSearch> | null
    if (!x || typeof x.purposeId !== 'string' || !purposeById(x.purposeId)) return fresh
    const today = todayIso()
    const from = typeof x.from === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.from) && x.from >= today ? x.from : today
    const town = x.town && typeof x.town === 'object' && typeof (x.town as Place).timeZone === 'string' ? x.town : null
    const place = oneOf(x.placeChoice, ['bangkok', 'birth', 'home', 'town'], 'bangkok')
    return {
      purposeId: x.purposeId,
      from,
      daysText: /^\d{1,4}$/.test(String(x.daysText)) ? String(x.daysText) : fresh.daysText,
      when: oneOf(x.when, ['all', 'weekdays', 'weekends'], 'all'),
      sortBy: oneOf(x.sortBy, ['score', 'date'], 'score'),
      placeChoice: place === 'town' && !town ? 'bangkok' : place,
      town,
      daytime: x.daytime === true,
      useChart: x.useChart !== false,
      picked: x.picked === true,
      hours: oneOf(x.hours, ['any', 'morning', 'day', 'evening', 'own'], 'any'),
      own: { from: minute(x.own?.from, 480), to: minute(x.own?.to, 1080) },
      second: typeof x.second === 'string' ? x.second : '',
    }
  } catch {
    return fresh
  }
}
function save(s: NewSearch): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    // storage full or blocked: the search holds for this visit
  }
}

/** The search, kept as it changes. A link from another page that names a matter goes straight to its answer; `planning` opens on the choice of a matter. `added`: somebody just saved for this page. */
export function useNewSearch(ask: GoodDaysAsk | null, added: string | null, planning: boolean) {
  const [search, setSearch] = useState<NewSearch>(() => {
    const was = load()
    const next = ask && purposeById(ask.purpose) ? { ...was, purposeId: ask.purpose, from: ask.from, daysText: String(ask.days), second: ask.with ?? '', picked: true, when: 'all' as const } : planning ? { ...was, picked: false } : was
    return added ? { ...next, second: added } : next
  })
  const set = (part: Partial<NewSearch>) =>
    setSearch((old) => {
      const next = { ...old, ...part }
      save(next)
      return next
    })
  return [search, set, () => save(search)] as const
}

/** The last day of a search. */
export const lastIso = (from: string, days: number): string => isoOf(addDays(ymdOf(from), days - 1))
