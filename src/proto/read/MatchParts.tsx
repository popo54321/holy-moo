// Compatibility in the prototype: who and what for in the open, the main tradition's advice first and its score under
// it, what a missing birth time changes, and the way in for somebody with one saved person.
import type { ReactNode } from 'react'
import type { ArtId } from '../../arts/ids.ts'
import { ARTS } from '../../arts/registry.ts'
import { weekdayOf } from '../../core/time/index.ts'
import { shortDate } from '../../i18n/dates.ts'
import { andList } from '../../core/text/index.ts'
import { pick, tr, useLang, type Lang } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'
import { artCard } from '../../match/card.ts'
import type { Advice } from '../../match/advice.ts'
import { ADVICE_WORDS } from '../../match/advice.words.ts'
import type { Match } from '../../match/match.ts'
import { comparedFor } from '../../match/names.ts'
import { MATCH_PLAIN } from '../../match/plainView.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import { bondOf, PURPOSES, type ArtMatch, type MatchPerson, type Purpose } from '../../match/types.ts'
import { MATCH_TONE_WORD } from '../../core/tone/index.ts'
import { WhyBlock } from '../../pages/match/Answer.tsx'
import { NowPart, Points } from '../../pages/match/ArtCard.tsx'
import { BirthYearsPart, BirthYearsPicker } from '../../pages/match/BirthYears.tsx'
import { TwoLives } from '../../pages/match/TwoLives.tsx'
import { MATCH_PAGE_WORDS } from '../../pages/match/words.ts'
import { animalName, useBirthPerson } from '../../pages/birth/helpers.ts'
import { animalOfYear, thaiYearOf } from '../../sections/birth/chong.ts'
import { personLabel, usePeople, type Person } from '../../people/people.ts'
import PersonSelect from '../../people/PersonSelect.tsx'
import { Chips } from '../../shared/answer/Chips.tsx'
import { Fold } from '../../shared/answer/Fold.tsx'
import { AskAi } from '../../shared/askai/AskAi.tsx'
import { systemText } from '../../systems/systems.ts'
import { addSecond } from '../day/people.ts'
import { Mark } from '../Mark.tsx'
import { READ_WORDS } from './words.ts'
import './read.css'

/** With more people than this a drop-down is quicker than buttons. */
const FEW = 6

/** Who with, and in what way: buttons in the open. */
export function MatchChoice({ first, second, onSecond, purpose, onPurpose }: { first: Person; second: Person; onSecond: (id: string) => void; purpose: Purpose; onPurpose: (p: Purpose) => void }) {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  const ui = pick(MATCH_PAGE_WORDS, lang)
  const { people } = usePeople()
  return (
    <section className="card proto-match-who" data-no-ask>
      <p className="small">
        {ui.firstPerson} <b>{personLabel(first, people.indexOf(first), lang)}</b> <span className="muted">{ui.changeAtTheTop}</span>
      </p>
      <p className="proto-label">{w.matchWith}</p>
      <div className="proto-row">
        {people.length - 1 <= FEW ? <PersonSelect chips value={second.id} onChange={onSecond} lang={lang} exclude={first.id} /> : <PersonSelect value={second.id} onChange={onSecond} lang={lang} exclude={first.id} showDate />}
        <button type="button" className="person-chip" onClick={() => addSecond('match')}>
          + {ui.addAPerson}
        </button>
      </div>
      <p className="proto-label">{w.forWhat}</p>
      <div className="proto-row" role="group" aria-label={w.forWhat}>
        <Chips options={PURPOSES.map((id) => ({ id, label: ui.purpose[id] }))} value={purpose} onChange={onPurpose} />
      </div>
    </section>
  )
}

/** The mark a score alone would get, on the page's own scale. */
const scaleOf = (score: number) => (score >= 60 ? 'good' : score <= 40 ? 'hard' : 'mixed')

/** Each art's score as a bar, with the scale, and which arts have a pass mark of their own. */
export function ScoreBars({ m, lang }: { m: Pick<Match, 'arts'>; lang: Lang }) {
  const ui = pick(MATCH_PAGE_WORDS, lang)
  const own = m.arts.filter((x) => !x.tie && x.tone !== scaleOf(x.score)).map((x) => x.name)
  return (
    <>
      <div className="mt-bars" role="group" aria-label={ui.scoreInEachArt}>
        {m.arts.map((x) => (
          <div key={x.art} className="mt-bar-row" data-ask-as="line">
            <span className="small">{x.name}</span>
            {x.tie ? (
              <span className="small mt-tie">{x.tie}</span>
            ) : (
              <>
                <span className="mt-bar">
                  <span className={`mt-fill ${x.tone}`} style={{ width: `${x.score}%` }} />
                </span>
                <span className="small mt-num">{x.score}</span>
              </>
            )}
          </div>
        ))}
      </div>
      {m.arts.some((x) => !x.tie) && (
        <p className="small muted">
          {ui.scoreScale} {own.length > 0 && pick(READ_WORDS, lang).ownRule(lang === 'th' ? thaiList(own) : andList(own), own.length === 1)}
        </p>
      )}
      {m.arts.filter((x) => x.always?.length).map((x) => (
        <p key={x.art} className="small">
          <b>{x.name}:</b> {x.always!.join(' ')}
        </p>
      ))}
    </>
  )
}

/** The first thing to watch that several arts share, and what to do about it. */
export function FirstWatch({ v, lang }: { v: Advice; lang: Lang }) {
  const aw = ADVICE_WORDS[lang]
  const first = v.watch[0]
  return (
    first && (
      <p className="small mt-first">
        <b>
          {aw.watch}: {first.title}
        </b>{' '}
        <span className="muted">({first.arts.join(', ')})</span>
        <span className="mt-tip">
          <b>{aw.whatToDo}</b> {first.tip}
        </span>
      </p>
    )
  )
}

/** The main tradition's card: what goes well, where the two may rub and what to do, then the score, then the rest of its card. */
export function MatchLead({ m, v, pair, purpose, lang, people, more }: { m: Match; v: Advice; pair: string; purpose: Purpose; lang: Lang; people: readonly Person[]; /** Last in the fold. */ more?: ReactNode }) {
  const x: ArtMatch = m.arts[0]
  const w = pick(READ_WORDS, lang)
  const ui = pick(MATCH_PAGE_WORDS, lang)
  const aw = ADVICE_WORDS[lang]
  const pw = MATCH_PLAIN[lang]
  const bond = bondOf(purpose)
  const c = artCard(x)
  const head = x.tie ? x.headline : MATCH_WORDS[lang].headline[x.tone][purpose]
  const stop = lang === 'th' ? '' : '.'
  return (
    <div className={`card mt-art mt-${x.tone}`} data-ask>
      <h3>{pair}</h3>
      <p className="small muted">{people.map((p) => shortDate(p.form.date, lang)).join(' · ')}</p>
      <p className="mt-headline">
        <b>
          {head}
          {stop}
        </b>
        {head !== x.headline && (
          <span className="small muted">
            {' '}
            {x.headline}
            {stop}
          </span>
        )}{' '}
        <span className="small muted mt-looks">
          {x.name}
        </span>
      </p>
      {(!x.noMark || c.goes.length > 0) && (
        <section>
          <h4 className="mt-sub">{ui.goesWell}</h4>
          {c.goes.length ? <Points points={c.goes} lang={lang} /> : <p className="small">{ui.nothingGoes}</p>}
          {c.use && (
            <p className="small mt-tip">
              <b>{aw.useHead}</b> {aw.use[c.use][bond]}
            </p>
          )}
        </section>
      )}
      {(!x.noMark || c.rubs.length > 0) && (
        <section>
          <h4 className="mt-sub">{ui.whereYouRub}</h4>
          {c.rubs.length === 0 && <p className="small">{ui.nothingRubs}</p>}
          {c.rubs.map((r) => (
            <div key={r.topic ?? 'other'} className="mt-rub">
              {r.topic && <p className="small mt-rub-title">{aw.topic[r.topic]}</p>}
              <Points points={r.points} lang={lang} />
              {r.topic && (
                <p className="small mt-tip">
                  <b>{aw.whatToDo}</b> {aw.tip[r.topic][bond]}
                </p>
              )}
            </div>
          ))}
        </section>
      )}
      <section className="proto-score">
        <h4 className="mt-sub">
          {w.score} {!x.noMark && <span className={`mt-tone ${x.tone}`}>{tr(MATCH_TONE_WORD[x.tone], lang)}</span>}
        </h4>
        <ScoreBars m={m} lang={lang} />
      </section>
      <Fold title={w.moreOf(x.name)} eager className="proto-more-of">
        <p className="small muted">{pw.looksAt(tr(comparedFor(ARTS[x.art].match!.names, bond).looksAt, lang))}</p>
        {x.years && <BirthYearsPart y={x.years} />}
        {x.now && <NowPart now={x.now} />}
        {x.lives && <TwoLives v={x.lives} />}
        {c.notes.length > 0 && (
          <section>
            <h4 className="mt-sub">{ui.goodToKnow}</h4>
            <Points points={c.notes} lang={lang} />
          </section>
        )}
        <WhyBlock m={m} v={v} lang={lang} one={false} />
        <details className="small muted mt-tech">
          <summary>{pw.details(x.name)}</summary>
          <p>{pw.compared(x.method)}</p>
          <ul>
            {x.points.map((p, k) => (
              <li key={k}>{p.text}</li>
            ))}
          </ul>
        </details>
        {more}
      </Fold>
      <AskAi whole="all" title={ui.compatibility} people={people} />
    </div>
  )
}

/** As `weekdayOf` counts, from Sunday 0. */
const WEDNESDAY = 3
/** The arts whose match rests on where the Moon was: with no birth time it is read for the middle of the day. */
const BY_MOON: readonly ArtId[] = ['thai', 'vedic']

/** What a missing birth time may change, by name: a Wednesday birth in the Thai art, and the Moon. */
export function MissingTimes({ people, arts }: { people: readonly MatchPerson[]; arts: readonly ArtId[] }) {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  const without = people.filter((p) => !p.timeKnown)
  if (!without.length) return null
  const moon = BY_MOON.filter((a) => arts.includes(a)).map((a) => systemText(a, lang).name)
  const wed = arts.includes('thai') ? without.filter((p) => weekdayOf(p.birth) === WEDNESDAY) : []
  if (!moon.length) return null
  return (
    <div className="shelf-notice small proto-notime" data-no-ask>
      <Mark kind="new" />
      {wed.map((p) => (
        <p key={p.name}>{w.wednesday(p.name)}</p>
      ))}
      <p>{w.moon(without.length === 1 ? without[0].name : w.bothMissing(without[0].name, without[1].name), lang === 'th' ? thaiList(moon) : andList(moon))}</p>
      <a href="#people">{w.addTime}</a>
    </div>
  )
}

/** With one person saved: a blank form for the second. */
export function SecondPerson({ text }: { text: string }) {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  return (
    <div className="card">
      <p>{text}</p>
      <button type="button" className="btn" onClick={() => addSecond('match')}>
        {w.newPerson}
      </button>{' '}
      <Mark kind="new" />
      <p className="small muted">{w.newPersonHow}</p>
    </div>
  )
}

/** The two animals by hand, with the person's own already in place. */
export function OwnYearPicker() {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  const me = useBirthPerson()
  const animal = me && animalOfYear(thaiYearOf(me.thaiDay))
  return <BirthYearsPicker lang={lang} mine={me && animal ? { animal, label: w.yourYear(me.name, animalName(animal, lang)), change: w.changeYear } : undefined} />
}
