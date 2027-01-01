// One sign: what each people says it means, and the tables of the old books.
import type { CultureFilter } from '../../shared/lens/lens.ts'
import { useLang } from '../../i18n/lang.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import type { Sign, SignReading, SignTable, SignTopic } from '../../sections/signs/types.ts'
import type { Source } from '../../sections/content.types.ts'
import { Part, ShelfDetail, Sources } from '../../shared/entries/Shelf.tsx'
import { orderedReadings, readingShows } from './filters.ts'
import { SIGNS_WORDS } from './words.ts'
import { useFolds } from '../../shared/entries/useFolds.ts'
import { WorldFold } from '../../shared/entries/WorldFold.tsx'
import { fromElsewhere, originsIn, type OriginId } from '../../systems/regions.ts'
import { SmallSources } from './UndoWays.tsx'
import { toneLabel } from './toneLabel.ts'

function Reading({ r, topic }: { r: SignReading; topic: SignTopic }) {
  const w = useWords(SIGNS_WORDS)
  const t = useBoth()
  return (
    <li className={`sign-reading tone-${r.tone}`}>
      <div className="sign-reading-head">
        <strong>
          {w.traditions[r.tradition]}
          {r.where && <span className="muted"> · {t(r.where)}</span>}
        </strong>
        <span className={`sign-tone small tone-${r.tone}`}>{toneLabel(r, topic, w)}</span>
      </div>
      <p>{t(r.meaning)}</p>
    </li>
  )
}

function Table({ table }: { table: SignTable }) {
  const w = useWords(SIGNS_WORDS)
  const t = useBoth()
  return (
    <Part title={`${t(table.title)} (${w.traditions[table.tradition]})`}>
      <div className="sign-table-wrap">
        <table className="sign-table" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">{t(table.rowLabel)}</th>
              {table.columns.map((c) => (
                <th key={c.en} scope="col" role="columnheader">
                  {t(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {table.rows.map((row) => (
              <tr key={row.label.en} role="row">
                <th scope="row" role="rowheader">{t(row.label)}</th>
                {row.cells.map((c, i) => (
                  <td key={i} role="cell" data-label={table.columns[i] ? t(table.columns[i]) : undefined}>
                    {t(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Part>
  )
}

export function SignDetail({ s, first, onBack }: { s: Sign; first: CultureFilter<OriginId>; onBack: () => void }) {
  const [lang] = useLang()
  const w = useWords(SIGNS_WORDS)
  const t = useBoth()
  const other = lang === 'th' ? s.names.en : s.names.th
  const local = s.names.local?.map((n) => n.text) ?? []
  const folds = useFolds()
  const readings = orderedReadings(s, first)
  // A sign gets longer with each people: the rest of the world's readings fold, unless they are all there is.
  const open = readings.filter((r) => readingShows(r.tradition, first))
  const rest = open.length ? readings.filter((r) => !open.includes(r)) : []
  /** The pages behind the folded readings stay in the fold with them. */
  const sourcesOf = (l: readonly SignReading[]) => [...new Set(l.flatMap((r) => ('sources' in r ? (r.sources as Source[]) : [])))]
  const away = sourcesOf(rest)
  const kept = sourcesOf(open)
  const people = originsIn(s.readings.map((r) => r.tradition))
  return (
    <ShelfDetail title={t(s.names)} sub={`${w.topic[s.topic]} · ${[other, ...local].join(' · ')}`} onBack={onBack} ask origins={fromElsewhere(people) && people.length <= 3 ? people : undefined}>
      <Part title={w.whatTheySay}>
        <ul className="sign-readings">
          {(open.length ? open : readings).map((r, i) => (
            <Reading key={i} r={r} topic={s.topic} />
          ))}
        </ul>
        <WorldFold entries={rest} peopleOf={(r) => [r.tradition]} folds={folds}>
          {(l) => (
            <>
              <ul className="sign-readings">
                {l.map((r, i) => (
                  <Reading key={i} r={r} topic={s.topic} />
                ))}
              </ul>
              <SmallSources sources={sourcesOf(l)} />
            </>
          )}
        </WorldFold>
        <p className="small muted">{w.beliefNote}</p>
      </Part>
      {s.tables?.map((tb) => <Table key={tb.title.en} table={tb} />)}
      {s.undo && s.undo.length > 0 && (
        <Part title={w.undo}>
          <ul>
            {s.undo.map((u) => (
              <li key={u.text.en}>
                <strong>{w.traditions[u.tradition]}:</strong> {t(u.text)}
              </li>
            ))}
          </ul>
        </Part>
      )}
      {s.known && (
        <Part title={w.known} tone="care">
          <p>{t(s.known)}</p>
        </Part>
      )}
      <Sources sources={s.sources.filter((x) => !away.includes(x) || kept.includes(x))} />
    </ShelfDetail>
  )
}
