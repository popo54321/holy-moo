// What the direction means for the house and for the person, and why.
import { cap } from '../../core/text/index.ts'
import { useId, useState } from 'react'
import type { Lang } from '../../i18n/lang.ts'
import ReadingView from '../../reading/ReadingView.tsx'
import { openHouseChart } from '../house/links.ts'
import { NatalGrid } from '../../sections/compass/chart.tsx'
import { houseSections, mansionWords, palaceName, sectorWords, type HouseAnswer, type Palace } from '../../sections/compass/reading.ts'
import type { CompassWords } from './words.types.ts'
import { AskAi } from '../../shared/askai/AskAi.tsx'
import { deg } from './degrees.ts'

export function AnswerCard({ a, condo, w, lang, name, onAgain, onSave, saved, go }: { a: HouseAnswer; condo: boolean; w: CompassWords; lang: Lang; name: string; onAgain: () => void; onSave: () => void; saved: string | null; go: (tab: string) => void }) {
  const titleId = useId()
  const places = (ps: Palace[]) => w.places(ps.map((p) => palaceName(p, lang)))
  const title = (condo ? w.answerTitleCondo : w.answerTitle)(a.facing.dir, deg(a.facingDeg))
  const busy = a.money.filter((p) => !a.touchy.includes(p))
  return (
    <section className="card compass-answer" aria-labelledby={titleId} data-ask>
      <h3 id={titleId}>🧭 {title}</h3>
      <p>
        {w.answerBack(a.sitting.dir)}{' '}
        <span className="compass-term">
          <span className="cn">{a.sitting.zh}山{a.facing.zh}向</span> · {a.facing.code}
        </span>
      </p>
      <ul className="compass-lines">
        {busy.length > 0 && <li>{w.moneyLine(places(busy))}</li>}
        {a.touchy.length > 0 && <li>{w.touchyLine(places(a.touchy))}</li>}
        {a.money.length === 0 && <li>{w.moneyNone(places([a.work]))}</li>}
        <li>{w.restLine(places(a.rest))}</li>
        {a.quiet.length > 0 && <li>{w.quietLine(places(a.quiet))}</li>}
        {a.resting.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      {a.formations.length > 0 && (
        <p>
          <b>{w.layout}:</b>{' '}
          {a.formations.map((f, i) => (
            <span key={f.id}>
              {i > 0 && ' '}
              {f.name} <span className="compass-term cn">{f.zh}</span>
              {lang === 'th' ? ` ${f.text}` : `. ${f.text}`}
            </span>
          ))}
        </p>
      )}
      {a.fit ? (
        <p>
          {w.fit({ name, fits: a.fit.fits, group: a.fit.personGroup })} {w.fitFront(mansionWords(a.fit.front, lang))}
        </p>
      ) : (
        <p className="small" data-no-ask>
          {w.noPerson}{' '}
          <button type="button" className="btn secondary" onClick={() => go('people')}>
            {w.addDetails}
          </button>
        </p>
      )}
      {condo && <p className="small">{w.condoNote}</p>}
      {a.onLine && <p className="small compass-warn">{a.onLine}</p>}
      {saved && (
        <p className="small" role="status">
          {w.saved(saved)}
        </p>
      )}
      <p className="btn-row">
        <button type="button" className="btn secondary" onClick={onAgain}>
          {w.measureAgain}
        </button>
        {saved ? (
          <button type="button" className="btn secondary" onClick={() => openHouseChart(go)}>
            {w.openChart}
          </button>
        ) : (
          <button type="button" className="btn secondary" onClick={onSave}>
            {w.saveHome}
          </button>
        )}
      </p>
      <AskAi title={title} people={a.fit ? undefined : []} />
    </section>
  )
}

export function Why({ a, w, lang, sections }: { a: HouseAnswer; w: CompassWords; lang: Lang; sections: ReturnType<typeof houseSections> }) {
  const [sel, setSel] = useState<Palace>(a.facing.palace)
  const s = sectorWords(a, sel, lang)
  return (
    <>
      <p className="small">{w.gridHelp}</p>
      <div className="compass-why">
        <NatalGrid chart={a.chart} sectors={a.sectors} selected={sel} onPick={setSel} />
        <div className="compass-sector small" aria-live="polite" data-ask>
          <h4>{cap(palaceName(sel, lang))}</h4>
          <p>
            <b>{s.sentence}</b>
          </p>
          {s.suits.length > 0 && (
            <p>
              <b>{w.suits}:</b> {s.suits.join(lang === 'th' ? ' ' : '; ')}
            </p>
          )}
          {s.cures.map((x) => (
            <p key={x}>
              <b>{w.balance}:</b> {x}
            </p>
          ))}
          <AskAi title={cap(palaceName(sel, lang))} people={[]} />
        </div>
      </div>
      <p className="small">
        {a.method}
        <span className="compass-term"> {a.term}</span>
      </p>
      <ReadingView reading={{ system: 'flyingstars', headline: w.answerTitle(a.facing.dir, deg(a.facingDeg)), sections }} title={w.fullReading} />
    </>
  )
}
