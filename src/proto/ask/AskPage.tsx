// "Ask a question" (prototype; five of the six testers wanted it): one question answered from one place, in the order a
// person asks: how it stands for me, what helps and what to watch, the other person, which day, what else is
// moving, what the other traditions say, and what I can do. It gathers what the app already says; nothing is worked
// out here that another page doesn't have, and the arts give no yes or no, so neither does the page.
import { useEffect, useState } from 'react'
import type { TabProps } from '../../sections/types.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { usePersonChart } from '../../people/usePerson.ts'
import { useLayout } from '../../app/layout.ts'
import { useLens } from '../../shared/lens/lens.ts'
import '../../calendar/calendar.css'
import '../../pages/gooddays/gooddays.css'
import '../../people/people.css'
import { peekAdded } from '../day/people.ts'
import Answer from './Answer.tsx'
import { askPlanning, clearQuestion, peekQuestion, type QuestionId } from './handoff.ts'
import Homes from './Homes.tsx'
import { ASK, type SubId } from './words.ts'
import './ask.css'

const QUESTIONS: readonly { id: QuestionId; icon: string; subs: readonly SubId[] }[] = [
  { id: 'job', icon: '💼', subs: ['newjob', 'resign'] },
  { id: 'business', icon: '🏪', subs: ['alone', 'partner'] },
  { id: 'home', icon: '📦', subs: ['movehome', 'choose'] },
  { id: 'together', icon: '🔑', subs: ['livein', 'marry', 'register'] },
  { id: 'bigday', icon: '💍', subs: [] },
]
/** The question open last, for the visit: Back finds it, and so does coming back from adding a person. */
const kept: { q: QuestionId | null; sub: Partial<Record<QuestionId, SubId>> } = { q: null, sub: {} }

export default function AskPage({ go }: TabProps) {
  const [lang] = useLang()
  const w = pick(ASK, lang).ask
  const lens = useLens()
  const me = usePersonChart()
  const [q, setQ] = useState<QuestionId | null>(() => {
    const asked = peekQuestion()
    return asked && asked !== 'bigday' ? asked : asked ? null : kept.q
  })
  const [subs, setSubs] = useState(kept.sub)
  const big = () => {
    askPlanning()
    go('gooddays')
  }
  useEffect(() => {
    const asked = peekQuestion()
    clearQuestion()
    // A big day is Good days' own question, so a link to it goes there.
    if (asked === 'bigday') big()
    // Once, as the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // On a phone the questions fold away once one is open, so the answer starts higher.
  const wide = useLayout() !== 'phone'
  const [listing, setListing] = useState(false)
  const choose = (id: QuestionId) => {
    setListing(false)
    if (id === 'bigday') return big()
    kept.q = id
    setQ(id)
  }
  const question = QUESTIONS.find((x) => x.id === q)
  // A person added from here was for the question about two.
  const [justAdded] = useState(() => !!peekAdded())
  const sub = question && (subs[question.id] ?? (justAdded && question.id === 'business' ? 'partner' : question.subs[0]))
  const setSub = (id: SubId) => {
    kept.sub = { ...subs, [question!.id]: id }
    setSubs(kept.sub)
  }
  const view = me.view

  return (
    <div className="calendar ap-page ap-ask">
      <h2>{w.title}</h2>
      {!question && <p>{w.pick}</p>}
      <div className={question ? 'ap-qs' : 'ap-common'} role="group" aria-label={w.pick} data-no-ask>
        {QUESTIONS.filter((x) => !question || wide || listing || x.id === q).map((x) =>
          question ? (
            <button key={x.id} type="button" className={`person-chip${x.id === q ? ' active' : ''}`} aria-pressed={x.id === q} onClick={() => choose(x.id)}>
              <span aria-hidden="true">{x.icon}</span> {w.q[x.id]}
            </button>
          ) : (
            <button key={x.id} type="button" className="ap-big" onClick={() => choose(x.id)}>
              <span aria-hidden="true">{x.icon}</span> {w.q[x.id]}
            </button>
          ),
        )}
        {question && !wide && (
          <button type="button" className="link ap-back" aria-expanded={listing} onClick={() => setListing(!listing)}>
            {w.change}
          </button>
        )}
      </div>
      {!question && <p className="small muted">{w.intro}</p>}
      {question && sub && (
        <>
          <div className="ap-subs" role="group" aria-label={w.subPick} data-no-ask>
            <span className="small">{w.subPick}</span>
            {question.subs.map((id) => (
              <button key={id} type="button" className={`person-chip${id === sub ? ' active' : ''}`} aria-pressed={id === sub} onClick={() => setSub(id)}>
                {w.sub[id]}
              </button>
            ))}
          </div>
          {sub === 'choose' && <Homes meId={me.person.id} lens={lens.lens} go={go} lang={lang} />}
          {view ? (
            <Answer key={`${view.person.id}|${question.id}`} view={view} question={question.id as Exclude<QuestionId, 'bigday'>} sub={sub} go={go} />
          ) : (
            <section className="card">
              <p>{w.noPerson}</p>
              <a className="btn" href="#people">
                {w.addPerson}
              </a>
            </section>
          )}
          <p className="small muted">{w.intro}</p>
        </>
      )}
    </div>
  )
}
