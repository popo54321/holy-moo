// Rows that the day's pages share: a row with its label, and today's holy day.
import { useEffect, useState, type ReactNode } from 'react'
import { useWords } from '../../core/text/t.ts'
import { tr } from '../../i18n/lang.ts'
import { useFollowed } from '../../shared/lens/customs.ts'
import type { DayAsk } from './dayAnswer.ts'
import { ymdOf } from '../../core/time/index.ts'
import { sayOn, type When } from '../../i18n/thatDay.ts'
import { YOUR_DAY_WORDS } from './yourDayWords.ts'

export function Row({ icon, label, children, cls }: { icon: string; label: string; children: ReactNode; cls?: string }) {
  return (
    <div className={`yd-row${cls ? ` ${cls}` : ''}`}>
      <dt>
        <span aria-hidden="true">{icon}</span> {label}
      </dt>
      <dd>{children}</dd>
    </div>
  )
}

/** Today's festival or holy day, for the cultures in the choice; its data loads after the card. */
export function HolyToday({ iso, when, lens, festivalsOnly }: { iso: string; when: When; lens: DayAsk['lens']['lens']; /** My day has a line of its own for วันพระ. */ festivalsOnly?: boolean }) {
  const w = useWords(YOUR_DAY_WORDS)
  const followed = useFollowed()
  const [on, setOn] = useState<{ festivals: { id: string; name: { en: string; th?: string } }[]; wanPhra: boolean } | null>(null)
  useEffect(() => {
    let live = true
    import('./holyToday.ts').then((m) => m.holyTodayWhenReady(ymdOf(iso), lens)).then(
      (is) => live && setOn(is),
      () => {}, // offline before it was ever loaded: the card does without it
    )
    return () => {
      live = false
    }
  }, [iso, lens, followed])
  if (!on || (!on.festivals.length && (festivalsOnly || !on.wanPhra))) return null
  return (
    <Row icon="🪷" label={sayOn(when, w.todayIs)}>
      {on.festivals.map((f) => (
        <a key={f.id} href="#festivals" className="yd-link">
          {tr(f.name)}
        </a>
      ))}
      {on.wanPhra && !festivalsOnly && <span className="yd-line">{w.wanPhra}</span>}
    </Row>
  )
}
