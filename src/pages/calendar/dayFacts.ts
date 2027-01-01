// What one day's box in the month has to say.
import { pick, type Lang } from '../../i18n/lang.ts'
import type { PlanDay } from '../../planner/month.ts'
import type { TradDay } from '../../calendar/month/dates.ts'
import type { DayFestival } from '../../calendar/month/festivals.ts'
import type { Dot } from '../../calendar/month/choice.ts'
import { AGREE_WORDS } from '../../core/agree/index.ts'
import { CALENDAR_PAGE_WORDS } from './words.ts'
import { dayMonth } from '../../i18n/dates.ts'

export interface DayFacts {
  iso: string
  trad?: TradDay
  fests: DayFestival[]
  dot?: Dot
  plan?: PlanDay
  today: boolean
  lang: Lang
}

export const clashes = (plan?: PlanDay) => !!plan?.links.some((l) => l.kind === 'clash')

/** All the small marks of a day's cell in words, the date first. */
export function saidOf({ iso, trad, fests, dot, plan, today, lang }: DayFacts): string[] {
  const dw = pick(CALENDAR_PAGE_WORDS, lang)
  const verdict = pick(AGREE_WORDS, lang).verdict
  return [
    dayMonth(iso, lang),
    today ? dw.today : '',
    trad?.full.text ?? '',
    trad?.labelSaid ?? '',
    ...fests.map((f) => (f.name ?? f.festival.names)[lang]),
    dot ? verdict[dot === 'bad' ? 'avoid' : dot] : '',
    clashes(plan) ? dw.clashMark : '',
  ].filter(Boolean)
}
