// The Calendar's new parts in the prototype: the month in proportion, the holy days by date, and whose small dates.
import type { CultureId } from '../../arts/ids.ts'
import type { Dot } from '../../calendar/month/choice.ts'
import { MONTH_GRID_WORDS } from '../../calendar/month/words.ts'
import type { Purpose } from '../../calendar/purposes.ts'
import { hasPurpose } from '../../core/agree/index.ts'
import { weekdayOf, ymdOf } from '../../core/time/index.ts'
import { longDate } from '../../i18n/dates.ts'
import { pick, tr, useLang } from '../../i18n/lang.ts'
import { CALENDAR_PAGE_WORDS } from '../../pages/calendar/words.ts'
import { PLANNER_WORDS } from '../../planner/words.ts'
import { Chips } from '../../shared/answer/Chips.tsx'
import { Mark } from '../Mark.tsx'
import { nextHoly } from './holyDays.ts'
import { shortDay } from './shortDay.ts'
import { READ_WORDS } from './words.ts'
import './read.css'

/** How many good, ordinary and careful days, and what a careful one asks of you. */
export function MonthTally({ dots, purpose }: { dots: readonly (Dot | undefined)[]; purpose?: Purpose }) {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  const n = (...of: Dot[]) => dots.filter((d) => d && of.includes(d)).length
  return (
    <div className="proto-tally">
      <p>
        <b>{w.tallyTitle}:</b> {w.tally(n('good'), n('mixed', 'split'), n('bad'))} <Mark kind="new" />
      </p>
      <p className="small">{hasPurpose(purpose) ? w.tallyFor(tr(purpose, lang)) : w.tallyHow}</p>
    </div>
  )
}

/** The key to the lotus and the month's holy days, each one to tap. */
export function HolyList({ days, today, onOpen }: { days: readonly string[]; /** Today's iso date. */ today: string; onOpen: (iso: string) => void }) {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  const { weekdays } = pick(PLANNER_WORDS, lang)
  // On this month's page, the next one from today, which may be in the month after.
  const next = days[0]?.slice(0, 7) === today.slice(0, 7) ? nextHoly(today) : null
  return (
    <section className="proto-holy-list">
      <h4>
        <span aria-hidden="true">🪷 </span>
        {w.holyList} <Mark kind="new" />
      </h4>
      <div className="proto-row">
        {days.map((iso) => (
          <button key={iso} type="button" className={`person-chip${iso < today ? ' proto-past' : ''}`} onClick={() => onOpen(iso)}>
            {weekdays[weekdayOf(ymdOf(iso))]} {shortDay(iso, lang)}
          </button>
        ))}
      </div>
      {next && (
        <p className="small">
          {w.holyNext} <b>{longDate(next, lang)}</b>
        </p>
      )}
    </section>
  )
}

/** Whose dates stand under the numbers: the one shown, and the rest behind it when there are many. */
export function DatesFrom({ cultures, culture, setCulture }: { cultures: readonly CultureId[]; culture: CultureId; setCulture: (c: CultureId) => void }) {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  const dw = pick(CALENDAR_PAGE_WORDS, lang)
  const names = pick(MONTH_GRID_WORDS, lang).culture
  const sorted = [culture, ...cultures.filter((c) => c !== culture)]
  return (
    <details className="proto-how proto-dates" data-no-ask>
      <summary>
        <span>
          {dw.datesFrom} <b>{names[culture]}</b>
        </span>
      </summary>
      <div className="mg-from" role="group" aria-label={w.whoseDates}>
        <Chips options={sorted.map((id) => ({ id, label: names[id] }))} value={culture} onChange={setCulture} />
      </div>
    </details>
  )
}
