// Day or night, for a Wednesday birth with no time (prototype): once on My day, as the lucky colours turn on it.
import { useWords } from '../../core/text/t.ts'
import { useLang } from '../../i18n/lang.ts'
import { personLabel, updatePerson } from '../../people/people.ts'
import { useActivePerson } from '../../people/usePerson.ts'
import { useLens } from '../../shared/lens/lens.ts'
import { Mark } from '../Mark.tsx'
import { needsNight } from './night.ts'
import { NightButtons } from './RoughTime.tsx'
import { DAY_WORDS } from './words.ts'
import './day.css'

/** On My day, while it is open for the person being read and Thai is in the choice. */
export default function WednesdayCard() {
  const w = useWords(DAY_WORDS)
  const lens = useLens()
  const [lang] = useLang()
  const { people, person } = useActivePerson()
  if (!lens.has('thai') || person.locked || !needsNight(person.form)) return null
  const name = person.form.name.trim() || (people.people.length > 1 ? personLabel(person, people.people.indexOf(person), lang) : '')
  return (
    <section className="card day-ask">
      <h3>
        {w.wedTitle(name)} <Mark kind="new" />
      </h3>
      <p className="small">
        {w.wedWhy} {w.wedEarly}
      </p>
      <NightButtons value={person.form} onChange={(f) => updatePerson(person.id, f)} />
      <p className="small">{w.roughHow}</p>
    </section>
  )
}
