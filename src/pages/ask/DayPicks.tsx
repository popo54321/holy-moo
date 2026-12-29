// The answer: the best day large, the next ones under it, the days none of the chosen traditions is against, and
// beside it the days to avoid with a reason each. Good days and the question page draw this same part.
import { useMemo, useState, type ReactNode } from 'react'
import type { CultureId } from '../../arts/ids.ts'
import { artInGroup, gradeWord } from '../../calendar/gooddays/choices.ts'
import type { DayResult } from '../../calendar/gooddays/finder.ts'
import type { PairDay } from '../../calendar/gooddays/pair.ts'
import { splitTerm, textOf } from '../../calendar/gooddays/term.ts'
import { dayWord, type ArtDay, type Grade } from '../../calendar/gooddays/types.ts'
import { AGREE_WORDS } from '../../core/agree/index.ts'
import { ymdOf } from '../../core/time/index.ts'
import { longDate } from '../../i18n/dates.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { DayNotes } from '../gooddays/DayNotes.tsx'
import { OneOnly } from '../gooddays/PairDays.tsx'
import { hoursForBoth } from '../gooddays/pairView.ts'
import { PAIR_WORDS } from '../gooddays/pairWords.ts'
import TermText from '../gooddays/TermText.tsx'
import { VerdictBadge } from '../../shared/agree/AgreeBlock.tsx'
import { daySentence } from '../../shared/agree/rows.ts'
import { cultureName } from '../../shared/lens/lensLabel.ts'
import type { Lens } from '../../shared/lens/lens.ts'
import { Others, type Say, type Stand } from '../../shared/main/Others.tsx'
import { ShortList } from '../../shared/main/ShortList.tsx'
import { avoidGroups, about, byCulture, shortDays, type DayPick, type OthersOf, type Reading, type Told, type TimeSaid } from './dayFacts.ts'
import { dayReminders, type Reminder } from './reminders.ts'
import { ASK } from './words.ts'
import './ask.css'

const standOf = (g: Grade): Stand => (g === 'Avoid' ? 'avoid' : g === 'Fair' ? 'mid' : 'good')

/** "07:30–09:00: why · 13:00–15:00: why": each time large, its reason small after it. */
function Times({ s, lang }: { s: string; lang: Lang }) {
  const { text } = splitTerm(s)
  return text.split(' · ').map((part, i) => {
    const m = /^(\d{1,2}:\d\d–\d{1,2}:\d\d)(?::\s*|\s+)?(.*)$/.exec(part)
    return (
      <span key={part}>
        {i > 0 && ' · '}
        {m ? (
          <>
            <b>
              {m[1]}
              {lang === 'th' && ' น.'}
            </b>
            {m[2] && <span className="small"> {m[2]}</span>}
          </>
        ) : (
          part
        )}
      </span>
    )
  })
}

/** The time inside the hours asked for, or a plain line that there is none. */
function Time({ t, asked, two, lang }: { t: TimeSaid; /** Hours were asked for. */ asked: boolean; two: boolean; lang: Lang }) {
  const w = pick(ASK, lang).time
  if (t.kind === 'silent') return null
  return (
    <p className="ap-time">
      <span aria-hidden="true">🕐 </span>
      {t.kind === 'none' ? (
        <span className="small">{asked ? w.none : two ? w.noneForTwo : w.noneAtAll}</span>
      ) : t.line ? (
        <span className="small">{t.line}</span>
      ) : t.kind === 'alike' ? (
        w.alike(t.text!)
      ) : (
        <>
          <span className="small muted">{t.kind === 'best' ? w.best : w.good}</span> {t.kind === 'best' ? <Times s={t.text!} lang={lang} /> : <b>{t.text}</b>}
        </>
      )}
      {t.byDay && <span className="small ap-byday">{w.byDay(t.byDay)}</span>}
    </p>
  )
}

/** The other traditions' word on a day, in a line: those that say to avoid it first, with the sign. */
function OthersLine({ arts, cultures, lang }: { arts: readonly ArtDay[]; cultures: readonly CultureId[]; lang: Lang }) {
  const w = pick(ASK, lang).others
  const said = byCulture(arts, cultures)
  if (!said.length) return null
  const no = said.filter((x) => x.a.grade === 'Avoid')
  const rest = said.filter((x) => x.a.grade !== 'Avoid')
  const name = (c: CultureId) => cultureName(c, lang)
  return (
    <>
      {no.length > 0 && <p className="small ap-warn">⚠ {w.avoid(no.map((x) => name(x.culture)))}</p>}
      {rest.length > 0 && <p className="small ap-say">{rest.map((x) => w.says(name(x.culture), dayWord(x.a, lang))).join(' · ')}</p>}
    </>
  )
}

export interface PicksProps {
  days: readonly (DayResult | PairDay)[]
  /** What the card shows, best first: all the usable days, or those everyone accepts. */
  ranked: DayPick[]
  agreed?: DayPick[]
  reading: Reading
  /** The tradition or art the days are picked by, or null when several are combined. */
  by: ReactNode
  cultures: readonly CultureId[]
  others?: OthersOf
  span: number
  lens: Lens
  people: readonly { birth: string; name?: string }[]
  /** Months the person's own year asks to slow down in: '2027-02'. */
  slow?: ReadonlySet<string>
  /** Said when the arts read have no rule for the matter. */
  silent?: string | null
  /** The question page: two runners-up, three reasons, and no list of all the days to avoid. */
  short?: boolean
  onlyAgreed?: boolean
  setOnlyAgreed?: (on: boolean) => void
  /** Under the card: what the page adds. */
  foot?: ReactNode
  lang: Lang
}

export function DayPicks({ days, ranked, agreed, reading, by, cultures, others, span, lens, people, slow, silent, short, onlyAgreed, setOnlyAgreed, foot, lang }: PicksProps) {
  const w = pick(ASK, lang)
  const p2 = pick(PAIR_WORDS, lang)
  const shown = (onlyAgreed && agreed ? agreed : ranked).filter((d) => d.grade === 'Excellent' || d.grade === 'Good')
  // With no good day the nearest there is stands in, and says so.
  const near = shown.length ? [] : (onlyAgreed ? [] : ranked).slice(0, 3)
  const list = (shown.length ? shown : near).slice(0, 3)
  const births = useMemo(() => people.map((p) => ({ birth: ymdOf(p.birth), name: p.name })), [people])

  const line = (t: Told, i: number, cls: string, brief: boolean) => (
    <p key={`${cls}${i}`} className={cls}>
      {cls.includes('ap-warn') && '⚠ '}
      {brief ? textOf(t.text) : <TermText s={t.text} />}
    </p>
  )
  // A reminder that holds for every day shown (the clash year has not begun yet) is said once, under them.
  const reminders = list.map((d): Reminder[] => {
    const said = [...d.warnings, ...d.why].map((x) => x.text).join(' ') + d.notes.map((n) => n.text).join(' ')
    // The question page tells the clash year once, in a part of its own.
    return [...dayReminders(d.iso, births, lens, lang, said).filter((r) => !short || r.href !== '#chong'), ...(slow?.has(d.iso.slice(0, 7)) ? [{ icon: '🐢', text: w.remind.slow, href: '#year' }] : [])]
  })
  const everyDay = list.length > 1 ? reminders[0].filter((r) => reminders.every((rs) => rs.some((x) => x.text === r.text))) : []
  const remind = (rs: readonly Reminder[]) =>
    rs.map((r) => (
      <p key={r.text} className="small ap-remind">
        <span aria-hidden="true">{r.icon} </span>
        {r.href ? <a href={r.href}>{r.text}</a> : r.text}
      </p>
    ))
  const badge = (d: DayPick) => {
    const day = d.day as DayResult
    if (!('fit' in d.day) && day.together) return <VerdictBadge v={day.together.head.verdict} lang={lang} />
    return <span className={`grade ${d.grade.toLowerCase()}`}>{d.art ? dayWord(d.art, lang) : gradeWord(d.grade, lang)}</span>
  }
  const body = (d: DayPick, brief: boolean) => {
    const together = 'fit' in d.day ? null : (d.day as DayResult).together
    return (
      <>
        <Time t={d.time} asked={!!reading.hours} two={'fit' in d.day} lang={lang} />
        {together && (
          <p className="small">
            {daySentence(together, lang)}
            {together.head.total > 0 && together.head.verdict !== 'split' && <span className="muted"> · {pick(AGREE_WORDS, lang).agreeCount(together.head)}</span>}
          </p>
        )}
        {'fit' in d.day && <p className="small">{d.day.fit === 'both' ? p2.goodForBoth : d.day.fit === 'a' ? p2.goodForOne(reading.names.a, reading.names.b, d.day.b.grade === 'Avoid') : d.day.fit === 'b' ? p2.goodForOne(reading.names.b, reading.names.a, d.day.a.grade === 'Avoid') : p2.plain}</p>}
        {!(short && brief) && d.why.map((t, i) => line(t, i, 'small ap-why', brief))}
        {d.warnings.map((t, i) => line(t, i, 'small ap-warn', brief))}
        <DayNotes notes={d.notes} />
        {others?.get(d.iso) && <OthersLine arts={others.get(d.iso)!} cultures={cultures} lang={lang} />}
        {remind(reminders[list.indexOf(d)].filter((r) => !everyDay.some((x) => x.text === r.text)))}
      </>
    )
  }

  const [first, ...next] = list
  const more = next.slice(0, 2)
  const pairs = days.filter((d): d is PairDay => 'fit' in d)
  const pairHours = (d: PairDay) => (reading.a && reading.b ? hoursForBoth(d, { a: reading.a, b: reading.b }, reading.purpose, reading.own) : null)
  const says: Say[] = first && others?.get(first.iso) ? [...(first.art ? [sayOf(first.art, lang)] : []), ...others.get(first.iso)!.map((a) => sayOf(about(first.iso, { ...a, almanac: undefined }) as ArtDay, lang))] : first?.art ? [sayOf(first.art, lang)] : []

  return (
    <div className="ap-two">
      <section className="card gd-best ap-best" aria-labelledby="ap-best-title" data-ask>
        <h3 id="ap-best-title">{'fit' in (days[0] ?? {}) ? p2.title(reading.names.a, reading.names.b) : w.best}</h3>
        {by && <p className="small muted ap-by">{by}</p>}
        {!first ? (
          <p>{onlyAgreed ? w.agreed.none : (silent ?? w.noDay(span))}</p>
        ) : (
          <>
            {near.length > 0 && <p className="small">{silent ?? w.near(span)}</p>}
            <div className={`ap-first grade-${first.grade.toLowerCase()}`}>
              <p className="ap-date">
                <b>{longDate(first.iso, lang)}</b> {badge(first)}
              </p>
              {body(first, false)}
            </div>
            {more.length > 0 && (
              <>
                <h4 className="ap-sub">{w.next}</h4>
                <ol className="gd-best-list ap-next">
                  {more.map((d) => (
                    <li key={d.iso} className={`grade-${d.grade.toLowerCase()}`}>
                      <p className="ap-date">
                        <b>{longDate(d.iso, lang)}</b> {badge(d)}
                      </p>
                      {body(d, true)}
                    </li>
                  ))}
                </ol>
              </>
            )}
            {everyDay.length > 0 && (
              <div className="ap-every">
                <span className="small">{w.everyDay}</span>
                {remind(everyDay)}
              </div>
            )}
            {reading.hours && <p className="small muted">{w.hoursNote}</p>}
          </>
        )}
        {!short && !onlyAgreed && pairs.length > 0 && <OneOnly days={pairs} shown={new Set(list.map((d) => d.iso))} names={reading.names} hours={pairHours} lang={lang} />}
        {cultures.length > 0 && setOnlyAgreed && (
          <div className="ap-agreed" data-no-ask>
            <label className="check">
              <input type="checkbox" checked={!!onlyAgreed} disabled={!agreed} onChange={(e) => setOnlyAgreed(e.target.checked)} /> <span>{w.agreed.only}</span>
            </label>
            <span className="small muted" role="status">
              {agreed ? w.agreed.found(agreed.length) : w.agreed.looking}
            </span>
          </div>
        )}
        {says.length > 0 && !short && <Others says={says} about="day" />}
        {foot}
      </section>
      <AvoidDays days={days} reading={reading} short={short} lang={lang} />
    </div>
  )
}

/** One art's answer on a day, for "What the others say". */
function sayOf(a: ArtDay, lang: Lang): Say {
  const why = a.grade === 'Avoid' ? (a.bans?.[0] ?? a.warnings[0]) : a.art === 'vedic' ? a.reasons[1] : (a.reasons[0] ?? a.warnings[0])
  return { art: a.art, name: artInGroup(a.art, lang), stand: a.noView ? null : standOf(a.grade), word: a.noView ? undefined : dayWord(a, lang), line: a.noView ? a.slotsNote && <TermText s={a.slotsNote} /> : why && <TermText s={why} /> }
}

/** The days to avoid in the same stretch, one reason each. */
function AvoidDays({ days, reading, short, lang }: { days: readonly (DayResult | PairDay)[]; reading: Reading; short?: boolean; lang: Lang }) {
  const w = pick(ASK, lang).avoid
  const groups = useMemo(() => avoidGroups(days, reading), [days, reading])
  const [open, setOpen] = useState(false)
  const isos = groups.flatMap((g) => g.isos.map((iso) => ({ iso, g }))).sort((a, b) => a.iso.localeCompare(b.iso))
  const shown = groups.slice(0, short ? 3 : 5).sort((a, b) => a.isos[0].localeCompare(b.isos[0]))
  return (
    <section className="card ap-avoid" aria-labelledby="ap-avoid-title" data-ask>
      <h3 id="ap-avoid-title">
        {w.title}
      </h3>
      {!groups.length && <p className="small">{w.none}</p>}
      <ul className="ap-avoid-list">
        {shown.map((g) => {
          const d = shortDays(g.isos, lang, 6)
          return (
            <li key={`${g.why.who}${g.isos[0]}`}>
              <b>
                {d.months.map((m) => (
                  <span key={m} className="ap-month">
                    {m}
                  </span>
                ))}
                {d.left > 0 && <span className="ap-month"> {w.left(d.left)}</span>}
              </b>
              {d.weekday && <span className="small"> ({d.weekday})</span>}
              <span className="small ap-avoid-why">
                <TermText s={g.why.text} />
              </span>
            </li>
          )
        })}
      </ul>
      {!short && isos.length > 0 && (groups.length > shown.length || isos.length > 5) && (
        <details className="fold" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
          <summary className="fold-summary">
            <span className="fold-title">{w.all(isos.length)}</span>
          </summary>
          {open && (
            <ShortList items={isos} first={10} resetKey={isos[0].iso}>
              {(xs) => (
                <ul className="ap-avoid-list">
                  {xs.map(({ iso, g }) => (
                    <li key={iso}>
                      <b>{longDate(iso, lang)}</b>
                      <span className="small ap-avoid-why">
                        <TermText s={g.why.text} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </ShortList>
          )}
        </details>
      )}
      {groups.length > 0 && !short && <p className="small muted">{w.note}</p>}
    </section>
  )
}

