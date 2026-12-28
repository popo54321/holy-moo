// The panel of "Copy to ask an AI": which part of the page, the question, and the text to copy. It says plainly
// that it only copies, and the name and birth details are left out until the reader ticks them.
import { useId, useState } from 'react'
import { useWords } from '../../core/text/index.ts'
import { todayIso } from '../../core/time/index.ts'
import { useLang } from '../../i18n/lang.ts'
import { activePerson, usePeople } from '../../people/people.ts'
import { askText, birthLine } from '../../shared/askai/askText.ts'
import { SendText } from '../../shared/askai/SendText.tsx'
import { sectionText } from '../../shared/askai/sectionText.ts'
import { ASK_AI_WORDS } from '../../shared/askai/words.ts'
import { Sheet } from '../../shared/sheet/Sheet.tsx'
import { partOf, withinOf, type AskEntry } from './askStore.ts'
import { ASK_FOOT_WORDS } from './askWords.ts'

/** `entries`: the parts to choose from, at least one, in page order. */
export function AskPanel({ entries, onClose }: { entries: readonly AskEntry[]; onClose: () => void }) {
  const w = useWords(ASK_AI_WORDS)
  const f = useWords(ASK_FOOT_WORDS)
  const [lang] = useLang()
  const all = usePeople()
  const id = useId()
  const [at, setAt] = useState(0)
  const [withPeople, setWithPeople] = useState(false)
  const [question, setQuestion] = useState('')
  // Read once, as the page stood when the button was pressed.
  const [parts] = useState(() =>
    entries.map((e) => {
      const part = partOf(e)!
      return { ...e.now(), body: sectionText(part), within: withinOf(part) }
    }),
  )
  const p = parts[at]
  const lines = (p.people ?? [activePerson(all)]).map((x) => birthLine(x, all.people.indexOf(x), lang)).filter((x): x is string => x !== null)
  const twice = (t: string) => parts.filter((x) => x.title === t).length > 1
  const nameOf = (x: (typeof parts)[number]) => (x.whole ? `${f.whole[x.whole]}: ${x.title}` : twice(x.title) && x.within.length ? `${x.within.join(' › ')}: ${x.title}` : x.title)
  const text = askText({ title: p.title, body: p.body, within: p.within, people: withPeople ? lines : [], question, lang, today: todayIso() })
  return (
    <Sheet open onClose={onClose} title={f.title} done={w.close}>
      <div className="ask-ai-panel">
        <p>{f.only}</p>
        {parts.length > 1 && (
          <>
            <label htmlFor={`${id}-part`}>{f.which}</label>
            <select id={`${id}-part`} className="ask-foot-part" value={at} onChange={(e) => setAt(Number(e.target.value))}>
              {parts.map((x, i) => (
                <option key={i} value={i}>
                  {nameOf(x)}
                </option>
              ))}
            </select>
          </>
        )}
        <label htmlFor={id}>{w.question}</label>
        <textarea id={id} rows={2} value={question} placeholder={w.usualQuestion} onChange={(e) => setQuestion(e.target.value)} />
        {lines.length > 0 && (
          <label className="ask-ai-who">
            <input type="checkbox" checked={withPeople} onChange={() => setWithPeople(!withPeople)} /> {w.addPeople(lines.length > 1)}
          </label>
        )}
        <p className="small muted">{w.addPeopleNote}</p>
        <SendText text={text} />
        <details>
          <summary>{w.see}</summary>
          <pre className="ask-ai-text" tabIndex={0}>{text}</pre>
        </details>
      </div>
    </Sheet>
  )
}
