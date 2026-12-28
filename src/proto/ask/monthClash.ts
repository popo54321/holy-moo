// The month's list by Thai rules is the same for everyone, so its best day or hour can be one that the person's own
// birth day rules out (tester Nok: 07:30–09:00 on 4 February was the best time on one page and to avoid on the other).
// This asks the Thai art the same day again with the person in it, and says where the two part.
import { run } from '../../calendar/gooddays/agree.ts'
import type { DayResult } from '../../calendar/gooddays/finder.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import { splitTerm, textOf } from '../../calendar/gooddays/term.ts'
import type { Purpose } from '../../calendar/purposes.ts'
import { BANGKOK } from '../../core/time/index.ts'
import type { Lang } from '../../i18n/lang.ts'
import { thatDay } from '../../i18n/thatDay.ts'

export interface MonthClash {
  /** The whole day is one to avoid for this person, and why. */
  day?: string
  /** The list's best time falls in their bad hours. */
  time?: string
  /** The best time with their birth day counted, when there is one. */
  yours?: string
}

const RANGE = /(\d{1,2}):(\d\d)–(\d{1,2}):(\d\d)/

/** Null when the day and its time suit the person too, as far as the Thai art can tell. */
export function monthClash(d: DayResult, person: GdPerson, purpose: Purpose, lang: Lang): MonthClash | null {
  const all = d.arts[0]
  const mine = run('thai', { date: d.date, iso: d.iso, weekday: d.weekday, purpose, person, place: BANGKOK, daytimeOnly: true, lang, plain: true })
  if (!mine) return null
  if (mine.grade === 'Avoid') {
    const why = mine.warnings.find((x) => !all.warnings.includes(x)) ?? mine.warnings[0]
    return { day: why && thatDay(why) }
  }
  const said = all.best ?? all.anyTime
  const m = said && RANGE.exec(said)
  if (!m) return null
  const [from, to] = [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])]
  // A best time is one watch; a stretch of alike hours only clashes when all of it is bad for the person.
  const inside = (mine.slots ?? []).filter((s) => Math.min(s.to, to) - Math.max(s.from, from) >= 15)
  // Hours the Moon spoils for everybody are no clash with a birthday.
  const poor = inside.filter((s) => s.rating === 'poor' && all.slots?.find((x) => x.from === s.from)?.rating !== 'poor')
  if (!poor.length || (!all.best && poor.length < inside.length)) return null
  const own = mine.best && textOf(mine.best).split(' · ')[0]
  const time = own ? RANGE.exec(own)?.[0] : mine.anyTime && RANGE.exec(splitTerm(mine.anyTime).text)?.[0]
  return { time: m[0], ...(time && time !== m[0] ? { yours: time } : {}) }
}
