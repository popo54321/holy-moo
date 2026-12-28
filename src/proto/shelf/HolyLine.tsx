// Today's holy day, or the next one, in a line with a way to what people do on it (Somsri: "วันนี้เป็น วันพระ" was
// not a button), and the card for New Year's Day, which was missing from the Thai festivals.
import { useState } from 'react'
import { todayYmd } from '../../core/time/index.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import { longDate, yearIn } from '../../i18n/dates.ts'
import { useLang } from '../../i18n/lang.ts'
import { Mark } from '../Mark.tsx'
import { nextHolyDay, nextNewYear } from './holyDay.ts'
import { SHELF_NEW_WORDS } from './words.ts'

export function HolyLine({ onOpen }: { onOpen: (year: number) => void }) {
  const [lang] = useLang()
  const w = useWords(SHELF_NEW_WORDS).holy
  const t = useBoth()
  const [next] = useState(() => nextHolyDay(todayYmd()))
  if (!next) return null
  const moon = next.moon ? t(next.moon) : ''
  return (
    <p className="holy-line card" data-no-ask>
      <span>
        🪷 <strong>{next.days ? w.next(longDate(next.day, lang), next.days) : w.today}</strong> {moon && <span className="small muted">({moon})</span>} <Mark kind="new" />
      </span>
      <button type="button" className="link" onClick={() => onOpen(next.day.year)}>
        {w.open}
      </button>
    </p>
  )
}

/** 1 January, for everybody: what the app can work out about it and what it already has. */
export function NewYearCard({ onEntry, go }: { onEntry: (id: string, year: number) => void; go: (tab: string) => void }) {
  const [lang] = useLang()
  const words = useWords(SHELF_NEW_WORDS)
  const w = words.newYear
  const t = useBoth()
  const [x] = useState(() => nextNewYear(todayYmd()))
  const year = String(yearIn(x.day.year, lang))
  return (
    <section className="card new-year-card">
      <h3>
        🎉 {w.title(year)} <Mark kind="new" />
      </h3>
      <p>
        {longDate(x.day, lang)} <span className="muted">{w.when(x.days)}</span>
      </p>
      {x.holy && (
        <p>
          <strong>🪷 {w.holy(x.holy.moon ? t(x.holy.moon) : '')}</strong>
        </p>
      )}
      <div className="new-year-links">
        {x.holy && (
          <button type="button" className="link" onClick={() => onEntry('wan-phra', x.day.year)}>
            {w.openHoly}
          </button>
        )}
        <button type="button" className="link" onClick={() => onEntry('western-new-year', x.day.year - 1)}>
          {w.openEve}
        </button>
        <button type="button" className="link" onClick={() => go('year')}>
          {w.openYear}
        </button>
      </div>
      <p className="small muted">{w.missing}</p>
    </section>
  )
}
