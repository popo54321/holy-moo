// One festival: what it is, its dates, how to keep it and the good days around it.
import { pick, useLang } from '../../i18n/lang.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import { datesOf, type FestivalDate } from '../../sections/festivals/dates.ts'
import { firstTimeOf } from '../../sections/festivals/firstTime.ts'
import type { Festival, GoodDaysLink } from '../../sections/festivals/types.ts'
import { kindOf } from '../../sections/festivals/upcoming.ts'
import { askGoodDays } from '../gooddays/handoff.ts'
import { addDays, todayYmd } from '../../core/time/index.ts'
import { Lines, Part, ShelfDetail, Sources } from '../../shared/entries/Shelf.tsx'
import { LADY_SOURCES } from '../../sections/festivals/songkranLady.ts'
import { LadyOfYear } from '../birth/SongkranLady.tsx'
import { EHO_SOURCE } from '../../sections/festivals/luckyDirection.ts'
import { LuckyDirection } from './LuckyDirection.tsx'
import { dateLabel, goodDaysFrom, isOver, daysBetween } from './list.ts'
import { FESTIVAL_WORDS } from './words.ts'
import { AddToCalendar } from './AddToCalendar.tsx'
import { firstDate, iconOf } from './festivalBits.ts'

function GoodDaysLinks({ f, year, go }: { f: Festival; year: number; go: (tab: string) => void }) {
  const [lang] = useLang()
  const w = useWords(FESTIVAL_WORDS)
  const today = todayYmd()
  const open = (l: GoodDaysLink) => {
    // Search the days around the festival in the year shown, or next time it comes if those are past.
    let date = firstDate(f, year)
    if (date && daysBetween(today, addDays(date.start, l.from + l.days - 1)) < 0) date = firstDate(f, today.year + 1) ?? firstDate(f, today.year)
    if (!date) return
    askGoodDays({ purpose: l.purpose, from: goodDaysFrom(date, l.from), days: l.days })
    go('gooddays')
  }
  return (
    <Part title={w.goodDays}>
      <p className="small muted">{w.goodDaysIntro}</p>
      <ul className="festival-goodday-list">
        {f.goodDays!.map((l) => (
          <li key={l.purpose + l.from}>
            <span>{pick(l.why, lang)}</span>{' '}
            <button className="btn small" onClick={() => open(l)}>
              {w.findDay}
            </button>
          </li>
        ))}
      </ul>
    </Part>
  )
}

/** The dates of one festival: one line, a line for each day that has its own name, or a list to unfold. */
function Dates({ f, dates, year }: { f: Festival; dates: readonly FestivalDate[]; year: number }) {
  const [lang] = useLang()
  const w = useWords(FESTIVAL_WORDS)
  const today = todayYmd()
  const line = (d: FestivalDate) => (
    <li key={`${d.start.month}-${d.start.day}`}>
      <strong>{dateLabel(d, w, true)}</strong>
      {d.name && ` ${pick(d.name, lang)}`}
    </li>
  )
  if (kindOf(f) === 'monthly') {
    const coming = dates.filter((d) => !isOver(d, today)).slice(0, 3)
    return (
      <>
        {coming.length > 0 && <ul className="festival-dates">{coming.map(line)}</ul>}
        <details className="festival-all">
          <summary>{w.allDates(dates.length, w.yearName(year))}</summary>
          <ul className="festival-dates">{dates.map(line)}</ul>
        </details>
      </>
    )
  }
  const named = dates[0]?.days
  if (named)
    return (
      <ul className="festival-dates">
        {named.map((n, i) => {
          const d = { start: addDays(dates[0].start, i) }
          return line({ ...d, name: n })
        })}
      </ul>
    )
  return dates.length ? <ul className="festival-dates">{dates.map(line)}</ul> : f.about ? (
    <p>
      <strong>{pick(f.about.says, lang)}</strong>
    </p>
  ) : (
    <p>{w.noDate}</p>
  )
}

export function FestivalDetail({ f, year, onBack, go }: { f: Festival; year: number; /** Left out in a tab of its own. */ onBack?: () => void; go: (tab: string) => void }) {
  const [lang] = useLang()
  const w = useWords(FESTIVAL_WORDS)
  const t = useBoth()
  const other = lang === 'th' ? f.names.en : f.names.th
  const local = f.names.local?.map((n) => n.text) ?? []
  const today = todayYmd()
  const dates = datesOf(f, year)
  const later = kindOf(f) === 'monthly' ? [] : [1, 2, 3].map((n) => ({ y: year + n, d: datesOf(f, year + n) })).filter((x) => x.d.length)
  // What the calendar file holds: the days still to come this year, or next year's if they are all over.
  const ahead = dates.filter((d) => !isOver(d, today))
  const toAdd = ahead.length ? ahead : datesOf(f, Math.max(year, today.year) + 1)
  return (
    <ShelfDetail title={`${iconOf(f.origins[0])} ${t(f.names)}`} sub={`${f.origins.map((o) => w.cultures[o]).join(', ')} · ${w.alsoCalled}: ${[other, ...local].join(' · ')}`} onBack={onBack} origins={f.origins}>
      <Part title={w.when}>
        <Dates f={f} dates={dates} year={year} />
        <p>{t(f.when)}</p>
        {!dates.length && f.about && <p className="small muted">{w.aboutNote}</p>}
        {later.length > 0 && (
          <p className="small muted">
            {w.laterYears}: {later.map((x) => `${w.yearName(x.y)}: ${x.d.map((d) => dateLabel(d, w)).join(', ')}`).join(' · ')}
          </p>
        )}
        <AddToCalendar list={[{ f, dates: toAdd }]} file={f.id} />
      </Part>
      {f.id === 'songkran' && <LadyOfYear year={year} go={go} />}
      {f.id === 'setsubun' && <LuckyDirection year={year} />}
      <Part title={w.whatFor}>
        <p>{t(f.whatFor)}</p>
        <p className="small muted">{w.beliefNote}</p>
      </Part>
      <Part title={w.firstTime}>
        <p>{t(firstTimeOf(f))}</p>
      </Part>
      <Part title={w.offerings}>
        <Lines items={f.offerings.map(t)} />
      </Part>
      <Part title={w.whatToDo}>
        <Lines items={f.whatToDo.map(t)} />
      </Part>
      {f.avoid && f.avoid.length > 0 && (
        <Part title={w.avoid} tone="care">
          <Lines items={f.avoid.map(t)} />
        </Part>
      )}
      {f.goodDays && f.goodDays.length > 0 && <GoodDaysLinks f={f} year={year} go={go} />}
      <Sources sources={f.id === 'songkran' ? [...f.sources, ...LADY_SOURCES] : f.id === 'setsubun' ? [...f.sources, EHO_SOURCE] : f.sources} />
    </ShelfDetail>
  )
}
