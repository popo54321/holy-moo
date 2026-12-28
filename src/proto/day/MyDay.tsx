// "My day" (prototype): the first tab of the one page for today. The answer in front is short: how the day is,
// money, work and love, the colours to wear, the good hours and the next holy day. The other traditions' answers are
// one row, and everything else today's card told is in one fold under it. Every fact comes from the same
// places as today's card (pages/today/), so nothing here can say something else.
import { useMemo, useState, type ReactNode } from 'react'
import type { ArtId } from '../../arts/ids.ts'
import { noneHas } from '../../arts/registry.ts'
import { moonRhyme } from '../../arts/thaiRules.ts'
import { nearestAgreedDay } from '../../calendar/gooddays/agree.ts'
import { FirmWarnings } from '../../shared/agree/AgreeBlock.tsx'
import { hm, noViewLine } from '../../calendar/gooddays/types.ts'
import { hasPurpose } from '../../core/agree/index.ts'
import { directionWord } from '../../core/almanac/almanac.ts'
import { useWords } from '../../core/text/t.ts'
import { addDays, isoOf, todayAt, type YMD } from '../../core/time/index.ts'
import { longDate, shortDate } from '../../i18n/dates.ts'
import { pick, tr, useLang, type Lang } from '../../i18n/lang.ts'
import { sayOn, type When } from '../../i18n/thatDay.ts'
import { thaiList } from '../../i18n/thai.ts'
import { Swatches } from '../../lucky/Swatches.tsx'
import { LuckList } from '../../lucky/LuckView.tsx'
import { tableCard } from '../../lucky/tableCard.ts'
import { LUCK_VIEW_WORDS } from '../../lucky/viewWords.ts'
import '../../lucky/lucky.css'
import { usePerson } from '../../people/usePerson.ts'
import { memoBy } from '../../shared/agree/memo.ts'
import { AskAi } from '../../shared/askai/AskAi.tsx'
import { cultureName } from '../../shared/lens/lensLabel.ts'
import NoSlot from '../../shared/lens/NoSlot.tsx'
import { useLens } from '../../shared/lens/lens.ts'
import type { ShareCard } from '../../shared/picture/card.ts'
import { cardPerson } from '../../shared/picture/cardPerson.ts'
import { SharePicture } from '../../shared/picture/SharePicture.tsx'
import { useTradition } from '../../shared/tradition.ts'
import { useInSteps } from '../../shared/useInSteps.ts'
import { groupOfArt } from '../../systems/groups.ts'
import { thaiIndianSplit } from '../../calendar/gooddays/thaiIndian.ts'
import { answerOfOne, dayAnswer, dayAnswerWork, placeOfSaved, type DayAsk } from '../../pages/today/dayAnswer.ts'
import { artShown, dayActs, dayHours, dayLucky, goodStretches, gradeText, luckOrder, slotsOf, type Act } from '../../pages/today/dayCard.ts'
import { artName, load } from '../../pages/today/dayParts.ts'
import { dailyOf, lineAt } from '../../pages/today/daily.ts'
import { DAILY_WORDS } from '../../pages/today/dailyWords.ts'
import DayOwn from '../../pages/today/DayOwn.tsx'
import DayTabs, { type DayView } from '../../pages/today/DayTabs.tsx'
import HoursGraph from '../../pages/today/HoursGraph.tsx'
import MoonRhyme from '../../pages/today/MoonRhyme.tsx'
import NextGoodDay from '../../pages/today/NextGoodDay.tsx'
import NextHours from '../../pages/today/NextHours.tsx'
import { SetOutLine } from '../../pages/today/SetOut.tsx'
import { SET_OUT_WORDS } from '../../pages/today/setOutWords.ts'
import { artDayLine, splitBest } from '../../pages/today/plainToday.ts'
import WeekView from '../../pages/today/WeekView.tsx'
import { HolyToday, Row } from '../../pages/today/YourDayRows.tsx'
import { useClock } from '../../pages/today/useClock.ts'
import { TODAY_PAGE_WORDS } from '../../pages/today/words.ts'
import { YOUR_DAY_WORDS } from '../../pages/today/yourDayWords.ts'
import '../../pages/today/yourday.css'
import { askFestival } from '../../pages/festivals/handoff.ts'
import { Mark } from '../Mark.tsx'
import { Others } from '../Others.tsx'
import { useMain } from '../main.ts'
import { colourName, dayColours, keepRows, type DayColours } from './colours.ts'
import { hoursToCome } from './goodHours.ts'
import { nextHoly } from './holy.ts'
import { saysOf } from './says.ts'
import { DAY_WORDS } from './words.ts'
import './day.css'

const TONE = { Excellent: 'good', Good: 'good', Fair: 'mixed', Avoid: 'hard' } as const
const until = (m: number) => (m >= 1440 ? '' : hm(m))
const EVENING = 18

export default function MyDay({ onView, go }: { onView?: (view: DayView) => void; go: (tab: string) => void }) {
  const [view, setDay] = useState<DayView>('today')
  const setView = (v: DayView) => {
    setDay(v)
    onView?.(v)
  }
  const who = usePerson()
  const [lang] = useLang()
  const lens = useLens()
  const main = useMain()
  const [own] = useTradition()
  const clock = useClock()
  const [saved] = useState(load)
  // Another tradition looked at for a moment. The main one is back at the next visit.
  const [looking, setLooking] = useState<ArtId | null>(null)
  const now = todayAt(placeOfSaved(saved, who).timeZone, clock)
  if (noneHas(lens.arts, 'goodDays')) return <NoSlot arts={lens.arts} slot="goodDays" lang={lang} />
  const mainArt = (names: readonly ArtId[]): ArtId => main.artOf(names) ?? artShown(names, lens.arts, lang, null)
  const artOf = (names: readonly ArtId[]): ArtId => (looking && names.includes(looking) ? looking : mainArt(names))
  const ask = { saved, who, lens, own, lang }
  const tomorrow = view === 'tomorrow'
  return (
    <>
      <DayTabs view={view} setView={setView} />
      {view === 'week' ? (
        <WeekView from={now.iso} ask={{ ...ask, art: artOf }} />
      ) : (
        <DayCard
          key={view}
          ask={{ ...ask, iso: tomorrow ? isoOf(addDays(now.date, 1)) : now.iso }}
          when={view}
          minute={tomorrow ? -1 : (now.minute ?? -1)}
          clock={clock}
          artOf={artOf}
          mainArt={mainArt}
          look={setLooking}
          go={go}
          seeTomorrow={!tomorrow && clock.getHours() >= EVENING ? () => setView('tomorrow') : undefined}
        />
      )}
    </>
  )
}

interface CardProps {
  ask: DayAsk
  when: When
  minute: number
  clock: Date
  artOf: (names: readonly ArtId[]) => ArtId
  mainArt: (names: readonly ArtId[]) => ArtId
  look: (a: ArtId | null) => void
  go: (tab: string) => void
  seeTomorrow?: () => void
}

function DayCard({ ask, when, minute, clock, artOf, mainArt, look, go, seeTomorrow }: CardProps) {
  const { iso, who, lens, own, lang } = ask
  const w = useWords(YOUR_DAY_WORDS)
  const d = useWords(DAILY_WORDS)
  const n = useWords(DAY_WORDS)
  const page = pick(TODAY_PAGE_WORDS, lang)
  const ready = useInSteps(dayAnswerWork(ask))
  const on = <T,>(s: T): T => sayOn(when, s)
  if (!ready) return <p className="moo-luck yd-working">{on(w.working)}</p>
  const whole = dayAnswer(ask)
  if (!whole.arts.length)
    return (
      <p className="your-day moo-luck">
        {whole.allArts.length ? page.noArtIsChosen : who ? w.needsTime : w.needsBirth}{' '}
        {!whole.allArts.length && who && <a className="yd-link" href="#people">{page.addBirthDetails}</a>}
      </p>
    )
  const names = whole.arts.map((a) => a.art)
  const each = !whole.oneAnswer
  const art = artOf(names)
  const lead = mainArt(names)
  const answer = each ? answerOfOne(whole, art, own) : whole
  const { ag, grade, ctx } = answer
  if (!ag || !grade) return null

  const luckArts = each ? [art] : [lead, ...luckOrder(lens.arts, own).filter((a) => a !== lead)]
  const colours = dayColours(answer, luckArts)
  const lucky = dayLucky(answer, each ? [art] : luckOrder(lens.arts, own))
  const acts = dayActs(answer, answer.arts.length === 1 ? lucky.suits : undefined)!
  const hours = dayHours(answer, own, minute)
  const good = hoursToCome(goodStretches(answer, own), minute)
  const aim = { en: ctx.purpose.en, th: ctx.purpose.th }
  const careful = grade === 'Avoid'
  const daily = dailyOf(answer)
  const solo = answer.arts.length === 1
  const ownBest = solo && !!daily?.own?.best && !hasPurpose(ctx.purpose)
  const variant = ctx.date.day % 2
  const say = (a: Act, wait = false): string => {
    switch (a.kind) {
      case 'topic':
        return wait ? w.wait[a.topic] : w.act[a.topic][variant]
      case 'purpose':
        return wait ? tr(aim, lang) : w.actPurpose(tr(aim, lang))
      case 'suits':
        return wait ? w.notFor(tr(a.what, lang)) : w.suits(tr(a.what, lang))
      case 'any':
        return wait ? w.waitAny : w.actAny
      case 'everyday':
        return w.actEveryday
    }
  }
  const from = (a: ArtId | null) => (a && answer.arts.length > 1 ? <span className="yd-from"> ({artName(a)})</span> : null)
  const verdict = on(noViewLine(answer.arts) ?? (ag.purpose ? tr(artDayLine(grade, aim), lang) : w.mood[acts.mood]))
  const thai = whole.arts.find((a) => a.art === 'thai')
  const later = seeTomorrow ? dayColours({ ctx: { ...ctx, date: addDays(ctx.date, 1), weekday: (ctx.weekday + 1) % 7 } }, luckArts) : null
  // What is for life by the art shown: its number rows stand with them, unless its numbers are the day's.
  const keep = colours?.daily ? keepRows(answer, colours.art) : []
  const dayNumbers = colours?.all.table || !colours?.daily ? [] : lucky.numbers
  const agreeDay = () => memoBy(whole.arts, `agreeDay|${own}`, () => nearestAgreedDay('purpose', ctx, names, { own }))
  const split = thaiIndianSplit(whole.arts, lang)
  const best = daily?.rows.find((r) => r.level === 'good') ?? daily?.rows.find((r) => r.level === 'small')

  const picture = (): ShareCard => ({
    over: longDate(iso, lang),
    title: when === 'tomorrow' ? n.shareTitleTomorrow : n.shareTitle,
    badge: { text: gradeText(answer, lang), tone: TONE[grade] },
    lines: [verdict, ...(best ? [`${d.area[best.area]}: ${lineAt(iso, best.area, d.line[best.area][best.level])}`] : [])],
    rows: colours ? [
      ...colours.wear.map((c) => ({ text: c.use ? tr(c.use, lang) : when === 'tomorrow' ? n.wearTomorrow : n.wear, value: colourName(c.colour, lang, colours.avoid), dot: c.colour.hex })),
      ...colours.avoid.map((c) => ({ text: n.avoid, value: colourName(c, lang), dot: c.hex, tone: 'hard' as const })),
    ] : undefined,
  })

  const share = <SharePicture name={`holy-moo-${iso}`} label={n.share} card={picture} people={who ? [cardPerson(who.person, who.index, lang)] : []} />

  return (
    <div className={`your-day day-mine grade-${grade.toLowerCase()}`} data-ask data-ask-in={[longDate(iso, lang), each && artName(art)].filter(Boolean).join(' · ')}>
      {when === 'tomorrow' && <p className="yd-date">{longDate(iso, lang)}</p>}
      {each && art !== lead && (
        <p className="small day-looking" data-no-ask>
          {n.readingBy(artName(art))}{' '}
          <button type="button" className="link" onClick={() => look(null)}>
            {n.backToMain(cultureName(groupOfArt(lead), lang))}
          </button>
        </p>
      )}
      <div className="moo-luck yd-head">
        <span className={`moo-grade ${grade.toLowerCase()}`}>{gradeText(answer, lang)}</span> <span>{verdict}</span>
      </div>
      {ag.head.firm.length > 0 && (
        <details className="day-ban">
          <summary>⚠ {n.ban}</summary>
          <FirmWarnings r={on(ag.head)} lang={lang} />
        </details>
      )}
      {daily && <DayOwn daily={daily} iso={iso} when={when} lang={lang} named={!solo} part="front" />}

      {colours ? <Wear colours={colours} when={when} from={from(colours.art)} lang={lang} share={share} /> : share}

      <dl className="yd-rows day-rows">
        <Row icon="⏰" label={careful ? w.saferHours : n.goodHours}>
          {!hours.read ? (
            w.noHours
          ) : good.length ? (
            good.map(({ slot, now: live }) => (live ? w.nowUntil(until(slot.to)) : w.stretch(hm(slot.from), until(slot.to)))).join(w.thenJoin)
          ) : when === 'tomorrow' ? (
            on(w.hoursNone)
          ) : (
            <NextHours had={hours.had} ctx={ctx} arts={answer.arts.map((a) => a.art)} own={own} lang={lang} />
          )}
        </Row>
        <HolyToday iso={iso} when={when} lens={lens.lens} festivalsOnly />
        {lens.has('thai') && <Merit date={ctx.date} when={when} go={go} />}
      </dl>

      {!lens.combined && (
        <Others about={when === 'today' ? 'today' : 'day'} says={saysOf(whole.arts, (a) => [!a.noView && on(tr(artDayLine(a.grade, aim), lang)), a.best && `${page.bestTime} ${splitBest(a.best).times}`].filter(Boolean).join(' '))} agreeDay={each ? agreeDay : undefined} />
      )}

      <details className="day-more">
        <summary>
          <b>{when === 'tomorrow' ? n.moreTomorrow : n.more}</b> <span className="small muted">{n.morePeek}</span>
        </summary>
        {each && (
          <label className="yd-by" data-no-ask>
            <span>{on(w.readBy)}</span>{' '}
            <select value={art} onChange={(e) => look(e.target.value === lead ? null : (e.target.value as ArtId))}>
              {names.map((a) => (
                <option key={a} value={a}>
                  {artName(a)}
                </option>
              ))}
            </select>
          </label>
        )}
        {split && <p className="small muted">{on(split)}</p>}
        {hours.read && <HoursGraph slots={slotsOf(answer, own)} waking={ask.saved.waking} now={minute} />}
        <dl className="yd-rows">
          {when === 'today' && thai && (
            <Row icon="🚪" label={pick(SET_OUT_WORDS, lang).row}>
              <SetOutLine clock={clock} art={answer.arts.length > 1 ? artName('thai') : undefined} />
            </Row>
          )}
          {!ownBest && (
            <Row icon="👍" label={on(careful ? w.stillFine : w.doIt)}>
              {on(say(acts.doIt))}
            </Row>
          )}
          {(acts.leave || !ownBest) && (
            <Row icon="✋" label={w.leave} cls="yd-wide">
              <span className="yd-line">{on(acts.leave ? say(acts.leave, true) : w.waitNothing)}</span>
              {acts.waitFor && <NextGoodDay ctx={ctx} purpose={acts.waitFor} arts={answer.arts.map((a) => a.art)} own={own} lang={lang} />}
            </Row>
          )}
          {lucky.dir && (
            <Row icon="🧭" label={w.direction}>
              {lang === 'th' ? thaiList(lucky.dir.dir.to.map((x) => directionWord(x, 'th'))) : lucky.dir.dir.to.map((x) => directionWord(x).toLowerCase()).join(', ')} <span className="yd-from">{tr(lucky.dir.dir.use, lang)}</span>
              {from(lucky.dir.art)}
            </Row>
          )}
          {dayNumbers.length > 0 && (
            <Row icon="🔢" label={dayNumbers.length > 1 ? w.numbers : w.number}>
              {dayNumbers.join(lang === 'th' ? ' ' : ', ')}
              {from(lucky.art)}
            </Row>
          )}
          {(keep.length > 0 || (colours && !colours.daily && lucky.numbers.length > 0)) && (
            <Row icon="👛" label={n.keep} cls="yd-wide">
              {keep.map((r) => (
                <Swatches key={r.occasion.en} colours={r.colours} className="yd-line luck-swatches yd-colour">
                  {r.numbers?.length ? <b>{`${n.number} ${r.numbers.join(' ')}`}</b> : null}
                  <span className="yd-from">{tr(r.occasion, lang)}</span>
                </Swatches>
              ))}
              {!keep.length && `${n.number} ${lucky.numbers.join(' ')}`}
            </Row>
          )}
        </dl>
        {daily && <DayOwn daily={daily} iso={iso} when={when} lang={lang} named={!solo} best={ownBest} part="rest" />}
        {colours && (
          <details className="day-sub">
            <summary>{w.allColours}</summary>
            <div className="yd-colours-all">
              <LuckList list={[on(colours.all)]} />
              {colours.all.table && <SharePicture name="holy-moo-colours" label={pick(LUCK_VIEW_WORDS, lang).share} card={() => tableCard(colours.all.table!.rows, ctx.date, lang)} />}
            </div>
          </details>
        )}
        {thai && when !== 'other' && <MoonRhyme date={ctx.date} thai={thai} today={when === 'today'} />}
        <AskAi title={`${on(page.today)}: ${longDate(iso, lang)}`} />
      </details>

      {seeTomorrow && (
        <div className="day-evening" data-no-ask>
          {later && later.wear.length > 0 && (
            <span>
              🎨 {d.eveningWear}: {colourName(later.wear[0].colour, lang, later.avoid)}
              {later.wear[0].use && ` (${tr(later.wear[0].use, lang)})`}
            </span>
          )}
          <button type="button" className="btn secondary" onClick={seeTomorrow}>
            {d.eveningSee}
          </button>
        </div>
      )}
      {careful && (
        <p className="small yd-ease" data-no-ask>
          {w.ease}{' '}
          <a className="yd-link" href="#pray">
            {w.pray}
          </a>{' '}
          <a className="yd-link" href="#signs">
            {w.undo}
          </a>
        </p>
      )}
    </div>
  )
}

/** What to put on, each colour with what it is for, and every colour to leave in the wardrobe. */
function Wear({ colours: { art, daily, wear, avoid }, when, from, lang, share }: { colours: DayColours; when: When; from: ReactNode; lang: Lang; /** The button for a picture of the day. */ share: ReactNode }) {
  const n = useWords(DAY_WORDS)
  return (
    <div className="day-wear">
      <div className="day-wear-head">
        <h3>
          {when === 'tomorrow' ? n.wearTomorrow : n.wear} {from} <Mark kind="new" />
        </h3>
        {share}
      </div>
      <ul>
        {wear.map(({ colour, use }) => (
          <li key={colour.hex + (use?.en ?? '')}>
            <span className="day-spot" style={{ background: colour.hex }} aria-hidden="true" />
            <span>
              <b>{colourName(colour, lang, avoid)}</b>
              {use && <span className="small">{tr(use, lang)}</span>}
            </span>
          </li>
        ))}
      </ul>
      {!daily && <p className="small">{n.lifelong(cultureName(groupOfArt(art), lang))}</p>}
      {avoid.length > 0 && (
        <p className="day-avoid">
          <span aria-hidden="true">🚫</span> {n.avoid}{' '}
          {avoid.map((c) => (
            <span key={c.hex} className="luck-swatch">
              <span className="luck-dot" style={{ background: c.hex }} aria-hidden="true" /> {colourName(c, lang)}
            </span>
          ))}
        </p>
      )}
    </div>
  )
}

/** The day of the Thai moon, today's or the next holy day, and the two things people do for it. */
function Merit({ date, when, go }: { date: YMD; when: When; go: (tab: string) => void }) {
  const [lang] = useLang()
  const n = useWords(DAY_WORDS)
  const { next, holy, label } = useMemo(() => ({ ...nextHoly(date), label: moonRhyme(date).date }), [date])
  return (
    <Row icon="🪷" label={n.merit} cls="day-merit">
      {tr(label, lang)} {holy && <b>{sayOn(when, n.isHoly)}</b>}
      {!holy && next && <span className="yd-line">{n.nextHoly(shortDate(next.date, lang), next.days)}</span>}
      <span className="day-links" data-no-ask>
        <button type="button" className="link" onClick={() => (askFestival({ id: 'wan-phra', year: (holy ? date : (next?.date ?? date)).year }), go('festivals'))}>
          {n.whatToBring}
        </button>
        <button type="button" className="link" onClick={() => go('chants')}>
          {when === 'today' ? n.tonightsChant : n.chants}
        </button>
      </span>
    </Row>
  )
}
