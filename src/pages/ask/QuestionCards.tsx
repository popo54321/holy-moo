// The first view of the question page. Po, 29 December: with five small buttons it "look so little". Now a box to type in, a
// card for each question with how that side of life stands and its smaller questions, and the other things people come with.
import { useMemo, useState } from 'react'
import { useNameEntry } from '../../arts/personData.ts'
import { todayIso } from '../../core/time/index.ts'
import { GROUPS } from '../../systems/groups.ts'
import { pick, tr, useLang } from '../../i18n/lang.ts'
import type { PersonView } from '../../people/usePerson.ts'
import { askGoodDays } from '../gooddays/handoff.ts'
import { useLens } from '../../shared/lens/lens.ts'
import { useTradition } from '../../shared/tradition.ts'
import { useInSteps } from '../../shared/useInSteps.ts'
import { combineSubject, subjectHead, subjectReader, SUBJECTS, type SubjectId } from '../../systems/subjects.ts'
import { SUBJECT_WORDS } from '../../systems/subjectWords.ts'
import { useMain } from '../../shared/main/main.ts'
import { AllGoodDays } from '../../shared/day/AllGoodDays.tsx'
import { MindTiles } from '../../shared/day/OnYourMind.tsx'
import type { QuestionId } from './handoff.ts'
import { findQuestions, QUESTIONS } from './questions.ts'
import { ASK, type SubId } from './words.ts'

type Head = ReturnType<typeof subjectHead>
const TONE = { easy: 'good', mixed: 'mid', care: 'avoid' } as const

/** How each side of life stands by the main tradition, or by every art when they are combined: the same answer as inside. */
function useMarks(view: PersonView | null): Partial<Record<SubjectId, Head>> | undefined {
  const [lang] = useLang()
  const lens = useLens()
  const main = useMain()
  const [own] = useTradition()
  const [today] = useState(() => new Date())
  const { birth = view?.name ?? '', current, thai, y } = useNameEntry(view?.person.id)
  const work = useMemo(() => {
    if (!view) return null
    const order = GROUPS.find((g) => g.id === main.culture)!.arts
    const mine = lens.combined ? lens.arts : order.filter((a) => lens.arts.includes(a))
    return function* (): Generator<void, Partial<Record<SubjectId, Head>>> {
      const read = subjectReader(view.chart, { today, personId: view.person.id, names: { birth, current, thai, y } }, lang)
      const out: Partial<Record<SubjectId, Head>> = {}
      for (const s of SUBJECTS) {
        const said = []
        for (const id of mine) {
          said.push(...read(s, [id]).arts)
          yield
          if (!lens.combined && said.length) break
        }
        if (said.length) out[s] = subjectHead(combineSubject(said, own))
      }
      return out
    }
  }, [view, lens.combined, lens.arts, main.culture, own, today, birth, current, thai, y, lang])
  return useInSteps(work)
}

export default function QuestionCards({ view, onOpen, go }: { view: PersonView | null; onOpen: (q: QuestionId, sub?: SubId) => void; go: (tab: string) => void }) {
  const [lang] = useLang()
  const w = pick(ASK, lang).ask
  const sw = pick(SUBJECT_WORDS, lang)
  const main = useMain()
  const lens = useLens()
  const marks = useMarks(view)
  const [typed, setTyped] = useState('')
  const found = typed.trim() ? findQuestions(typed) : null
  return (
    <>
      <label className="ap-find">
        {w.find}
        <input type="search" value={typed} placeholder={w.findExample} onChange={(e) => setTyped(e.target.value)} />
      </label>
      {found && (
        <div className="ap-found" role="status">
          {found.length === 0 && <p className="small">{w.findNothing}</p>}
          {found.map((f) =>
            'sub' in f ? (
              <button key={f.sub} type="button" className="person-chip" onClick={() => onOpen(f.q.id, f.sub)}>
                <span aria-hidden="true">{f.q.icon}</span> {w.sub[f.sub]}
                {(f.sub === 'alone' || f.sub === 'partner') && ` · ${w.q.business}`}
              </button>
            ) : (
              <button
                key={f.purpose.id}
                type="button"
                className="person-chip"
                onClick={() => {
                  askGoodDays({ purpose: f.purpose.id, from: todayIso(), days: 30 })
                  go('gooddays')
                }}
              >
                <span aria-hidden="true">📅</span> {w.findDay(tr(f.purpose, lang))}
              </button>
            ),
          )}
        </div>
      )}
      <div className="ap-cards">
        {QUESTIONS.map((x) => {
          const head = marks?.[x.subject]
          return (
            <section key={x.id} className="card ap-card" aria-labelledby={`ap-${x.id}`}>
              <button type="button" className="ap-card-head" onClick={() => onOpen(x.id)}>
                <span className="ap-card-icon" aria-hidden="true">
                  {x.icon}
                </span>
                <span>
                  <strong id={`ap-${x.id}`}>{w.q[x.id]}</strong>
                  <span className="small muted">{w.note[x.id]}</span>
                </span>
                <span aria-hidden="true" className="ap-go">
                  ›
                </span>
              </button>
              {head && head !== 'split' && (
                <p className="small ap-mark">
                  {w.now(sw.name[x.subject], view!.name)} <span className={`mp-stand ${TONE[head]}`}>{sw.ease[head]}</span>
                </p>
              )}
              <div className="ap-card-subs" role="group" aria-label={w.q[x.id]}>
                {x.subs.map((id) => (
                  <button key={id} type="button" className="person-chip" onClick={() => onOpen(x.id, id)}>
                    {w.sub[id]}
                  </button>
                ))}
              </div>
            </section>
          )
        })}
        <AllGoodDays go={go} />
      </div>
      {marks && !lens.combined && <p className="small muted">{w.markFrom(main.name)}</p>}
      <section className="day-minds ap-more">
        <h3>{w.more}</h3>
        <MindTiles only={['worry', 'dream', 'two', 'year', 'clash']} go={go} />
      </section>
    </>
  )
}
