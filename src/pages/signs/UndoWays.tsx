// What people do to undo a bad sign.
import { Fold } from '../../core/ui/answer/Fold.tsx'
import { useBoth, useWords } from '../../core/text/t.ts'
import type { UndoWay } from '../../sections/signs/types.ts'
import type { Source } from '../../sections/content.types.ts'
import { SIGNS_WORDS } from './words.ts'
import { originsIn } from '../../systems/regions.ts'

/** The sources of one way or one group of readings, in small type inside their part. */
export const SmallSources = ({ sources }: { sources: readonly Source[] }) => (
  <ul className="small sign-undo-sources">
    {sources.map((s) => (
      <li key={s.title}>
        {s.url ? (
          <a href={s.url} target="_blank" rel="noreferrer">
            {s.title}
          </a>
        ) : (
          s.title
        )}
        {s.by && `, ${s.by}`}
      </li>
    ))}
  </ul>
)

/** The ways to undo bad luck, tradition by tradition. */
export function UndoWays({ ways }: { ways: readonly UndoWay[] }) {
  const w = useWords(SIGNS_WORDS)
  const t = useBoth()
  return (
    <>
      {originsIn(ways.map((u) => u.tradition)).map((tr) => {
        const own = ways.filter((u) => u.tradition === tr)
        return (
          <section key={tr} className="sign-undo-group">
            <h3>{w.traditions[tr]}</h3>
            {own.map((u) => {
              const text = (
                <>
                  <p>{t(u.what)}</p>
                  {u.how.length > 0 && (
                    <>
                      <p className="small">
                        <strong>{w.howItIsDone}</strong>
                      </p>
                      <ul>
                        {u.how.map((h) => (
                          <li key={h.en}>{t(h)}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <SmallSources sources={u.sources} />
                </>
              )
              // Each way is closed under its name.
              return (
                  <Fold key={u.id} title={t(u.names)} note={u.names.local?.map((n) => n.text).join(' · ')} eager className="sign-undo">
                    {text}
                  </Fold>
                )
            })}
          </section>
        )
      })}
    </>
  )
}
