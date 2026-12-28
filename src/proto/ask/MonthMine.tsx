// What the month's list says about the person reading it: that it hasn't looked at a birthday, in the open, and a
// warning under a day or a time that their own Thai day reading rules out.
import { useMemo } from 'react'
import type { DayResult } from '../../calendar/gooddays/finder.ts'
import type { Purpose } from '../../calendar/purposes.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import TermText from '../../pages/gooddays/TermText.tsx'
import { usePerson } from '../../people/usePerson.ts'
import { Mark } from '../Mark.tsx'
import { monthClash } from './monthClash.ts'
import { ASK } from './words.ts'
import './ask.css'

export function MonthTop() {
  const [lang] = useLang()
  const who = usePerson()
  const w = pick(ASK, lang).month
  return (
    <p className="ap-hint">
      {w.top(who && !who.isMe ? who.name : null)} <Mark kind="new" />
    </p>
  )
}

export function MonthDayClash({ d, purpose }: { d: DayResult; purpose: Purpose }) {
  const [lang] = useLang()
  const who = usePerson()
  const w = pick(ASK, lang).month
  const c = useMemo(() => (who ? monthClash(d, who.views, purpose, lang) : null), [who, d, purpose, lang])
  if (!c || !who) return null
  const name = who.isMe ? null : who.name
  const th = lang === 'th' ? ' น.' : ''
  return (
    <span className="small ap-warn">
      ⚠ {c.time ? w.badTime(c.time + th, name) : w.badDay(name)}
      {c.day && (
        <>
          : <TermText s={c.day} />
        </>
      )}
      {c.time && <> {c.yours ? w.yours(c.yours + th) : w.noneOfYours}</>}
    </span>
  )
}
