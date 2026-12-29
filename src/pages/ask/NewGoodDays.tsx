// Good days (December 2026), built around one answer. It asks what the day is for, who for,
// when and which hours, in the open; it answers with the best day, the next ones and the days to avoid; and
// everything today's page has stands below: the picture, the wedding customs, the region, the calendar file and
// every day with its reasons. The days themselves are the same search (src/calendar/gooddays).
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ArtId } from '../../arts/ids.ts'
import { REGION_PURPOSES } from '../../arts/thaiRules.ts'
import { MAX_ALL, MAX_ONE, artInGroup, chosenArts, groupOfChoice, loadArt, pageChoice, type Choice } from '../../calendar/gooddays/choices.ts'
import type { DayResult } from '../../calendar/gooddays/finder.ts'
import { byPair, rankPairs, type PairDay } from '../../calendar/gooddays/pair.ts'
import { ART_ORDER, noViewLine, type DayCtx } from '../../calendar/gooddays/types.ts'
import { PURPOSES, purposeById } from '../../calendar/purposes.ts'
import '../../calendar/calendar.css'
import { AGREE_WORDS } from '../../core/agree/index.ts'
import { KEYS, write } from '../../core/store/index.ts'
import { BANGKOK, ymdOf } from '../../core/time/index.ts'
import { shortDate } from '../../i18n/dates.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import ArtMethods from '../gooddays/ArtMethods.tsx'
import ArtPicker from '../gooddays/ArtPicker.tsx'
import CalendarFileCard from '../gooddays/CalendarFileCard.tsx'
import { saveDays, savePairDays, type EventShape } from '../gooddays/calendarFile.ts'
import DayCard from '../gooddays/DayCard.tsx'
import '../gooddays/gooddays.css'
import { clearGoodDaysAsk, peekGoodDaysAsk } from '../gooddays/handoff.ts'
import { PairDayCard } from '../gooddays/PairDays.tsx'
import { FOR_TWO, WEDDING, hoursForBoth } from '../gooddays/pairView.ts'
import { PAIR_WORDS } from '../gooddays/pairWords.ts'
import PurposeNote from '../gooddays/PurposeNote.tsx'
import SchoolsNote from '../gooddays/SchoolsNote.tsx'
import SearchControls from '../gooddays/SearchControls.tsx'
import SearchNotes from '../gooddays/SearchNotes.tsx'
import { goodDaysCard } from '../gooddays/shareCard.ts'
import { timesPlace } from '../gooddays/timesPlace.ts'
import WeddingCustoms from '../gooddays/WeddingCustoms.tsx'
import { GOODDAYS_PAGE_WORDS } from '../gooddays/words.ts'
import ZiweiNote from '../gooddays/ZiweiNote.tsx'
import '../../people/people.css'
import { personFor, usePersonChart } from '../../people/usePerson.ts'
import { memoBy } from '../../shared/agree/memo.ts'
import { TraditionPicker } from '../../shared/agree/AgreeBlock.tsx'
import { AdjustRow } from '../../shared/answer/AdjustRow.tsx'
import { Chips } from '../../shared/answer/Chips.tsx'
import { Fold } from '../../shared/answer/Fold.tsx'
import { AskAi } from '../../shared/askai/AskAi.tsx'
import { placeNameIn, useHomeTown } from '../../shared/homeTown/homeTown.ts'
import { isWide, useLens } from '../../shared/lens/lens.ts'
import { cultureName } from '../../shared/lens/lensLabel.ts'
import { LENS_WORDS } from '../../shared/lens/words.ts'
import { cardPerson } from '../../shared/picture/cardPerson.ts'
import { SharePicture } from '../../shared/picture/SharePicture.tsx'
import { RegionFold } from '../../shared/thaiRegion/RegionChoice.tsx'
import { useThaiRegion } from '../../shared/thaiRegion/thaiRegion.ts'
import { useTradition } from '../../shared/tradition.ts'
import { groupOfArt } from '../../systems/groups.ts'
import { clearAdded, peekAdded } from '../../shared/day/adding.ts'
import { useMain } from '../../shared/main/main.ts'
import { ShortList } from '../../shared/main/ShortList.tsx'
import { DayPicks } from './DayPicks.tsx'
import type { Reading } from './dayFacts.ts'
import { hoursOf, useNewSearch } from './goodDaysSearch.ts'
import { clearPlan, peekPlan } from './handoff.ts'
import { PurposeChooser, SearchPills } from './SearchPills.tsx'
import { useAgreed, useDaysRead, useOtherReader, useOthersOf } from './useDays.ts'
import { useSlow } from './useSlow.ts'
import { ASK } from './words.ts'
import './ask.css'

const byDate = (a: { iso: string }, b: { iso: string }) => a.iso.localeCompare(b.iso)

export default function NewGoodDays() {
  const chart = usePersonChart()
  const who = chart.view
  const [lang] = useLang()
  const w = pick(GOODDAYS_PAGE_WORDS, lang)
  const p2 = pick(PAIR_WORDS, lang)
  const n = pick(ASK, lang)
  const [ask] = useState(peekGoodDaysAsk)
  const [added] = useState(peekAdded)
  const [planning] = useState(peekPlan)
  const [search, setSearch, keep] = useNewSearch(ask, added, !!planning)
  useEffect(() => {
    clearGoodDaysAsk()
    clearAdded()
    clearPlan()
    keep()
    // Once, as the page opens: what a link asked for is then the search to remember.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [choosing, setChoosing] = useState(false)

  // Which art picks the days: a link's own, else the one picked by hand on this page, else the main tradition's.
  const lens = useLens()
  const main = useMain()
  const inLens = useMemo(() => ART_ORDER.filter((a) => lens.arts.includes(a)), [lens.arts])
  const [byHand, setByHand] = useState<Choice>(() => ask?.art ?? loadArt())
  // A link's art stands until one is picked here; the page doesn't call it the reader's own pick.
  const [linked, setLinked] = useState(!!ask?.art)
  const lensId = lens.lens
  const wide = isWide(lensId) && lens.combined
  const mainArt = main.artOf(inLens)
  const handPicked = !lens.combined && inLens.includes(byHand as ArtId)
  const art = lens.combined ? pageChoice(byHand, lensId, true) : handPicked ? byHand : (mainArt ?? pageChoice(byHand, lensId, false))
  const setArt = (a: Choice) => {
    setByHand(a)
    setLinked(false)
    write(KEYS.goodDaysArt, a) // storage full or blocked: the choice still holds for this visit
  }
  const chosenGroup = groupOfChoice(art)
  const arts = useMemo(() => chosenArts(art, wide, lensId), [art, wide, lensId])
  const all = arts.length > 1

  const { when, sortBy, daytime, useChart } = search
  const typedDays = Number(search.daysText) || 0
  const home = useHomeTown()
  const purpose = purposeById(search.purposeId) ?? PURPOSES[0]
  const place = timesPlace(search.placeChoice, search.town, who?.birthPlace ?? null, home)
  const placeName = place === BANGKOK ? w.bangkokPlace : placeNameIn(place, lang)
  const max = all ? MAX_ALL : MAX_ONE
  const span = Math.min(Math.max(typedDays || 1, 1), max)
  const person = useChart && who ? who.views : null
  const [own] = useTradition()

  const people = chart.people
  const second = search.second && search.second !== chart.person.id ? people.people.find((x) => x.id === search.second) : undefined
  const other = useMemo(() => (second ? personFor(people, second, lang) : null), [people, second, lang])
  const personB = person ? (other?.view?.views ?? null) : null
  const names = useMemo(() => ({ a: chart.name, b: other?.name ?? '' }), [chart.name, other?.name])
  const two = useMemo(() => (person && personB ? { a: person, b: personB } : null), [person, personB])

  const [region] = useThaiRegion()
  const hours = useMemo(() => hoursOf({ hours: search.hours, own: search.own }), [search.hours, search.own])
  const opts = useMemo(() => {
    void region // thaiDay reads the setting itself, so a new region is a new search
    return { purpose, from: ymdOf(search.from), place, weekdaysOnly: when === 'weekdays', weekendsOnly: when === 'weekends', daytimeOnly: daytime || (!!hours && hours.from >= 420 && hours.to <= 1260), lang, plain: true, own }
  }, [purpose, search.from, place, when, daytime, hours, lang, own, region])
  const reading = useMemo((): Reading => ({ purpose, own, hours, a: person, b: personB, names, lang }), [purpose, own, hours, person, personB, names, lang])
  const [hideSplit, setHideSplit] = useState(false)
  const [onlyAgreed, setOnlyAgreed] = useState(false)
  const picked = search.picked && !choosing
  const { read, soFar } = useDaysRead(arts, opts, picked ? span : 0, reading, hideSplit)

  const culture = arts.length === 1 ? groupOfArt(arts[0]) : null
  const cultures = useMemo(() => (lens.combined ? [] : [...new Set(inLens.map(groupOfArt))].filter((c) => c !== culture)), [lens.combined, inLens, culture])
  const otherArts = useMemo(() => (cultures.length || inLens.length > 1 ? (lens.combined ? [] : inLens.filter((a) => !arts.includes(a))) : []), [cultures, inLens, lens.combined, arts])
  const reader = useOtherReader(otherArts, opts, reading)
  const agreed = useAgreed(read?.ranked, cultures, reader)
  const strong = (read?.ranked ?? []).filter((d) => d.grade === 'Excellent' || d.grade === 'Good')
  const source = onlyAgreed && agreed ? agreed : strong.length ? strong : (read?.ranked ?? [])
  const others = useOthersOf(source.slice(0, 3).map((d) => d.iso), reader, otherArts.length > 0)
  const slow = useSlow(person, arts.length === 1 ? arts[0] : null, purpose, search.from, span, lang)

  // Every day, as today's page lists them.
  const days = read?.days ?? []
  const singles = read?.pairs ? [] : (days as DayResult[])
  const pairs = read?.pairs ?? []
  const everySingle = [...singles].sort(sortBy === 'score' ? (a, b) => b.score - a.score || byDate(a, b) : byDate)
  const everyPair = [...pairs].sort(sortBy === 'score' ? byPair : byDate)
  const rankedSingles = (read?.ranked ?? []).flatMap((d) => ('fit' in d.day ? [] : [d.day]))
  const rankedPairs = rankPairs(pairs)
  const bothHours = (d: PairDay) => (two ? memoBy(d, `hours|${purpose.id}|${own}`, () => hoursForBoth(d, two, purpose, own)) : null)
  const ctxOf = (d: DayResult): DayCtx => ({ date: d.date, iso: d.iso, weekday: d.weekday, purpose, person, place, daytimeOnly: daytime, lang, plain: true })
  const [ticked, setTicked] = useState<Set<string>>(() => new Set())
  const [shape, setShape] = useState<EventShape>('best')
  const tick = useCallback(
    (iso: string) =>
      setTicked((old) => {
        const next = new Set(old)
        if (!next.delete(iso)) next.add(iso)
        return next
      }),
    [],
  )
  const searched = { purpose, arts, place, daytime, lang, shape, own, key: chosenGroup ? `group-${chosenGroup}` : art.replace(':', '-') }

  const forTwo = FOR_TWO.has(purpose.id)
  const pills = (
    <SearchPills search={search} set={setSearch} span={span} max={max} purpose={picked ? purpose : null} onPurpose={() => setChoosing(true)} people={people} me={chart.person} second={second} back="gooddays" lang={lang} />
  )

  if (!picked)
    return (
      <div className="calendar good-days ap-page">
        <h2>{w.goodDayFinder}</h2>
        <PurposeChooser
          value={search.picked ? search.purposeId : null}
          onPick={(id) => {
            setSearch({ purposeId: id, picked: true })
            setChoosing(false)
            window.scrollTo({ top: 0 })
          }}
          onClose={search.picked ? () => setChoosing(false) : undefined}
          lang={lang}
        />
        {pills}
      </div>
    )

  const artLine = arts.length === 1 && inLens.length > 1 ? ` · ${artInGroup(arts[0], lang)}` : ''
  const searchLine = `${w.searchLine(lang === 'th' ? purpose.th : purpose.en, span, shortDate(search.from, lang))}${two ? ` · ${p2.searchFor(names.a, names.b)}` : ''}${artLine}`
  const askPeople = !useChart || !who ? [] : two && second ? [who.person, second] : [who.person]
  const brides = [person && { name: names.a, p: person }, personB && { name: names.b, p: personB }].flatMap((x) => (x && x.p.chart.input.gender === 'female' ? [{ name: x.name, animal: x.p.yearBranch }] : []))
  const goodIsos = days.filter((d) => d.grade === 'Good' || d.grade === 'Excellent').map((d) => d.iso)
  const shareCard = read && !two ? goodDaysCard(rankedSingles, purpose, lang) : null
  const births = askPeople.map((p, i) => ({ birth: p.form.date, name: two ? (i ? names.b : names.a) : undefined }))

  const by = lens.combined
    ? null
    : culture && (
        <>
          {inLens.length > 1 && handPicked && art !== mainArt ? (
            <>
              {linked ? n.by.link(cultureName(culture, lang)) : n.by.hand(artInGroup(arts[0], lang))}{' '}
              <button type="button" className="link" onClick={() => setArt('all')}>
                {n.by.back(main.name)}
              </button>
            </>
          ) : (
            n.by.main(cultureName(culture, lang))
          )}
        </>
      )

  return (
    <div className="calendar good-days ap-page" data-ask-in={`${w.goodDayFinder} · ${searchLine} · ${placeName}`}>
      <h2>{w.goodDayFinder}</h2>
      {pills}
      {forTwo && person && !two && (
        <p className="small ap-hint">
          {n.who.pairHint} {people.people.length < 2 && p2.addOther}
        </p>
      )}
      <SearchNotes days={typedDays} max={max} all={all} who={who} useChart={useChart} person={person} noZiwei={!!person && !person.ziwei} arts={arts} lang={lang} />
      {other && !other.view && (
        <p className="small">
          {p2.missing(names.b)} <a href="#people">{w.addBirthDetails}</a>
        </p>
      )}
      {read ? (
        <DayPicks
          days={read.days}
          ranked={read.ranked}
          agreed={agreed}
          reading={reading}
          by={by}
          cultures={cultures}
          others={others}
          span={span}
          lens={lensId}
          people={births}
          slow={slow}
          silent={singles[0] && noViewLine(singles[0].arts, false)}
          onlyAgreed={onlyAgreed}
          setOnlyAgreed={setOnlyAgreed}
          foot={read.ranked.length > 0 && <AskAi title={two ? p2.title(names.a, names.b) : w.bestDays} people={askPeople} />}
          lang={lang}
        />
      ) : (
        <section className="card gd-best">
          <p role="status">{two ? p2.working(span) : n.working(span)}</p>
          <progress className="gd-pair-progress" value={soFar} max={1} aria-label={n.working(span)} />
        </section>
      )}
      <AdjustRow className="gd-adjust" title={w.adjustTitle} summary={n.more(sortBy === 'score' ? w.bestScoreFirstThen : w.date, placeName)}>
        {wide ? (
          <ArtPicker art={art} setArt={setArt} chosenGroup={chosenGroup} arts={arts} all={all} inLens={inLens} lang={lang} />
        ) : (
          inLens.length > 1 && (
            <div className="gd-arts" role="group" aria-label={w.artsLabel}>
              <Chips<Choice> options={[...(lens.combined ? [{ id: 'all' as const, label: pick(LENS_WORDS, lang).allTogether }] : []), ...inLens.map((id) => ({ id, label: artInGroup(id, lang) }))]} value={art} onChange={setArt} />
            </div>
          )
        )}
        <SearchControls search={search} set={setSearch} span={span} place={place} placeName={placeName} who={who} rest lang={lang} />
        {all && (
          <>
            <label className="small gd-hide-split check">
              <input type="checkbox" checked={hideSplit} onChange={(e) => setHideSplit(e.target.checked)} /> {pick(AGREE_WORDS, lang).hideSplit}
            </label>
            <TraditionPicker lang={lang} compact />
          </>
        )}
      </AdjustRow>
      {shareCard && <SharePicture name="holy-moo-good-days" card={() => shareCard} people={useChart && who ? [cardPerson(who.person, who.index, lang)] : []} />}
      {arts.includes('thai') && REGION_PURPOSES.includes(purpose.id) && <RegionFold lang={lang} />}
      {WEDDING.has(purpose.id) && <WeddingCustoms arts={arts} north={region === 'chiangmai'} brides={brides} from={search.from} days={goodIsos} lang={lang} />}
      <Fold main className="gd-every" title={w.everyDay} note={w.everyDayNote} openTitle={w.hideEveryDay}>
        <p>
          {two ? (read ? p2.found(pairs.filter((d) => d.fit === 'both').length, pairs.length) : p2.working(span)) : w.goodOrFairDays(rankedSingles.length, singles.length)}
        </p>
        <Fold title={n.fileTitle} className="ap-file">
          {two ? (
            <CalendarFileCard shape={shape} setShape={setShape} tickedDays={pairs.filter((d) => ticked.has(d.iso))} ranked={rankedPairs} save={(list) => savePairDays(list, two, names, bothHours, searched)} all={all} lang={lang} />
          ) : (
            <CalendarFileCard shape={shape} setShape={setShape} tickedDays={singles.filter((d) => ticked.has(d.iso))} ranked={rankedSingles} save={(list) => saveDays(list, person, person ? names.a : undefined, searched)} all={all} lang={lang} />
          )}
        </Fold>
        <div className="ap-order">
          <div className="adjust-options" role="group" aria-label={w.sortBy}>
            <Chips
              options={[
                { id: 'score' as const, label: n.order.score },
                { id: 'date' as const, label: n.order.date },
              ]}
              value={sortBy}
              onChange={(x) => setSearch({ sortBy: x })}
            />
          </div>
        </div>
        {all && !two && <p className="small muted gd-legend">{w.marksKey}</p>}
        {two ? (
          <ShortList items={everyPair} first={6} resetKey={`${art}|${purpose.id}|${search.from}|${sortBy}`}>
            {(xs) => (
              <>
                <p className="small muted" role="status">
                  {n.showing(xs.length, everyPair.length)}
                </p>
                <div className="good-list">
                  {xs.map((d) => (
                    <PairDayCard key={`${art}-${d.iso}-${second?.id}`} d={d} names={names} hours={bothHours(d)} waking={daytime} picked={ticked.has(d.iso)} onPick={() => tick(d.iso)} lang={lang} people={askPeople} />
                  ))}
                </div>
              </>
            )}
          </ShortList>
        ) : (
          <ShortList items={everySingle} first={6} resetKey={`${art}|${purpose.id}|${search.from}|${sortBy}`}>
            {(xs) => (
              <>
                <p className="small muted" role="status">
                  {n.showing(xs.length, everySingle.length)}
                </p>
                <div className="good-list">
                  {xs.map((d) => (
                    <DayCard key={`${art}-${d.iso}`} d={d} all={all} waking={daytime} picked={ticked.has(d.iso)} onPick={() => tick(d.iso)} lang={lang} ctx={ctxOf(d)} own={own} people={askPeople} />
                  ))}
                </div>
              </>
            )}
          </ShortList>
        )}
      </Fold>
      <Fold title={n.howTitle}>
        {two && <p className="small muted">{p2.howItWorks}</p>}
        <ArtMethods arts={arts} lang={lang} />
        <PurposeNote purpose={purpose} lang={lang} arts={arts} />
        {art === 'ziwei' && <ZiweiNote purpose={purpose} lang={lang} />}
        <SchoolsNote lang={lang} />
      </Fold>
    </div>
  )
}
