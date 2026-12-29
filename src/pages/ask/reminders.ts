// The one-line reminders for a day that rest on the date alone: it is วันพระ, a festival falls within three days, or
// the person's clash year begins before or after it. The dates come from the pages that already have them
// (sections/festivals, sections/birth/chong.ts).
import { toThaiLunar } from 'suriyayatra'
import { addDays, isoOf, ymdOf, type YMD } from '../../core/time/index.ts'
import { shortDate } from '../../i18n/dates.ts'
import { tr, type Lang } from '../../i18n/lang.ts'
import { animalOfYear, chineseNewYear, chineseYearOf, thaiClash, type ThaiClash } from '../../sections/birth/chong.ts'
import { THAI_CLASH } from '../../sections/birth/chongText.ts'
import { daysBetween, kindOf, mainDay, startingOn } from '../../sections/festivals/upcoming.ts'
import { lensCultures, shownOrigins, type Lens } from '../../shared/lens/lens.ts'
import { ASK } from './words.ts'

/** How far before a clash year begins the day is told to fall just before it. */
const SOON = 60

/** The clash, if any, of a birth date with the animal year a day falls in, and when that year began. */
export function clashOn(birth: YMD, day: YMD): { kind: ThaiClash; from: YMD; to: YMD; year: number } | null {
  const year = chineseYearOf(day)
  const kind = thaiClash(animalOfYear(chineseYearOf(birth)), animalOfYear(year))
  return kind && { kind, year, from: chineseNewYear(year), to: addDays(chineseNewYear(year + 1), -1) }
}
/** The clash year that begins after a day, within `within` days of it. */
export function clashSoon(birth: YMD, day: YMD, within = SOON): { kind: ThaiClash; from: YMD; year: number } | null {
  const year = chineseYearOf(day) + 1
  const from = chineseNewYear(year)
  const kind = thaiClash(animalOfYear(chineseYearOf(birth)), animalOfYear(year))
  return kind && daysBetween(day, from) <= within ? { kind, from, year } : null
}

const KEEPS_CLASH = ['thai', 'chinese']

export interface Reminder {
  icon: string
  text: string
  href?: string
}

/** The day's reminders. `people`: whose birth years count, with a name for each when there are two. `said`: what the card already says of the day, so nothing is told twice. */
export function dayReminders(iso: string, people: readonly { birth: YMD; name?: string }[], lens: Lens, lang: Lang, said = ''): Reminder[] {
  const w = ASK[lang].remind
  const day = ymdOf(iso)
  const out: Reminder[] = []
  const cultures = lensCultures(lens)
  const inDates = day.year >= 1901 && day.year <= 2099
  if (inDates && cultures.includes('thai') && toThaiLunar(day).holyDay && !said.includes('วันพระ') && !/holy day/i.test(said)) out.push({ icon: '🙏', text: w.holyDay })
  // Chinese New Year shuts markets and offices across Thailand, so a Thai choice hears of it too.
  const origins = shownOrigins(lens)
  const told = cultures.includes('thai') && !origins.includes('chinese') ? [...origins, 'chinese' as const] : origins
  const seen = new Set<string>()
  const fests: Reminder[] = []
  for (const n of [0, 1, -1, 2, -2, 3, -3]) {
    for (const { f, date } of startingOn(addDays(day, n), told)) {
      const extra = !origins.includes('chinese') && f.id !== 'chinese-new-year' && (f.origins as readonly string[]).includes('chinese') && f.origins.length === 1
      if (kindOf(f) !== 'festival' || seen.has(f.id) || extra) continue
      seen.add(f.id)
      fests.push({ icon: '🎉', text: w.festival(tr(f.names, lang), daysBetween(day, mainDay(date))) })
    }
  }
  // The nearest two are enough on a card; the Festivals page has them all.
  out.push(...fests.slice(0, 2))
  if (cultures.some((c) => KEEPS_CLASH.includes(c)))
    for (const p of people) {
      const now = clashOn(p.birth, day)
      const soon = now ? null : clashSoon(p.birth, day)
      const name = (k: ThaiClash) => tr(THAI_CLASH[k].name, lang)
      if (now) out.push({ icon: '🐎', text: w.clashNow(name(now.kind), shortDate(isoOf(now.from), lang), shortDate(isoOf(now.to), lang), p.name), href: '#chong' })
      else if (soon) out.push({ icon: '🐎', text: w.clashSoon(name(soon.kind), shortDate(isoOf(soon.from), lang), p.name), href: '#chong' })
    }
  return out
}
