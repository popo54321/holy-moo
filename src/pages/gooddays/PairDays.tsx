// Good days for two people (ROADMAP J38): the days good for only one of them and why, and one day in
// the full list. The days good for both are on the answer card (src/pages/ask/DayPicks.tsx).
import { useState } from 'react'
import { nameDay, nameIn } from '../../calendar/gooddays/named.ts'
import { oneSided, type PairDay, type PairWhy, type Stretch } from '../../calendar/gooddays/pair.ts'
import type { DayNote } from '../../calendar/gooddays/types.ts'
import { longDate } from '../../i18n/dates.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { todayIso } from '../../core/time/index.ts'
import { thatDay } from '../../i18n/thatDay.ts'
import ArtBlock from './ArtBlock.tsx'
import { DayNotes } from './DayNotes.tsx'
import { artInGroup, gradeWord } from '../../calendar/gooddays/choices.ts'
import { PAIR_WORDS } from './pairWords.ts'
import { hoursText } from './pairView.ts'
import TermText from './TermText.tsx'
import { Fold } from '../../core/ui/answer/Fold.tsx'
import { AskAi } from '../../shared/askai/AskAi.tsx'
import type { Person } from '../../people/people.ts'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'

const SHOWN = 3

interface Names {
  a: string
  b: string
}

/** "Tester: Avoid. Bazi: the day clashes with your birth year." */
function OneSide({ name, d, why: bad, plus, many, lang }: { name: string; d: PairDay['a']; why: PairWhy | null; plus: PairWhy | null; many: boolean; lang: Lang }) {
  const p = pick(PAIR_WORDS, lang)
  // A good day leads with what makes it good for this person, any other day with what holds it back.
  const good = d.grade === 'Good' || d.grade === 'Excellent'
  // Both good for the same personal reason: neither has one of their own, so the day's first reason stands.
  const own = d.arts.length === 1 && d.arts[0].reasons[0]
  const why = good ? (plus ?? bad ?? (own ? { art: d.arts[0].art, text: own } : null)) : bad
  return (
    <span className="small gd-pair-side">
      <b>{name}</b> <span className={`grade ${d.grade.toLowerCase()}`}>{gradeWord(d.grade, lang)}</span>{' '}
      {why ? (
        <>
          {many && <span className="muted">{artInGroup(why.art, lang)} </span>}
          <TermText s={nameIn(d.iso === todayIso() ? why.text : thatDay(why.text), name, lang)} />
        </>
      ) : (
        !good && p.nothingSpecial
      )}
    </span>
  )
}

/** The line that says who the day is good for. */
const fitLine = (d: PairDay, n: Names, lang: Lang): string => {
  const p = pick(PAIR_WORDS, lang)
  if (d.fit === 'both') return p.goodForBoth
  if (d.fit === 'a') return p.goodForOne(n.a, n.b, d.b.grade === 'Avoid')
  if (d.fit === 'b') return p.goodForOne(n.b, n.a, d.a.grade === 'Avoid')
  return d.grade === 'Avoid' ? p.avoid : p.plain
}

function Hours({ hours, lang }: { hours: Stretch[] | null; lang: Lang }) {
  const p = pick(PAIR_WORDS, lang)
  if (!hours) return null
  return <span className="small gd-best-time">{hours.length ? p.hours(hoursText(hours, lang)) : p.noHours}</span>
}

/**
 * The day's notes are about the day and not about either person, so they stand once, without the
 * sentence that depends on whose hours are read. A day either should avoid takes that person's wording.
 */
const pairNotes = (d: PairDay): DayNote[] => {
  const notes = (d.a.grade === 'Avoid' ? d.a : d.b).arts.flatMap((a) => a.notes ?? []).map((n): DayNote => ({ ...n, own: undefined }))
  return d.iso === todayIso() ? notes : thatDay(notes)
}

/** The days good for only one of the two, three at most, each person's reason beside them. For a couple with few shared days, or a day that matters more to one. */
export function OneOnly({ days, shown, names, hours, lang }: { days: readonly PairDay[]; /** The days the card has already. */ shown: ReadonlySet<string>; names: Names; hours: (d: PairDay) => Stretch[] | null; lang: Lang }) {
  const one = oneSided([...days])
    .filter((d) => !shown.has(d.iso))
    .slice(0, SHOWN)
  if (!one.length) return null
  const many = one[0].a.arts.length > 1
  return (
    <Fold title={pick(PAIR_WORDS, lang).oneTitle} eager className="gd-one-only">
      <ol className="gd-best-list">
        {one.map((d) => (
          <li key={d.iso} className={`grade-${d.grade.toLowerCase()}`}>
            <span className="gd-best-head">
              <b>{longDate(d.iso, lang)}</b>
            </span>
            <span className="small">{fitLine(d, names, lang)}</span>
            <OneSide name={names.a} d={d.a} why={d.whyA} plus={d.plusA} many={many} lang={lang} />
            <OneSide name={names.b} d={d.b} why={d.whyB} plus={d.plusB} many={many} lang={lang} />
            {d.grade !== 'Avoid' && <Hours hours={hours(d)} lang={lang} />}
            <DayNotes notes={pairNotes(d)} />
          </li>
        ))}
      </ol>
    </Fold>
  )
}

/** One day in the full list, with each person's reasons and hours behind a button. */
export function PairDayCard({ d, names, hours, waking, picked, onPick, lang, people }: { people: readonly Person[]; d: PairDay; names: Names; hours: Stretch[] | null; waking: boolean; picked: boolean; onPick: () => void; lang: Lang }) {
  const [open, setOpen] = useState(false)
  const w = pick(W, lang)
  const p = pick(PAIR_WORDS, lang)
  const many = d.a.arts.length > 1
  return (
    <div className={`good-day grade-${d.grade.toLowerCase()}`} data-ask>
      <div className="gd-head">
        <label className="gd-pick" title={w.tickToAdd}>
          <input type="checkbox" checked={picked} onChange={onPick} aria-label={w.addToTheCalendar(longDate(d.iso, lang))} />
        </label>
        <span className="gd-date">{longDate(d.iso, lang)}</span>
        <span className={`grade ${d.grade.toLowerCase()}`}>{gradeWord(d.grade, lang)}</span>
      </div>
      <div className="gd-pair-lines">
        <span className="small">{fitLine(d, names, lang)}</span>
        <OneSide name={names.a} d={d.a} why={d.whyA} plus={d.plusA} many={many} lang={lang} />
        <OneSide name={names.b} d={d.b} why={d.whyB} plus={d.plusB} many={many} lang={lang} />
        {d.grade !== 'Avoid' && <Hours hours={hours} lang={lang} />}
        {open && <DayNotes notes={pairNotes(d)} full />}
      </div>
      <button type="button" className="link-btn small gd-pair-more" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? p.hideDetail : p.showDetail}
      </button>
      {open &&
        ([
          [names.a, d.a],
          [names.b, d.b],
        ] as const).map(([name, x], i) => (
          <div key={i} className="gd-culture">
            <h4 className="gd-culture-name">{p.forPerson(name)}</h4>
            {x.arts.map((a) => (
              <ArtBlock key={a.art} a={nameDay(a, name, lang)} iso={d.iso} notes={false} showName={many} waking={waking} lang={lang} />
            ))}
          </div>
        ))}
      {open && <AskAi title={longDate(d.iso, lang)} people={people} />}
    </div>
  )
}
