// One day's box in the month.
import { pick } from '../../i18n/lang.ts'
import { shortName } from '../../calendar/month/festivals.ts'
import { MONTH_GRID_WORDS } from '../../calendar/month/words.ts'
import { type DayFacts, clashes } from './dayFacts.ts'

export function Cell({ iso, weekday, trad, fests, dot, plan, today, selected, said, lang, onOpen, holy }: DayFacts & {
  weekday: number
  /** A Buddhist holy day, shown with a lotus of its own. */
  holy: boolean
  selected: boolean
  said: string[]
  onOpen: () => void
}) {
  const day = Number(iso.slice(8))
  const starting = fests.filter((f) => f.starts)
  const label = starting.length ? shortName(starting[0], lang) : holy && trad?.mark === 'key' && trad.label === pick(MONTH_GRID_WORDS, lang).holyDay ? undefined : trad?.label
  const clash = clashes(plan)
  const cls = ['mg-day', weekday === 0 ? 'sun' : '', today ? 'today' : '', selected ? 'selected' : '', trad?.mark ? `mark-${trad.mark}` : ''].filter(Boolean).join(' ')
  return (
    <button className={cls} data-iso={iso} onClick={onOpen} aria-label={said.join(', ')} title={said.slice(1).join(' · ')}>
      {clash && <span className="mg-clash" aria-hidden="true" />}
      <span className="mg-top">
        <span className="mg-num">{day}</span>
        {dot && <span className={`mg-dot ${dot}`} aria-hidden="true" />}
      </span>
      {holy && (
        <span className="mp-holy" aria-hidden="true">
          🪷
        </span>
      )}
      {trad && <span className="mg-trad">{trad.short}</span>}
      {trad?.word && <span className="mg-word">{trad.word}</span>}
      {label && (
        <span className={`mg-label${starting.length ? ' fest' : trad?.labelBad ? ' bad' : ''}${!starting.length && trad?.word ? ' wrap' : ''}`}>
          {label}
          {starting.length > 1 && ` +${starting.length - 1}`}
        </span>
      )}
    </button>
  )
}
