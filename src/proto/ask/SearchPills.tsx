// The search in the open: what for, who for, when and which hours, four buttons that say the choice and open it in
// place. The rest (which art, the order, the town) stays under Adjust.
import { useState, type ReactNode } from 'react'
import type { PurposeGroup, Purpose } from '../../calendar/purposes.ts'
import { PURPOSES, PURPOSE_GROUPS } from '../../calendar/purposes.ts'
import type { When } from '../../calendar/gooddays/choices.ts'
import { hm } from '../../calendar/gooddays/types.ts'
import DateField from '../../core/ui/DateField.tsx'
import { shortDate } from '../../i18n/dates.ts'
import { pick, tr, type Lang } from '../../i18n/lang.ts'
import { GOODDAYS_PAGE_WORDS } from '../../pages/gooddays/words.ts'
import { isUnfilled, personLabel, type PeopleState, type Person } from '../../people/people.ts'
import { Chips } from '../../shared/answer/Chips.tsx'
import { addSecond } from '../day/people.ts'
import { Mark } from '../Mark.tsx'
import { hoursOf, lastIso, type HoursChoice, type NewSearch } from './goodDaysSearch.ts'
import { COMMON, searchPurposes } from './purposes.ts'
import { ASK } from './words.ts'

type Open = 'who' | 'when' | 'hours'

/** "What are you planning?": eight big buttons, a search, and the whole list by group. */
export function PurposeChooser({ value, onPick, onClose, lang }: { value: string | null; onPick: (id: string) => void; /** Back to the answer, when there is one. */ onClose?: () => void; lang: Lang }) {
  const w = pick(ASK, lang).chooser
  const [typed, setTyped] = useState('')
  const [group, setGroup] = useState<PurposeGroup | null>(null)
  const [all, setAll] = useState(false)
  const found = searchPurposes(typed)
  const row = (p: Purpose) => (
    <button key={p.id} type="button" className={`person-chip${p.id === value ? ' active' : ''}`} aria-pressed={p.id === value} onClick={() => onPick(p.id)}>
      {tr(p, lang)}
      {lang === 'en' && <span className="small ap-thai"> · {p.th}</span>}
    </button>
  )
  return (
    <section className="card ap-chooser" aria-labelledby="ap-what" data-no-ask>
      <h3 id="ap-what">
        {w.title} <Mark kind="new" />
      </h3>
      <div className="ap-common">
        {COMMON.map((c) => (
          <button key={c.id} type="button" className={`ap-big${c.id === value ? ' active' : ''}`} aria-pressed={c.id === value} onClick={() => onPick(c.id)}>
            <span aria-hidden="true">{c.icon}</span> {tr(c, lang)}
          </button>
        ))}
      </div>
      <label className="ap-find">
        <span>{w.search}</span>
        <input type="search" value={typed} placeholder={w.example} onChange={(e) => setTyped(e.target.value)} />
      </label>
      {typed.trim() ? (
        <div role="status">
          {found.length ? <div className="ap-found">{found.slice(0, 12).map(row)}</div> : <p className="small">{w.nothing}</p>}
        </div>
      ) : (
        <button type="button" className="btn secondary ap-all" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? w.less : w.all(PURPOSES.length)}
        </button>
      )}
      {all && !typed.trim() && (
        <div className="ap-groups">
          {PURPOSE_GROUPS.map((g) => {
            const list = PURPOSES.filter((p) => p.group === g.id)
            const open = group === g.id
            return (
              <div key={g.id} className="ap-group">
                <button type="button" className="ap-group-head" aria-expanded={open} onClick={() => setGroup(open ? null : g.id)}>
                  {tr(g, lang)} <span className="small muted">{list.length}</span>
                </button>
                {open && <div className="ap-found">{list.map(row)}</div>}
              </div>
            )
          })}
        </div>
      )}
      {onClose && (
        <button type="button" className="link ap-back" onClick={onClose}>
          {w.back}
        </button>
      )}
    </section>
  )
}

/** Half hours for the person's own time. */
const HALVES = Array.from({ length: 49 }, (_, i) => i * 30)

export function SearchPills({ search, set, span, max, purpose, onPurpose, people, me, second, back, lang }: {
  search: NewSearch
  set: (part: Partial<NewSearch>) => void
  span: number
  /** The most days one search may hold. */
  max: number
  /** Null while no matter is picked: the first button is left out. */
  purpose: Purpose | null
  onPurpose: () => void
  people: PeopleState
  me: Person
  second?: Person
  /** The page to come back to after adding somebody. */
  back: string
  lang: Lang
}) {
  const w = pick(ASK, lang)
  const g = pick(GOODDAYS_PAGE_WORDS, lang)
  const [open, setOpen] = useState<Open | null>(null)
  const name = (p: Person) => personLabel(p, people.people.indexOf(p), lang)
  const hours = hoursOf(search)
  const until = search.from ? lastIso(search.from, span) : ''
  const pill = (id: Open, label: string, value: ReactNode) => (
    <button type="button" className={`ap-pill${open === id ? ' active' : ''}`} aria-expanded={open === id} aria-controls="ap-pill-body" onClick={() => setOpen(open === id ? null : id)}>
      <span className="small">{label}</span>
      <b>{value}</b>
    </button>
  )
  const who = !search.useChart ? w.who.nobody : second ? w.who.two(name(me), name(second)) : w.who.just(name(me))
  return (
    <div className="ap-search" data-no-ask>
      <div className={`ap-pills${purpose ? '' : ' three'}`}>
        {purpose && (
          <button type="button" className="ap-pill" onClick={onPurpose}>
            <span className="small">{w.pill.what}</span>
            <b>{tr(purpose, lang)}</b>
          </button>
        )}
        {pill('who', w.pill.who, who)}
        {pill('when', w.pill.when, search.from ? `${shortDate(search.from, lang)} – ${shortDate(until, lang)}` : w.when.noStart)}
        {pill('hours', w.pill.hours, hours ? `${hm(hours.from)}–${hours.to === 1440 ? '24:00' : hm(hours.to)}` : w.hours.any)}
      </div>
      {open && (
        <div className="card ap-pill-body" id="ap-pill-body">
          {open === 'who' && (
            <>
              <h4>{w.pill.who}</h4>
              <div className="adjust-options">
                <button type="button" className={`person-chip${search.useChart && !second ? ' active' : ''}`} aria-pressed={search.useChart && !second} onClick={() => set({ useChart: true, second: '' })}>
                  {w.who.just(name(me))}
                </button>
                {people.people
                  .filter((p) => p.id !== me.id && !isUnfilled(p))
                  .map((p) => (
                    <button key={p.id} type="button" className={`person-chip${search.useChart && second?.id === p.id ? ' active' : ''}`} aria-pressed={search.useChart && second?.id === p.id} onClick={() => set({ useChart: true, second: p.id })}>
                      {w.who.two(name(me), name(p))} <span className="small ap-thai">· {shortDate(p.form.date, lang)}</span>
                    </button>
                  ))}
                <button type="button" className="person-chip" onClick={() => addSecond(back)}>
                  + {w.who.add}
                </button>
                <button type="button" className={`person-chip${search.useChart ? '' : ' active'}`} aria-pressed={!search.useChart} onClick={() => set({ useChart: false })}>
                  {w.who.nobody}
                </button>
              </div>
              <p className="small muted">
                {w.who.note}
                {!isUnfilled(me) && g.born(name(me), `${shortDate(me.form.date, lang)}${me.form.time && !me.form.timeUnknown ? ` ${me.form.time}` : ''}`)}
              </p>
            </>
          )}
          {open === 'when' && (
            <>
              <h4>{w.pill.when}</h4>
              <div className="ap-dates">
                <DateField label={w.when.from} value={search.from} onChange={(from) => set({ from })} />
                <DateField
                  label={w.when.until}
                  value={until}
                  min={search.from || undefined}
                  keep
                  onChange={(iso) => iso && search.from && set({ daysText: String(Math.min(max, Math.round((Date.parse(iso) - Date.parse(search.from)) / 86_400_000) + 1)) })}
                />
              </div>
              <div className="adjust-options" role="group" aria-label={g.daysToSearch}>
                <Chips options={[30, 60, 90, 120].map((n) => ({ id: n, label: w.when.days(n) }))} value={span} onChange={(n) => set({ daysText: String(n) })} />
                <label className="ap-days">
                  {g.daysToSearch}{' '}
                  <input type="text" inputMode="numeric" pattern="[0-9]*" size={4} value={search.daysText} onChange={(e) => set({ daysText: e.target.value.replace(/\D/g, '').slice(0, 4) })} onBlur={() => set({ daysText: String(span) })} />
                </label>
              </div>
              <h4>{g.whichDays}</h4>
              <div className="adjust-options" role="group" aria-label={g.whichDays}>
                <Chips<When>
                  options={[
                    { id: 'all', label: g.anyDay },
                    { id: 'weekdays', label: g.weekdaysOnly },
                    { id: 'weekends', label: g.weekendsOnly },
                  ]}
                  value={search.when}
                  onChange={(when) => set({ when })}
                />
              </div>
            </>
          )}
          {open === 'hours' && (
            <>
              <h4>{w.pill.hours}</h4>
              <div className="adjust-options" role="group" aria-label={w.pill.hours}>
                <Chips<HoursChoice> options={(['any', 'morning', 'day', 'evening', 'own'] as const).map((id) => ({ id, label: w.hours[id] }))} value={search.hours} onChange={(h) => set({ hours: h })} />
              </div>
              {search.hours === 'own' && (
                <div className="ap-own">
                  <label>
                    {w.hours.from}{' '}
                    <select value={search.own.from} onChange={(e) => set({ own: { from: Number(e.target.value), to: Math.max(search.own.to, Number(e.target.value) + 60) } })}>
                      {HALVES.filter((m) => m <= 1380).map((m) => (
                        <option key={m} value={m}>
                          {hm(m)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {w.hours.to}{' '}
                    <select value={search.own.to} onChange={(e) => set({ own: { ...search.own, to: Number(e.target.value) } })}>
                      {HALVES.filter((m) => m >= search.own.from + 60).map((m) => (
                        <option key={m} value={m}>
                          {m === 1440 ? '24:00' : hm(m)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              <p className="small muted">{w.hoursNote}</p>
            </>
          )}
          <button type="button" className="btn secondary" onClick={() => setOpen(null)}>
            {w.done}
          </button>
        </div>
      )}
    </div>
  )
}
