// The next Buddhist holy day, on My day.
import { useMemo } from 'react'
import { moonRhyme } from '../../arts/thaiRules.ts'
import { useWords } from '../../core/text/t.ts'
import type { YMD } from '../../core/time/index.ts'
import { shortDate } from '../../i18n/dates.ts'
import { tr, useLang } from '../../i18n/lang.ts'
import { sayOn, type When } from '../../i18n/thatDay.ts'
import { Row } from './YourDayRows.tsx'
import { askFestival } from '../festivals/handoff.ts'
import { nextHoly } from './holy.ts'
import { MY_DAY_WORDS } from './myDayWords.ts'

/** The day of the Thai moon, today's or the next holy day, and the two things people do for it. */
export function Merit({ date, when, go }: { date: YMD; when: When; go: (tab: string) => void }) {
  const [lang] = useLang()
  const n = useWords(MY_DAY_WORDS)
  const { next, holy, label } = useMemo(() => ({ ...nextHoly(date), label: moonRhyme(date).date }), [date])
  return (
    <Row icon="🪷" label={n.merit} cls="day-merit">
      {tr(label, lang)} {holy && <b>{sayOn(when, n.isHoly)}</b>}
      {!holy && next && <span className="yd-line">{n.nextHoly(shortDate(next.date, lang), next.days)}</span>}
      <span className="day-links" data-no-ask>
        <button type="button" className="link" onClick={() => (askFestival({ id: 'wan-phra', year: (holy ? date : (next?.date ?? date)).year }), go('festivals'))}>
          {n.whatToBring}
        </button>
        <button type="button" className="link" onClick={() => go('chants')}>
          {when === 'today' ? n.tonightsChant : n.chants}
        </button>
      </span>
    </Row>
  )
}
