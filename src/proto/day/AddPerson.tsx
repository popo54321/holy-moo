// The blank form for one more person (prototype), on Birth details in place of the form of whoever is being read.
// And the two lines about whose reading it is: who was just saved, and whose it is when it isn't "me".
import { useRef, useState } from 'react'
import { BirthDate, BirthName, BirthPlace, BirthSex, BirthTime, type Given } from '../../chart/BirthFields.tsx'
import { formToInput, type FormState } from '../../chart/formState.ts'
import { useWords } from '../../core/text/t.ts'
import { useLang } from '../../i18n/lang.ts'
import { activePerson, isGiven, personLabel, setActive, usePeople } from '../../people/people.ts'
import { Mark } from '../Mark.tsx'
import { changeAdding, dropAdding, forgetAdded, saveAdding, useAdding, type Adding } from './people.ts'
import { DAY_WORDS } from './words.ts'
import './day.css'

function placeProblem(form: FormState): string | undefined {
  try {
    formToInput(form)
  } catch (e) {
    return (e as Error).message
  }
}

export default function AddPerson({ adding: { form, given } }: { adding: Adding }) {
  const w = useWords(DAY_WORDS)
  const [sent, setSent] = useState(false)
  const place = useRef<HTMLDivElement>(null)
  const change = (f: FormState, now?: Given) => changeAdding(f, now ? [...given, now] : given)
  const problem = sent && form.date ? placeProblem(form) : undefined
  return (
    <form
      className="card chart-form day-add"
      onSubmit={(e) => {
        e.preventDefault()
        setSent(true)
        if (!form.date) return
        if (placeProblem(form)) place.current?.querySelector<HTMLElement>('.row input')?.focus()
        else saveAdding()
      }}
    >
      <h2>
        {w.addTitle} <Mark kind="new" />
      </h2>
      <p>{w.addHow}</p>
      <BirthName value={form} onChange={change} />
      <BirthDate value={form} onChange={(d) => change({ ...form, ...d })} required />
      <BirthTime value={form} onChange={change} />
      <BirthSex value={form} onChange={change} unsaid={!isGiven('sex', form, given)} />
      <div ref={place}>
        <BirthPlace value={form} onChange={change} problem={problem} />
      </div>
      <div className="day-add-go">
        <button type="submit" className="btn">
          {w.save}
        </button>
        <button type="button" className="btn secondary" onClick={dropAdding}>
          {w.cancel}
        </button>
      </div>
    </form>
  )
}

/** Said over the page after somebody was added: the reading is still whose it was. */
export function AddedNote() {
  const w = useWords(DAY_WORDS)
  const [lang] = useLang()
  const s = usePeople()
  const { added } = useAdding()
  const who = s.people.find((p) => p.id === added)
  if (!who) return null
  const label = (id: string) => {
    const i = s.people.findIndex((p) => p.id === id)
    return personLabel(s.people[i], i, lang)
  }
  return (
    <div className="card small day-added" role="status">
      <p>{w.added(label(who.id), label(activePerson(s).id))}</p>
      <div className="day-buttons">
        <button type="button" className="btn secondary" onClick={() => (setActive(who.id), forgetAdded())}>
          {w.seeTheirs(label(who.id))}
        </button>
        <button type="button" className="link" onClick={forgetAdded}>
          {w.close}
        </button>
      </div>
    </div>
  )
}

/** Under the header, while the reading is somebody else's: whose it is, and one tap back. */
export function WhoNow() {
  const w = useWords(DAY_WORDS)
  const [lang] = useLang()
  const s = usePeople()
  const person = activePerson(s)
  const me = s.people.find((p) => p.id === s.meId)
  if (!me || me.id === person.id) return null
  const label = (p: typeof me) => personLabel(p, s.people.indexOf(p), lang)
  return (
    <p className="day-who" role="status">
      <span>{w.readingNow(label(person))}</span>{' '}
      <button type="button" className="link" onClick={() => setActive(me.id)}>
        {w.backTo(label(me))}
      </button>
    </p>
  )
}
