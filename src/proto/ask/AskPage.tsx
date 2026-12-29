// "Ask a question" (prototype; five of the six testers wanted it). First what there is to ask: a box to type in, and a
// card for each question with how that side of life stands and its smaller questions to press. Then one question answered from one
// place, in the order a person asks: how it stands for me, what helps and what to watch, the other person, which day, what else is
// moving, what the other traditions say, and what I can do. It gathers what the app already says; nothing is worked
// out here that another page doesn't have, and the arts give no yes or no, so neither does the page.
import { useEffect, useState } from 'react'
import type { TabProps } from '../../sections/types.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { usePersonChart } from '../../people/usePerson.ts'
import { useLens } from '../../shared/lens/lens.ts'
import '../../calendar/calendar.css'
import '../../pages/gooddays/gooddays.css'
import '../../people/people.css'
import { peekAdded } from '../day/people.ts'
import Answer from './Answer.tsx'
import { askPlanning, clearQuestion, peekQuestion, type QuestionId } from './handoff.ts'
import Homes from './Homes.tsx'
import QuestionCards from './QuestionCards.tsx'
import { QUESTIONS } from './questions.ts'
import { ASK, type SubId } from './words.ts'
import './ask.css'

/** The question open last, for the visit: Back finds it, and so does coming back from adding a person. */
const kept: { q: QuestionId | null; sub: Partial<Record<QuestionId, SubId>> } = { q: null, sub: {} }

export default function AskPage({ go }: TabProps) {
  const [lang] = useLang()
  const w = pick(ASK, lang).ask
  const lens = useLens()
  const me = usePersonChart()
  const [q, setQ] = useState<QuestionId | null>(() => {
    const asked = peekQuestion()
    return asked === 'any' ? null : (asked ?? kept.q)
  })
  const [subs, setSubs] = useState(kept.sub)
  useEffect(() => {
    const asked = peekQuestion()
    if (asked) kept.q = asked === 'any' ? null : asked
    clearQuestion()
  }, [])
  const open = (id: QuestionId | null, sub?: SubId) => {
    kept.q = id
    setQ(id)
    if (id && sub) {
      kept.sub = { ...subs, [id]: sub }
      setSubs(kept.sub)
    }
    window.scrollTo({ top: 0 })
  }
  const question = QUESTIONS.find((x) => x.id === q)
  // A person added from here was for the question about two.
  const [justAdded] = useState(() => !!peekAdded())
  const sub = question && (subs[question.id] ?? (justAdded && question.id === 'business' ? 'partner' : question.subs[0]))
  const view = me.view
  const setSub = (id: SubId) => {
    kept.sub = { ...subs, [question!.id]: id }
    setSubs(kept.sub)
  }

  if (!question || !sub)
    return (
      <div className="calendar ap-page ap-ask">
        <h2>{w.title}</h2>
        <QuestionCards view={view} onOpen={open} go={go} />
        <p className="small muted">{w.intro}</p>
      </div>
    )
  return (
    <div className="calendar ap-page ap-ask">
      <button type="button" className="link ap-back" data-no-ask onClick={() => open(null)}>
        ‹ {w.change}
      </button>
      <h2 className="ap-asked">
        <span aria-hidden="true">{question.icon}</span> {w.q[question.id]}
      </h2>
      <div className="ap-subs" role="group" aria-label={w.subPick} data-no-ask>
        <span className="small">{w.subPick}</span>
        {question.subs.map((id) => (
          <button key={id} type="button" className={`person-chip${id === sub ? ' active' : ''}`} aria-pressed={id === sub} onClick={() => setSub(id)}>
            {w.sub[id]}
          </button>
        ))}
        {question.id === 'bigday' && (
          <button
            type="button"
            className="link"
            onClick={() => {
              askPlanning()
              go('gooddays')
            }}
          >
            {w.otherEvent} ›
          </button>
        )}
      </div>
      {sub === 'choose' && <Homes meId={me.person.id} lens={lens.lens} go={go} lang={lang} />}
      {view ? (
        <Answer key={`${view.person.id}|${question.id}`} view={view} question={question} sub={sub} go={go} />
      ) : (
        <section className="card">
          <p>{w.noPerson}</p>
          <a className="btn" href="#people">
            {w.addPerson}
          </a>
        </section>
      )}
      <p className="small muted">{w.intro}</p>
    </div>
  )
}
