// Year ahead with no birth time and an art that needs one: what works without it, first.
import { pick, useLang } from '../../i18n/lang.ts'
import { useLens } from '../../shared/lens/lens.ts'
import { Mark } from '../Mark.tsx'
import { READ_WORDS } from './words.ts'
import './read.css'

const GO = ['good', 'chong', 'monthdays', 'birthday'] as const
const TAB: Record<(typeof GO)[number], string> = { good: 'gooddays', chong: 'chong', monthdays: 'monthdays', birthday: 'birthday' }

export function NoMonthsYet({ name }: { name: string }) {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  const lens = useLens()
  return (
    <section className="card proto-further" data-no-ask>
      <h3>
        {w.noMonthsTitle} <Mark kind="new" />
      </h3>
      <p>{w.noMonths(name)}</p>
      <div className="proto-two">
        {GO.filter((k) => k !== 'monthdays' || lens.has('thai')).map((k) => (
          <a key={k} className="btn secondary" href={`#${TAB[k]}`}>
            {w.noMonthsLinks[k]}
          </a>
        ))}
      </div>
    </section>
  )
}
