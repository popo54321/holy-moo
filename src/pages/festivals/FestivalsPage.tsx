// Festivals and offerings (ROADMAP J8, J39): the festivals and holy days of six
// traditions in a year, with the dates worked out for that year, what each is for,
// what to offer, what people do and an easy way in for someone new to it, links to
// Good days and a calendar file. The data is in src/sections/festivals/.
import { useEffect, useMemo, useState } from 'react'
import { filterLabel } from '../../shared/lens/lensLabel.ts'
import { useCultureFilter } from '../../shared/lens/useCultureFilter.ts'
import { useLang } from '../../i18n/lang.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import type { TabProps } from '../../sections/types.ts'
import { FESTIVALS, FESTIVAL_ORIGINS, festivalById } from '../../sections/festivals/data.ts'
import { FESTIVAL_YEARS, datesInSteps } from '../../sections/festivals/dates.ts'
import { KINDS, type Festival, type Kind } from '../../sections/festivals/types.ts'
import { kindOf } from '../../sections/festivals/upcoming.ts'
import { todayYmd } from '../../core/time/index.ts'
import { OriginPicker, Pills, ShelfCard, ShelfIntro, ShelfList } from '../../shared/entries/Shelf.tsx'
import { useOpenEntry } from '../../shared/entries/useOpenEntry.ts'
import { AdjustRow } from '../../core/ui/answer/AdjustRow.tsx'
import { clearFestivalAsk, peekFestivalAsk } from './handoff.ts'
import { dateLabel, festivalsOf, isOver, nextFestivals, daysBetween, yearAhead, type Dated } from './list.ts'
import { FESTIVAL_WORDS } from './words.ts'
import { FestivalDetail } from './FestivalDetail.tsx'
import './festivals.css'
import { FESTIVALS_WORLD } from '../../sections/world.ts'
import { useFollowed } from '../../shared/lens/customs.ts'
import { isOwn } from '../../shared/lens/lens.ts'
import { restOf, useWorld } from '../../shared/lens/useWorld.ts'
import { Loading } from '../../shared/Loading.tsx'
import { useInSteps } from '../../core/ui/useInSteps.ts'
import { useFolds } from '../../shared/entries/useFolds.ts'
import { WorldFold } from '../../shared/entries/WorldFold.tsx'
import { originsIn } from '../../systems/regions.ts'
import { shownOrigins, startFilter } from '../../shared/lens/lens.ts'
import { useMain } from '../../shared/main/main.ts'
import { PageTabs } from '../../shared/main/PageTabs.tsx'
import { newYearNear, nextHolyDay } from '../../shared/shelf/holyDay.ts'
import { HolyLine, NewYearCard } from '../../shared/shelf/HolyLine.tsx'
import { ShelfNotice, ShortShelf } from '../../shared/shelf/ListParts.tsx'
import { useTabs } from '../../shared/shelf/useTabs.ts'
import { SHELF_NEW_WORDS } from '../../shared/shelf/words.ts'
import { AddToCalendar } from './AddToCalendar.tsx'
import { iconOf } from './festivalBits.ts'

/** The year shown, with Previous and Next buttons, inside the years every calendar covers. */
function YearSwitch({ year, onChange }: { year: number; onChange: (y: number) => void }) {
  const w = useWords(FESTIVAL_WORDS)
  return (
    <div className="festival-year" role="group" aria-label={w.year}>
      <button className="btn" onClick={() => onChange(year - 1)} disabled={year <= FESTIVAL_YEARS.from} aria-label={`${w.prevYear}: ${w.yearName(year - 1)}`}>
        ‹ {w.yearName(year - 1)}
      </button>
      <strong className="festival-year-now">{w.yearName(year)}</strong>
      <button className="btn" onClick={() => onChange(year + 1)} disabled={year >= FESTIVAL_YEARS.to} aria-label={`${w.nextYear}: ${w.yearName(year + 1)}`}>
        {w.yearName(year + 1)} ›
      </button>
    </div>
  )
}

const NONE: readonly Festival[] = []

/**
 * The dates take a phone a while, so they are worked out in steps: the app's own festivals first, then the
 * world's, which count as not there until then. The years are the one shown and those around today, for what is on or next.
 */
function useDated(found: readonly Festival[], now: number, shown: number): { ready: boolean; world: readonly Festival[] } {
  const years = useMemo(() => [...new Set([now - 1, now, now + 1, shown])], [now, shown])
  const own = useMemo(() => () => datesInSteps(FESTIVALS, years), [years])
  const ready = useInSteps(own, true) ?? false
  const others = useMemo(() => (ready && found.length ? () => datesInSteps(found, years) : null), [ready, found, years])
  return { ready, world: useInSteps(others) ? found : NONE }
}

export default function FestivalsPage({ go }: TabProps) {
  const nw = useWords(SHELF_NEW_WORDS).festivals
  const main = useMain()
  const [tabKey, openTab] = useTabs('festivals')
  const [lang] = useLang()
  const w = useWords(FESTIVAL_WORDS)
  const t = useBoth()
  const today = todayYmd()
  // A festival opened from Today or the Calendar (handoff.ts), in its own year.
  const [ask] = useState(peekFestivalAsk)
  useEffect(clearFestivalAsk, [])
  const [year, setYear] = useState(ask?.year ?? today.year)
  // The year the list is on, kept while a festival from another year is open.
  const [listYear, setListYear] = useState(today.year)
  // Starts on the culture chosen in the header (ROADMAP J16).
  // The rest of the world's come once the page has drawn (J100).
  const { festivals: found } = useWorld(FESTIVALS_WORLD)
  useFollowed()
  const folds = useFolds()
  const origins = originsIn([...FESTIVAL_ORIGINS, ...found.flatMap((f) => f.origins)])
  const [culture, setCulture] = useCultureFilter(origins)
  const [kind, setKind] = useState<Kind | null>(null)
  const [open, show] = useOpenEntry(ask?.id ?? null)
  const { ready, world } = useDated(found, today.year, year)
  const festival = open ? (festivalById(open) ?? found.find((f) => f.id === open)) : undefined
  if (festival)
    return (
      <div className="shelf-page festivals-page">
        <FestivalDetail f={festival} year={year} onBack={() => {
          setYear(listYear)
          show(null)
        }} go={go} />
      </div>
    )

  // This year reads as the 12 months from today; any other year as its own calendar year.
  const thisYear = year === today.year
  // Without a filter the list is the app's own six calendars and the peoples chosen or followed; the rest of the world is in the fold.
  const all = [...FESTIVALS, ...(culture ? world : world.filter((f) => isOwn(f)))]
  const inYear = (l: readonly Festival[], by: { culture?: typeof culture; kind: Kind | null }) => (!ready ? [] : thisYear ? yearAhead(l, today, by) : festivalsOf(l, year, by))
  const list = inYear(all, { culture, kind })
  const rest = inYear(restOf(FESTIVALS, world, list.map((x) => x.f), (l) => [...l], (f) => f.origins), { kind })
  const next = ready ? nextFestivals(all, today, culture) : []
  // What is still to come first, then the monthly days, then what is over, folded up.
  const yearly = list.filter((x) => kindOf(x.f) !== 'monthly')
  const monthly = list.filter((x) => kindOf(x.f) === 'monthly')
  const past = ready && thisYear ? festivalsOf(all, year, { culture, kind }).filter((x) => kindOf(x.f) !== 'monthly' && !x.about && x.all.every((d) => isOver(d, today))) : []
  const card = ({ f, date, about }: Dated) => (
    <ShelfCard
      key={f.id}
      title={`${iconOf(f.origins[0])} ${t(f.names)}`}
      sub={about ? t(about) : dateLabel(date, w, true)}
      text={t(f.whatFor)}
      tags={[...f.origins.map((o) => w.cultures[o]), ...(kindOf(f) === 'festival' ? [] : [w.kinds[kindOf(f)]]), ...(!about && isOver(date, today) ? [w.passed] : [])]}
      onOpen={() => {
        // A card from the start of next year opens on that year.
        setYear(date.start.year)
        show(f.id)
      }}
    />
  )
  const openOn = (id: string, y: number) => {
      setYear(y)
      show(id)
    }
    const withId = (l: readonly Dated[]) => l.map((x) => ({ ...x, id: x.f.id }))
    const wanPhra = festivalById('wan-phra')!
    const thai = shownOrigins().includes('thai')
    // The holy days and what is coming don't follow the year and the kind picked for the whole-year list.
    const ahead = ready ? yearAhead(all, today, { culture, kind: null }) : []
    // New Year's Day is everybody's, but stands in the Western list alone: without that one it joins the list of what is coming.
    const eve = festivalById('western-new-year')!
    const withNewYear = (l: readonly Dated[]) => (!ready || culture !== startFilter(origins) || l.some((x) => x.f === eve) ? [...l] : [...l, ...yearAhead([eve], today)].sort((a, b) => daysBetween(b.date.start, a.date.start)))
    // What the year's list draws, New Year's Day with it, so the count and the calendar file say the same.
    const yearCards = thisYear && kind !== 'shrine' && kind !== 'monthly' ? withNewYear(yearly) : yearly
    const shownCount = yearCards.length + monthly.length
    const adding = (kind === 'monthly' ? monthly : yearCards).map(({ f, all }) => ({ f, dates: all.filter((d) => !isOver(d, today)) }))
    const near = newYearNear(today)
    // Among several traditions the main one's festivals come first, so that its next one isn't lost between the others'.
    const coming = (near ? ahead : withNewYear(ahead)).filter((x) => kindOf(x.f) !== 'monthly')
    const [ofMain, ofOthers] = [coming.filter((x) => x.f.origins.includes(main.culture)), coming.filter((x) => !x.f.origins.includes(main.culture))]
    const split = culture === startFilter(origins) && main.others.length > 0 && ofMain.length > 0 && ofOthers.length > 0
    const others = ahead.filter((x) => kindOf(x.f) === 'monthly' && x.f.id !== 'wan-phra')
    const otherDays = others.length > 0 && (
      <section>
        <h3>{w.monthlyTitle}</h3>
        <p className="small muted">{w.monthlyNote}</p>
        <div className="shelf-cards">{others.map(card)}</div>
      </section>
    )
    const holyDay = <FestivalDetail f={wanPhra} year={(nextHolyDay(today)?.day ?? today).year} go={go} />
    return (
      <div className="shelf-page festivals-page">
        <ShelfIntro pose="lantern" cowAlt={w.cowAlt} title={w.title} notice={w.notice} noticeBelow>
          <p>{w.intro}</p>
        </ShelfIntro>
        <PageTabs
          key={tabKey}
          page="festivals"
          label={nw.tabs}
          tabs={[
            {
              id: 'soon',
              label: nw.soon,
              body: () => (
                <>
                  {next.length > 0 && (
                    <div className="festival-nexts">
                      {next.map((n) => (
                        <button key={n.f.id} className="festival-next" onClick={() => openOn(n.f.id, (n.date.main ?? n.date.start).year)}>
                          {iconOf(n.f.origins[0])} {w.nextUp(t(n.f.names), n.days)}
                        </button>
                      ))}
                    </div>
                  )}
                  {thai && <HolyLine onOpen={() => openTab('holy')} />}
                  {near && <NewYearCard onEntry={openOn} go={go} />}
                  {ready ? (
                    (split ? [ofMain, ofOthers] : [coming]).map((part, i) => (
                      <section key={i}>
                        {split && <h3>{i ? nw.fromOthers : nw.fromMain(main.name)}</h3>}
                        <ShortShelf items={withId(part)} resetKey={culture ?? ''} first={split ? 3 : 5}>
                          {(l) => <div className="shelf-cards">{l.map(card)}</div>}
                        </ShortShelf>
                      </section>
                    ))
                  ) : (
                    <Loading />
                  )}
                </>
              ),
            },
            {
              id: 'holy',
              label: thai ? nw.holy : w.kinds.monthly,
              body: () => (
                <>
                  {!thai && otherDays}
                  {holyDay}
                  {thai && otherDays}
                </>
              ),
            },
            {
              id: 'year',
              label: nw.year,
              body: () => (
                <>
                  <AdjustRow
                    className="shelf-adjust"
                    title={w.adjustTitle}
                    summary={[!ready ? w.yearName(year) : thisYear ? w.shownAhead(shownCount) : w.shownShort(shownCount, w.yearName(year)), filterLabel(culture, w.cultures, lang), kind && w.kinds[kind]].filter(Boolean).join(' · ')}
                  >
                    <div className="shelf-filters">
                      <YearSwitch
                        year={year}
                        onChange={(y) => {
                          setYear(y)
                          setListYear(y)
                        }}
                      />
                      <OriginPicker pills label={w.culture} options={origins} names={w.cultures} icon={iconOf} value={culture} onChange={setCulture} />
                      <Pills label={w.kind} options={KINDS.map((id) => ({ id, label: w.kinds[id] }))} value={kind} onChange={setKind} />
                    </div>
                  </AdjustRow>
                  {!ready ? (
                    <Loading />
                  ) : (
                    <>
                      {yearly.length > 0 ? (
                        <ShortShelf items={withId(yearCards)} resetKey={`${year}|${culture}|${kind}`} first={8}>
                          {(l) => <div className="shelf-cards">{l.map(card)}</div>}
                        </ShortShelf>
                      ) : (
                        !monthly.length && (
                          <ShelfList
                            shown={0}
                            onReset={() => {
                              setCulture(null)
                              setKind(null)
                            }}
                          >
                            {null}
                          </ShelfList>
                        )
                      )}
                      {kind === 'monthly' && monthly.length > 0 && (
                        <section>
                          <h3>{w.monthlyTitle}</h3>
                          <p className="small muted">{w.monthlyNote}</p>
                          <div className="shelf-cards">{monthly.map(card)}</div>
                        </section>
                      )}
                      {kind !== 'monthly' && monthly.length > 0 && (
                        <button type="button" className="btn secondary shelf-line-btn" onClick={() => openTab('holy')}>
                          {w.monthlyTitle} ({monthly.length})
                        </button>
                      )}
                      {past.length > 0 && (
                        <details className="festival-past">
                          <summary>{w.passedTitle(past.length)}</summary>
                          <div className="shelf-cards">{past.map(card)}</div>
                        </details>
                      )}
                      <WorldFold entries={rest} peopleOf={(x) => x.f.origins} folds={folds}>
                        {(l) => <div className="shelf-cards">{l.map(card)}</div>}
                      </WorldFold>
                      <AddToCalendar list={adding} file={`festivals-${year}${culture ? `-${culture}` : ''}`} />
                      {!kind && adding.length > 0 && monthly.length > 0 && <p className="small muted">{w.addNoteMonthly}</p>}
                    </>
                  )}
                </>
              ),
            },
          ]}
        />
        <ShelfNotice>{w.notice}</ShelfNotice>
      </div>
    )
}
