// The next วันพระ, by the Thai lunar calendar the rest of the app uses (suriyayatra).
import { toThaiLunar } from 'suriyayatra'
import { addDays, type YMD } from '../../core/time/index.ts'

/** Whether `date` is one, and the next one after it. They are never more than eight days apart. */
export function nextHoly(date: YMD): { holy: boolean; next: { date: YMD; days: number } | null } {
  const holy = toThaiLunar(date).holyDay
  for (let days = 1; days <= 10; days++) {
    const d = addDays(date, days)
    if (toThaiLunar(d).holyDay) return { holy, next: { date: d, days } }
  }
  return { holy, next: null }
}
