// The moves of Rahu, Saturn and Jupiter that touch one question for one person: a planet standing in the part of their
// Thai chart the question is about, or moving into it within a year. The dates, the parts and the words are the
// Moves page's own (arts/planetMoves.ts).
import { HOUSE_PART, MOVERS, MOVE_TEXT, houseFrom, movesBetween, signNow, thaiOf } from '../../arts/planetMoves.ts'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { addDays, todayYmd } from '../../core/time/index.ts'
import { shortDate } from '../../i18n/dates.ts'
import { pick, tr, type Lang } from '../../i18n/lang.ts'
import { MOVES_WORDS } from '../../pages/moves/words.ts'
import type { SubjectId } from '../../systems/subjects.types.ts'

/** The parts of a chart (ภพ) each subject is read by, with income (part 11) beside money. */
const PARTS: Record<SubjectId, readonly number[]> = { work: [10], money: [2, 11], family: [4], love: [7], health: [] }

/** One line for each, two at most; nothing without a rising sign. */
export function movesFor(chart: ChartResult, subject: SubjectId, now: Date, lang: Lang): string[] {
  const rising = thaiOf(chart)?.lagna?.sign
  if (rising === undefined) return []
  const w = pick(MOVES_WORDS, lang)
  const today = todayYmd(now)
  const ahead = movesBetween(today, addDays(today, 5 * 365)).filter((m) => m.ms > now.getTime())
  const soon = now.getTime() + 365 * 86_400_000
  const out: string[] = []
  for (const p of MOVERS) {
    const mine = ahead.filter((m) => m.planet === p)
    const here = houseFrom(rising, signNow(p, now.getTime()))
    if (PARTS[subject].includes(here)) out.push(`${w.planet[p]} ${lower(w.about(tr(HOUSE_PART[here - 1], lang), mine[0] ? shortDate(mine[0].date, lang) : null), lang)}${lang === 'th' ? ' ' : '. '}${MOVE_TEXT[p][here - 1][lang]}`)
    else {
      const i = mine.findIndex((m) => m.ms < soon && PARTS[subject].includes(houseFrom(rising, m.to)))
      if (i < 0) continue
      const house = houseFrom(rising, mine[i].to)
      out.push(`${w.planet[p]} ${lower(w.from(shortDate(mine[i].date, lang), w.signs[mine[i].to]), lang)}: ${tr(HOUSE_PART[house - 1], lang)}${lang === 'th' ? ' ' : '. '}${MOVE_TEXT[p][house - 1][lang]}`)
    }
  }
  return out.slice(0, 2)
}
const lower = (s: string, lang: Lang) => (lang === 'en' ? s.charAt(0).toLowerCase() + s.slice(1) : s)
