// The Buddhist holy days (วันพระ) for the pages that name the next one: from the festivals' own calendar rules.
import type { YMD } from '../../core/time/date.ts'
import type { Both } from '../../sections/content.types.ts'
import { datesOf } from '../../sections/festivals/dates.ts'
import { festivalById } from '../../sections/festivals/data.ts'
import { daysBetween } from '../../sections/festivals/upcoming.ts'

export interface HolyDay {
  day: YMD
  /** "แรม 8 ค่ำ". */
  moon?: Both
  days: number
}

/** "วันพระ แรม 8 ค่ำ" is "แรม 8 ค่ำ" beside the word วันพระ. */
const bare = ({ en, th }: Both): Both => ({ en: en.replace(/^(?:Buddhist )?holy day,? /i, ''), th: th.replace(/^วันพระ\s*/, '') })

/** The holy day on `today` or the next one after it. */
export function nextHolyDay(today: YMD): HolyDay | null {
  const f = festivalById('wan-phra')!
  for (const y of [today.year, today.year + 1])
    for (const d of datesOf(f, y)) {
      const days = daysBetween(today, d.start)
      if (days >= 0) return { day: d.start, moon: d.name && bare(d.name), days }
    }
  return null
}

/** How long before New Year's Day its card stands on top of what is coming. */
const NEW_YEAR_LEAD = 45
export const newYearNear = (today: YMD): boolean => nextNewYear(today).days <= NEW_YEAR_LEAD

/** The New Year's Day that is on or coming, and its moon day when it is a holy day too. */
export function nextNewYear(today: YMD): { day: YMD; days: number; holy: HolyDay | null } {
  const day = today.month === 1 && today.day === 1 ? today : { year: today.year + 1, month: 1, day: 1 }
  const holy = nextHolyDay(day)
  return { day, days: daysBetween(today, day), holy: holy?.days === 0 ? holy : null }
}
