// The answer to one question, part by part. Each part is a few lines and a link to its own page.
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNameEntry } from '../../arts/personData.ts'
import type { ArtId } from '../../arts/ids.ts'
import { artInGroup } from '../../calendar/gooddays/choices.ts'
import { ART_ORDER, noViewLine } from '../../calendar/gooddays/types.ts'
import type { DayResult } from '../../calendar/gooddays/finder.ts'
import { purposeById } from '../../calendar/purposes.ts'
import { BANGKOK, isoOf, todayIso, todayYmd, ymdOf } from '../../core/time/index.ts'
import { KEYS, readJson, writeJson } from '../../core/store/index.ts'
import { MATCH_TONE_WORD } from '../../core/tone/index.ts'
import { monthYear, shortDate } from '../../i18n/dates.ts'
import { pick, tr, useLang } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'
import { LP_WORDS } from '../../lifeperiods/words.ts'
import { ADVICE_WORDS } from '../../match/advice.words.ts'
import { artCard } from '../../match/card.ts'
import { matchAdvice, type Advice } from '../../match/advice.ts'
import { compare, joinArts, type Match } from '../../match/match.ts'
import { bondOf, type ArtMatch, type MatchPerson, type Purpose as Bond } from '../../match/types.ts'
import { openChant } from '../chants/handoff.ts'
import { askGoodDays } from '../gooddays/handoff.ts'
import { PAIR_WORDS } from '../gooddays/pairWords.ts'
import { summaryOf } from '../match/summary.ts'
import { MATCH_PAGE_WORDS } from '../match/words.ts'
import { filterPlaces } from '../pray/filters.ts'
import { openPlace } from '../pray/handoff.ts'
import { isUnfilled, personLabel, usePeople } from '../../people/people.ts'
import { personFor, type PersonView } from '../../people/usePerson.ts'
import { chantById } from '../../sections/chants/data.ts'
import { PLACES } from '../../sections/pray/data.ts'
import type { PrayWish } from '../../sections/pray/types.ts'
import { AskAi } from '../../shared/askai/AskAi.tsx'
import { homePlace } from '../../shared/homeTown/homeTown.ts'
import { lensCultures, useLens } from '../../shared/lens/lens.ts'
import { cultureName } from '../../shared/lens/lensLabel.ts'
import { useInSteps } from '../../shared/useInSteps.ts'
import { useTradition } from '../../shared/tradition.ts'
import { GROUPS, groupOfArt } from '../../systems/groups.ts'
import { SUBJECT_WORDS } from '../../systems/subjectWords.ts'
import type { ArtSaid, Ease, SubjectId } from '../../systems/subjects.ts'
import { systemText } from '../../systems/systems.ts'
import { askLifePeriods, askSubject } from '../../shared/read/readMemory.ts'
import { addSecond, clearAdded, peekAdded } from '../../shared/day/adding.ts'
import { mainArtOf, useMain } from '../../shared/main/main.ts'
import { AddTradition, Others, type Say, type Stand } from '../../shared/main/Others.tsx'
import { DayPicks } from './DayPicks.tsx'
import type { Reading } from './dayFacts.ts'
import { movesFor } from './movesFor.ts'
import { gather } from './questionWork.ts'
import { bondOfSub, PURPOSE, subjectOf, type Question } from './questions.ts'
import { clashOn, clashSoon } from './reminders.ts'
import { useAgreed, useDaysRead, useOtherReader, useOthersOf } from './useDays.ts'
import { useSlow } from './useSlow.ts'
import { ASK, type SubId } from './words.ts'
import { THAI_CLASH } from '../../sections/birth/chongText.ts'

const WISH: Record<SubjectId, PrayWish> = { work: 'work', money: 'money', family: 'house', love: 'love', health: 'health' }
/** A chant whose own line says it is for this (sections/chants). */
const CHANT: Record<SubjectId, string> = { work: 'ganesha', money: 'lakshmi', family: 'uma', love: 'lakshmi', health: 'guanyin' }
const DAYS = 60
const STAND: Record<Ease, Stand> = { easy: 'good', mixed: 'mid', care: 'avoid' }

const loadOther = (): string => {
  const b = readJson<{ b?: unknown } | null>(KEYS.match, null)?.b
  return typeof b === 'string' ? b : ''
}
let lastOther: string | null = null

function Part({ title, link, children, className }: { title: ReactNode; link?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ap-part${className ? ` ${className}` : ''}`} data-ask>
      <h3>{title}</h3>
      {children}
      {link && (
        <p className="ap-links" data-no-ask>
          {link}
        </p>
      )}
    </section>
  )
}

export default function Answer({ view, question, sub, go }: { view: PersonView; question: Question; sub: SubId; go: (tab: string) => void }) {
  const [lang] = useLang()
  const all = pick(ASK, lang)
  const w = all.ask
  const sw = pick(SUBJECT_WORDS, lang)
  const lens = useLens()
  const main = useMain()
  const [own] = useTradition()
  const subject = subjectOf(question, sub)
  const person = view.views
  const combined = lens.combined

  // ---------- a, b: how it stands, what helps, what to watch ----------
  const mine = useMemo(() => {
    const order = GROUPS.find((g) => g.id === main.culture)!.arts
    return combined ? lens.arts : order.filter((a) => lens.arts.includes(a))
  }, [combined, lens.arts, main.culture])
  const { birth = view.name, current, thai, y } = useNameEntry(view.person.id)
  const [today] = useState(() => new Date())
  const work = useMemo(
    () => () => gather({ chart: view.chart, person, subject, arts: lens.arts, mine, combined, opts: { today, personId: view.person.id, names: { birth, current, thai, y } }, own, lang }),
    [view, person, subject, lens.arts, mine, combined, today, birth, current, thai, y, own, lang],
  )
  const got = useInSteps(work)
  const [first] = got?.first ?? []
  const siblings = got && !combined ? got.said.filter((x) => mine.includes(x.art) && x.art !== first?.art) : []

  // ---------- c: the other person ----------
  const bond: Bond | null = bondOfSub(sub)
  const state = usePeople()
  const people = { state, list: state.people }
  const [otherId, setOther] = useState(() => peekAdded() ?? lastOther ?? loadOther())
  useEffect(clearAdded, [])
  const second = bond ? people.list.find((p) => p.id === otherId && p.id !== view.person.id) : undefined
  const other = useMemo(() => (second ? personFor(people.state, second, lang).view : null), [second, people.state, lang])
  const namesB = useNameEntry(second?.id)
  const nB = JSON.stringify(namesB)
  const matchWork = useMemo(
    () =>
      bond && other
        ? function* (): Generator<void, Matched> {
            const a: MatchPerson = { ...person, names: { birth, current, thai, y } }
            const b: MatchPerson = { ...other.views, names: JSON.parse(nB) as MatchPerson['names'] }
            const out: ArtMatch[] = []
            for (const id of lens.arts) {
              out.push(...compare(a, b, bond, today, lang, own, [id]).arts)
              yield
            }
            if (!combined) return { arts: out }
            const m = joinArts(out, bond, a.timeKnown && b.timeKnown, own)
            return { arts: out, all: { m, v: matchAdvice(m, a, b, lang) } }
          }
        : null,
    [bond, other, person, birth, current, thai, y, nB, lens.arts, combined, today, lang, own],
  )
  const matches = useInSteps(matchWork)

  // ---------- d: when ----------
  const purpose = purposeById(PURPOSE[sub])!
  const inLens = useMemo(() => ART_ORDER.filter((a) => lens.arts.includes(a)), [lens.arts])
  const dayArts = useMemo((): ArtId[] => (combined ? inLens : [mainArtOf(inLens, main.culture) ?? inLens[0]].filter(Boolean)), [combined, inLens, main.culture])
  const from = todayIso()
  const opts = useMemo(() => ({ purpose, from: ymdOf(from), place: homePlace() ?? BANGKOK, daytimeOnly: false, lang, plain: true, own }), [purpose, from, lang, own])
  const reading = useMemo((): Reading => ({ purpose, own, hours: null, a: person, b: other?.views ?? null, names: { a: view.name, b: other?.name ?? '' }, lang }), [purpose, own, person, other, view.name, lang])
  const { read } = useDaysRead(dayArts, opts, dayArts.length ? DAYS : 0, reading)
  const cultures = useMemo(() => (combined ? [] : [...new Set(inLens.map(groupOfArt))].filter((c) => dayArts[0] && c !== groupOfArt(dayArts[0]))), [combined, inLens, dayArts])
  const otherArts = useMemo(() => (combined ? [] : inLens.filter((a) => !dayArts.includes(a))), [combined, inLens, dayArts])
  const reader = useOtherReader(otherArts, opts, reading)
  const agreed = useAgreed(read?.ranked, cultures, reader)
  const [onlyAgreed, setOnlyAgreed] = useState(false)
  const strong = (read?.ranked ?? []).filter((d) => d.grade === 'Excellent' || d.grade === 'Good')
  const others = useOthersOf((onlyAgreed && agreed ? agreed : strong.length ? strong : (read?.ranked ?? [])).slice(0, 3).map((d) => d.iso), reader, otherArts.length > 0)
  const slow = useSlow(person, dayArts.length === 1 ? dayArts[0] : null, purpose, from, DAYS, lang)

  // ---------- e: what else moves ----------
  const thaiToo = lens.has('thai')
  const moves = useMemo(() => (thaiToo ? movesFor(view.chart, subject, today, lang) : []), [thaiToo, view.chart, subject, today, lang])
  const birthday = ymdOf(view.person.form.date)
  const keepsClash = lensCultures(lens.lens).some((c) => c === 'thai' || c === 'chinese')
  const now = keepsClash ? clashOn(birthday, todayYmd()) : null
  const soon = keepsClash && !now ? clashSoon(birthday, todayYmd(), 180) : null
  const lp = pick(LP_WORDS, lang)

  const months = (ms: { year: number; month: number }[]) => ms.map((m) => monthYear(m.year, m.month, lang)).join(lang === 'th' ? ' · ' : ', ')
  const names = (ids: readonly ArtId[]) => (lang === 'th' ? thaiList(ids.map((a) => systemText(a, lang).name)) : ids.map((a) => systemText(a, lang).name).join(', '))

  // ---------- f: the others ----------
  const outside = got && !combined ? got.said.filter((x) => !mine.includes(x.art)) : []
  const says: Say[] = outside.map((x) => ({ art: x.art, name: x.name, stand: x.ease && STAND[x.ease], word: x.ease ? sw.ease[x.ease] : undefined, line: x.say.slice(0, 2).join(' ') }))
  const differ = first?.ease && first.ease !== 'mixed' ? [...new Set(outside.map((x) => groupOfArt(x.art)))].filter((c) => {
    const speaks = outside.find((x) => x.art === mainArtOf(outside.map((o) => o.art), c))
    return speaks?.ease && speaks.ease !== 'mixed' && speaks.ease !== first.ease
  }) : []

  const place = filterPlaces(PLACES, 'thailand', WISH[subject])[0]
  const chant = chantById(CHANT[subject])

  return (
    <div className="ap-answer">
      {/* a. The answer in a few lines */}
      <Part
        className="ap-lead"
        title={w.about[subject]}
        link={
          <>
            <button
              type="button"
              className="link"
              onClick={() => {
                askSubject(subject)
                go('read')
              }}
            >
              {w.fullSubject}
            </button>
            <button type="button" className="link" onClick={() => go('year')}>
              {w.year}
            </button>
          </>
        }
      >
        {!got ? (
          <p role="status">{w.working}</p>
        ) : !got.first.length ? (
          <p>
            {w.nothing(main.name)} {got.needsTime && w.needsTime}
          </p>
        ) : (
          <>
            {got.head && <p className="subject-head">{sw.head[subject][got.head]}</p>}
            {combined && got.first.length > 1 ? (
              got.head && (
                <p>
                  <b>{sw.page.toDo}:</b> {sw.todo[subject][got.head === 'split' ? 'mixed' : got.head]}
                </p>
              )
            ) : (
              <SaidLines said={first} skipFirst={!!got.head} brief />
            )}
            <p className="small muted">{first && first.art !== mine[0] && !combined ? w.source(names([first.art]), true) : w.source(combined ? names(got.first.map((x) => x.art)) : main.name, combined)}</p>
            {got.months && (
              <ul className="subject-months ap-months">
                {got.months.better.length > 0 && (
                  <li>
                    <b>{w.goodMonths}:</b> {months(got.months.better)}
                  </li>
                )}
                {got.months.careful.length > 0 && (
                  <li>
                    <b>{w.slowMonths}:</b> {months(got.months.careful)}
                  </li>
                )}
                {!got.months.better.length && !got.months.careful.length && <li>{got.months.rated ? w.noMonths : w.notRated}</li>}
              </ul>
            )}
            {/* b. For and against */}
            {(got.good.length > 0 || got.care.length > 0) && (
              <div className="ap-sides">
                {(['good', 'care'] as const).map(
                  (k) =>
                    got[k].length > 0 && (
                      <div key={k} className={k}>
                        <h4>{w[k]}</h4>
                        <ul className="small">
                          {got[k].map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </div>
                    ),
                )}
              </div>
            )}
            {siblings.map((x) => (
              <details key={x.art} className="ap-rule">
                <summary>
                  {x.name} {x.ease && <span className="small muted">{sw.ease[x.ease]}</span>}
                </summary>
                <SaidLines said={x} />
              </details>
            ))}
          </>
        )}
        {subject === 'health' && <p className="small">{sw.page.doctor}</p>}
        {/* f. What the others say: under the answer, as on every page */}
        {got && !combined && (
          <>
            {differ.length > 0 && <p className="mp-differ">{w.othersDiffer(differ.map((c) => cultureName(c, lang)), main.name)}</p>}
            {says.length ? <Others says={says} about="match" /> : <AddTradition lang={lang} />}
          </>
        )}
      </Part>

      {/* c. The other person */}
      {bond && (
        <Part
          title={second ? all.who.two(view.name, other?.name ?? personLabel(second, people.list.indexOf(second), lang)) : w.person(bond as 'love' | 'business')}
          link={
            other && (
              <button
                type="button"
                className="link"
                onClick={() => {
                  // The page keeps its pair and bond under this key; the link opens it on these two.
                  writeJson(KEYS.match, { ...readJson<object | null>(KEYS.match, null), b: other.person.id, purpose: bond })
                  go('match')
                }}
              >
                {w.fullMatch}
              </button>
            )
          }
        >
          <div className="adjust-options" role="group" aria-label={w.pickPerson} data-no-ask>
            <span className="small ap-with">{w.pickPerson}</span>
            {people.list
              .filter((p) => p.id !== view.person.id && !isUnfilled(p))
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`person-chip${p.id === second?.id ? ' active' : ''}`}
                  aria-pressed={p.id === second?.id}
                  onClick={() => {
                    lastOther = p.id
                    setOther(p.id)
                  }}
                >
                  {personLabel(p, people.list.indexOf(p), lang)}
                </button>
              ))}
            <button type="button" className="person-chip" onClick={() => addSecond('ask')}>
              + {w.addPerson}
            </button>
          </div>
          {second && !other && <p className="small">{pick(PAIR_WORDS, lang).missing(personLabel(second, people.list.indexOf(second), lang))}</p>}
          {other && !matches && <p role="status">{w.working}</p>}
          {other && matches && <Pair matches={matches} bond={bond} mainArt={mainArtOf(matches.arts.map((m) => m.art), main.culture)} />}
        </Part>
      )}

      {/* d. When */}
      {dayArts.length > 0 && (
        <div className="ap-when">
          <h3 className="ap-when-head">{w.when(tr(purpose, lang))}</h3>
          {read ? (
            <DayPicks
              days={read.days}
              ranked={read.ranked}
              agreed={agreed}
              reading={reading}
              by={combined ? null : all.by.main(cultureName(groupOfArt(dayArts[0]), lang))}
              cultures={cultures}
              others={others}
              span={DAYS}
              lens={lens.lens}
              people={[{ birth: view.person.form.date, name: other ? view.name : undefined }, ...(other ? [{ birth: other.person.form.date, name: other.name }] : [])]}
              slow={slow}
              silent={read.pairs ? null : read.days[0] && noViewLine((read.days[0] as DayResult).arts, false)}
              short
              onlyAgreed={onlyAgreed}
              setOnlyAgreed={setOnlyAgreed}
              foot={
                <button
                  type="button"
                  className="btn secondary ap-more-days"
                  onClick={() => {
                    askGoodDays({ purpose: purpose.id, from, days: DAYS, ...(other ? { with: other.person.id } : {}) })
                    go('gooddays')
                  }}
                >
                  {w.fullDays}
                </button>
              }
              lang={lang}
            />
          ) : (
            <section className="card">
              <p role="status">{all.working(DAYS)}</p>
            </section>
          )}
        </div>
      )}

      {/* e. What else moves */}
      {(moves.length > 0 || got?.life || now || soon) && (
        <Part title={w.moves}>
          <ul className="ap-moves small">
            {moves.map((m) => (
              <Row key={m} icon="🪐" onOpen={() => go('moves')}>
                {m}
              </Row>
            ))}
            {got?.life && (
              <Row
                icon="🌱"
                onOpen={() => {
                  askLifePeriods()
                  go('read')
                }}
              >
                {w.lifeNow(got.life.plain, lp.years(Math.floor(got.life.from), Math.floor(got.life.to)))}
              </Row>
            )}
            {(now ?? soon) && (
              <Row icon="🐎" onOpen={() => go('chong')}>
                {now ? all.remind.clashNow(tr(THAI_CLASH[now.kind].name, lang), shortDate(isoOf(now.from), lang), shortDate(isoOf(now.to), lang)) : all.remind.clashSoon(tr(THAI_CLASH[soon!.kind].name, lang), shortDate(isoOf(soon!.from), lang))}
              </Row>
            )}
          </ul>
        </Part>
      )}

      {/* g. Something to do */}
      <Part
        title={w.do}
        link={
          <>
            {place && (
              <button type="button" className="btn secondary" onClick={() => openPlace(go, place.id)}>
                🙏 {w.place(tr(place.names, lang))}
              </button>
            )}
            {chant && (
              <button type="button" className="btn secondary" onClick={() => openChant(go, chant.id)}>
                📿 {w.chant(tr(chant.names, lang))}
              </button>
            )}
            <button type="button" className="link" onClick={() => go('pray')}>
              {w.places}
            </button>
          </>
        }
      >
        {null}
      </Part>
      <AskAi whole="page" title={w.q[question.id]} people={other ? [view.person, other.person] : [view.person]} />
    </div>
  )
}

/** One line that opens its page. */
function Row({ icon, onOpen, children }: { icon: string; onOpen: () => void; children: ReactNode }) {
  return (
    <li>
      <button type="button" className="ap-row" onClick={onOpen}>
        <span aria-hidden="true">{icon}</span>
        <span>{children}</span>
        <span aria-hidden="true">›</span>
      </button>
    </li>
  )
}

function SaidLines({ said, skipFirst, brief }: { said: ArtSaid; /** The heading has said the first line already. */ skipFirst?: boolean; /** What to do stands among the points for and against. */ brief?: boolean }) {
  const [lang] = useLang()
  const w = pick(SUBJECT_WORDS, lang)
  const lines = skipFirst && said.say.length > 1 ? said.say.slice(1) : said.say
  return (
    <>
      <p>{lines.join(' ')}</p>
      {said.todo && !brief && (
        <p className="small">
          <b>{w.page.toDo}:</b> {said.todo}
        </p>
      )}
    </>
  )
}

/** The match in one line, what goes well, where the two rub and what to do about it. */
/** Each art's own answer about two people, and with the arts combined, the one answer of all of them, as on Compatibility. */
interface Matched {
  arts: ArtMatch[]
  all?: { m: Match; v: Advice }
}

function Pair({ matches: { arts: matches, all }, bond, mainArt }: { matches: Matched; bond: Bond; mainArt: ArtId | null }) {
  const [lang] = useLang()
  const w = pick(ASK, lang).ask
  const m = matches.find((x) => x.art === mainArt) ?? matches[0]
  if (!m) return null
  const { goes, rubs } = artCard(m)
  const tips = ADVICE_WORDS[lang]
  const word = (x: ArtMatch) => (x.tie ?? tr(MATCH_TONE_WORD[x.tone], lang))
  const others = <Others says={matches.map((x) => ({ art: x.art, name: artInGroup(x.art, lang), stand: x.tie || x.noMark ? null : x.tone === 'good' ? 'good' : x.tone === 'hard' ? 'avoid' : 'mid', word: word(x), line: x.headline }))} about="match" />
  if (all)
    return (
      <>
        <p>{summaryOf(all.m, lang)}</p>
        {all.v.works.length > 0 && (
          <p className="small">
            <b>{w.goes}:</b> {all.v.works.slice(0, 2).map((p) => p.plain ?? p.text).join(lang === 'th' ? ' · ' : ' ')}
          </p>
        )}
        {all.v.watch.slice(0, 1).map((x) => (
          <p key={x.title} className="small">
            <b>{w.rubs}{lang === 'th' ? '' : ':'}</b> {x.title}
            <span className="ap-tip">
              <b>{tips.whatToDo}</b> {x.tip}
            </span>
          </p>
        ))}
        {others}
      </>
    )
  return (
    <>
      <p>
        <b>{m.headline}</b> <span className="small muted">{m.tie ?? pick(MATCH_PAGE_WORDS, lang).oneArtGives(m.name, m.score)}</span>
      </p>
      {goes.length > 0 && (
        <p className="small">
          <b>{w.goes}:</b> {goes.slice(0, 2).map((p) => p.plain ?? p.text).join(lang === 'th' ? ' · ' : ' ')}
        </p>
      )}
      {rubs.slice(0, 2).map((r) => (
        <p key={r.topic ?? 'x'} className="small">
          <b>{w.rubs}{lang === 'th' ? '' : ':'}</b> {r.topic ? `${tips.topic[r.topic]}${lang === 'th' ? ' ' : '. '}` : ''}
          {(r.points[0].plain ?? r.points[0].text)}
          {r.topic && (
            <span className="ap-tip">
              <b>{tips.whatToDo}</b> {tips.tip[r.topic][bondOf(bond)]}
            </span>
          )}
        </p>
      ))}
      {others}
    </>
  )
}
