// What the question page gathers for one question, worked out in steps after the page has drawn. Every line comes from
// a page that already has it: Readings by subject, the green and red flags, Year ahead and Life periods.
import type { ArtId } from '../../arts/ids.ts'
import type { ChartResult } from '../../chart/engine/chart.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { TraditionId } from '../../core/agree/index.ts'
import type { Lang } from '../../i18n/lang.ts'
import { yearsFor } from '../../i18n/yearText.ts'
import { lifePeriods, type LpSpan } from '../../lifeperiods/lifePeriods.ts'
import type { TogetherOptions } from '../../systems/context.ts'
import type { FlagLine } from '../../systems/flags.types.ts'
import { flagsInSteps } from '../../systems/flags.ts'
import { combineSubject, subjectHead, subjectMonths, subjectReader, type ArtSaid, type SubjectId, type SubjectMonths } from '../../systems/subjects.ts'
import { yearAheadInSteps, type YearAhead } from '../../yearahead/yearAhead.ts'

/** Whether any of the arts given has a word on any month of the year. */
const hasMonths = (ya: YearAhead, arts: readonly ArtId[]): boolean => ya.months.some((m) => m.arts.some((a) => arts.includes(a.art)))

export interface Gathered {
  /** Every chosen art's answer on the subject. */
  said: ArtSaid[]
  /** The arts that answer first: the main tradition's own, or all of them when they are combined. */
  first: ArtSaid[]
  head: ReturnType<typeof subjectHead>
  needsTime: boolean
  good: string[]
  care: string[]
  months: SubjectMonths | null
  life: LpSpan | null
}

export interface GatherAsk {
  chart: ChartResult
  person: GdPerson
  subject: SubjectId
  arts: readonly ArtId[]
  /** The main tradition's arts, its own main one first; all of them when combined. */
  mine: readonly ArtId[]
  combined: boolean
  opts: TogetherOptions
  own: TraditionId | null
  lang: Lang
}

/** What a flag comes from that belongs to another subject: it says nothing on this one. */
const OTHER_PART: Partial<Record<SubjectId, readonly string[]>> = { work: ['love'], money: ['love'], love: ['work'], family: ['work'] }

export function* gather({ chart, person, subject, arts, mine, combined, opts, own, lang }: GatherAsk): Generator<void, Gathered> {
  const read = subjectReader(chart, opts, lang)
  yield
  const said: ArtSaid[] = []
  let needsTime = false
  for (const id of arts) {
    const r = read(subject, [id])
    said.push(...yearsFor(r.arts, lang))
    if (mine.includes(id) && r.silent.some((x) => x.needsTime)) needsTime = true
    yield
  }
  const speak = mine.flatMap((id) => said.filter((x) => x.art === id))
  const first = combined ? speak : speak.slice(0, 1)
  const head = first.length ? subjectHead(combineSubject(first, own)) : null

  const flags = yield* flagsInSteps(chart, mine, opts, lang)
  const own1 = subject === 'work' ? 'work' : 'love'
  const lines = (side: 'good' | 'care') =>
    flags
      .flatMap((f) => f[side])
      .filter((x) => !OTHER_PART[subject]?.includes(x.from))
      .sort((a: FlagLine, b: FlagLine) => Number(b.from === own1) - Number(a.from === own1))
      .map((x) => x.text)
  // What the art says to do on the subject stands on the side it is about.
  const todo = (easy: boolean) => first.flatMap((x) => (x.todo && (x.ease === 'care' || x.ease === null) !== easy ? [x.todo] : []))
  // An art's advice can hold the same words as its flag: the longer line stands.
  const three = (xs: string[]) => [...new Set(xs)].filter((x, i, all) => !all.some((y, j) => j !== i && y.includes(x))).slice(0, 3)
  const good = three([...todo(true), ...lines('good')])
  const care = three([...todo(false), ...lines('care')])

  const now = opts.today ?? new Date()
  // The months of the art that answers: a sibling's, where the main one has nothing on the subject.
  const forMonths = combined ? arts : [first[0]?.art ?? mine[0]].filter(Boolean)
  const ya = yield* yearAheadInSteps(person, { year: now.getFullYear(), month: now.getMonth() + 1 }, 12, lang, own, forMonths)
  const months = hasMonths(ya, forMonths) ? subjectMonths(yearsFor(ya, lang), subject, combined && forMonths.length > 1 ? undefined : forMonths[0]) : null
  yield
  const rows = mine.length ? lifePeriods(chart, now, lang, 90, mine).rows : []
  return { said, first, head, needsTime, good, care, months, life: rows.find((r) => r.now)?.now ?? null }
}
