// The Buddhist holy days (วันพระ) of a month, for the lotus on the Calendar.
import { shiftMonth, ymdOf } from '../../core/time/index.ts'
import { thaiMonth } from '../../arts/thaiRules.ts'

/** Their iso dates, in order. */
export const holyDaysOf = (year: number, month: number): ReadonlySet<string> => (year < 1890 || year > 2235 ? new Set() : new Set(thaiMonth(year, month).filter((d) => d.lunar.holyDay).map((d) => d.iso)))

/** The first one from this day on. */
export function nextHoly(iso: string): string | null {
  const { year, month } = ymdOf(iso)
  const after = shiftMonth({ year, month }, 1)
  return [...holyDaysOf(year, month), ...holyDaysOf(after.year, after.month)].find((d) => d >= iso) ?? null
}
