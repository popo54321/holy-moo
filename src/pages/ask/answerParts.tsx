// The small parts an answer is made of: a titled card, a row that opens a page, and what one art says.
import type { ReactNode } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import { SUBJECT_WORDS } from '../../systems/subjectWords.ts'
import type { ArtSaid } from '../../systems/subjects.ts'

export function Part({ title, link, children, className }: { title: ReactNode; link?: ReactNode; children: ReactNode; className?: string }) {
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

/** One line that opens its page. */
export function Row({ icon, onOpen, children }: { icon: string; onOpen: () => void; children: ReactNode }) {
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

export function SaidLines({ said, skipFirst, brief }: { said: ArtSaid; /** The heading has said the first line already. */ skipFirst?: boolean; /** What to do stands among the points for and against. */ brief?: boolean }) {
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
