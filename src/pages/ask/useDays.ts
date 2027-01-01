// The days read after the page has drawn, a few at a time, so neither page freezes: the main tradition's days (for one
// person or two), then what the others say of the days shown, and the days none of them is against.
import { useCallback, useMemo } from 'react'
import type { ArtId, CultureId } from '../../arts/ids.ts'
import { run } from '../../calendar/gooddays/agree.ts'
import { findDays, rankDays, type DayResult, type FinderOptions } from '../../calendar/gooddays/finder.ts'
import { pairDays, rankPairs, type PairDay } from '../../calendar/gooddays/pair.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { ArtDay, DayCtx } from '../../calendar/gooddays/types.ts'
import { addDays, weekdayOf, ymdOf } from '../../core/time/index.ts'
import { useProgress } from '../../core/ui/useInSteps.ts'
import { byCulture, onePick, pairPick, weaker, withTimeFirst, type DayPick, type OthersOf, type Reading } from './dayFacts.ts'

export interface DaysRead {
  /** Every day read for one person, or for two. */
  days: readonly (DayResult | PairDay)[]
  pairs: PairDay[] | null
  /** The usable days, best first, as the card shows them. */
  ranked: DayPick[]
}

const isPair = (d: DayResult | PairDay): d is PairDay => 'fit' in d

/** A split day: the traditions disagree, and the reader's own has not settled it. */
const isSplit = (d: DayResult) => d.together?.head.verdict === 'split'

export function useDaysRead(arts: readonly ArtId[], opts: Omit<FinderOptions, 'person' | 'days'>, span: number, r: Reading, hideSplit = false): { read: DaysRead | null; soFar: number } {
  const work = useMemo(
    () =>
      function* (): Generator<number, DaysRead['days']> {
        const start = opts.from
        if (!start.year || !start.month || !start.day) return []
        const day = (person: GdPerson | null, i: number) => findDays([...arts], { ...opts, from: addDays(start, i), days: 1, person })
        const a: DayResult[] = []
        const b: DayResult[] = []
        for (let i = 0; i < span; i++) {
          a.push(...day(r.a, i))
          yield (i + 0.5) / span
          if (r.a && r.b) b.push(...day(r.b, i))
          yield (i + 1) / span
        }
        return r.a && r.b ? pairDays(a, b) : a
      },
    [arts, opts, span, r.a, r.b],
  )
  const { value, soFar = 0 } = useProgress(work)
  const read = useMemo(() => {
    if (!value) return null
    const days = hideSplit ? value.filter((d) => (isPair(d) ? !isSplit(d.a) && !isSplit(d.b) : !isSplit(d))) : value
    const pairs = r.a && r.b ? (days as PairDay[]) : null
    const ranked = pairs ? rankPairs(pairs).map((d) => pairPick(d, r)) : rankDays(days as DayResult[]).map((d) => onePick(d, r))
    return { days, pairs, ranked: withTimeFirst(ranked) }
  }, [value, hideSplit, r])
  return { read, soFar }
}

/** A reader of the other arts on any day, for one person or the weaker of two. */
export function useOtherReader(others: readonly ArtId[], opts: Omit<FinderOptions, 'person' | 'days'>, r: Reading) {
  return useCallback(
    (iso: string): ArtDay[] => {
      const date = ymdOf(iso)
      const ctx = (person: GdPerson | null): DayCtx => ({ date, iso, weekday: weekdayOf(date), purpose: opts.purpose, person, place: opts.place, daytimeOnly: opts.daytimeOnly ?? true, lang: opts.lang, plain: true })
      return others.flatMap((id) => {
        const a = run(id, ctx(r.a))
        const x = r.a && r.b ? weaker(a, run(id, ctx(r.b))) : a
        return x ? [x] : []
      })
    },
    [others, opts, r.a, r.b],
  )
}

/** What the others say of the days shown. Undefined until it is worked out. */
export function useOthersOf(isos: readonly string[], reader: (iso: string) => ArtDay[], on: boolean): OthersOf | undefined {
  const key = isos.join(',')
  const work = useMemo(
    () =>
      on && key
        ? function* (): Generator<void, OthersOf> {
            const out = new Map<string, readonly ArtDay[]>()
            for (const iso of key.split(',')) {
              out.set(iso, reader(iso))
              yield
            }
            return out
          }
        : null,
    [key, reader, on],
  )
  return useProgress(work).value
}

/** Among the good days, those that none of the other traditions says to avoid: every one, in the card's order. */
export function useAgreed(ranked: readonly DayPick[] | undefined, cultures: readonly CultureId[], reader: (iso: string) => ArtDay[]): DayPick[] | undefined {
  const work = useMemo(
    () =>
      ranked && cultures.length
        ? function* (): Generator<void, DayPick[]> {
            const out: DayPick[] = []
            for (const d of ranked) {
              if (d.grade !== 'Good' && d.grade !== 'Excellent') continue
              if (!byCulture(reader(d.iso), cultures).some((x) => x.a.grade === 'Avoid')) out.push(d)
              yield
            }
            return out
          }
        : null,
    [ranked, cultures, reader],
  )
  return useProgress(work).value
}
