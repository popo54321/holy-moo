// Two homes for one family (tester Mei: two condos, a north door and a south-east one, and no page that put the family
// and the homes together). The rule is the Lucky home page's own: which way the front door faces, against each
// person's good and bad directions (sections/house/directions.ts).
import { useMemo, useState } from 'react'
import { SIDES, sideOf, type Side } from './sides.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { isUnfilled, personLabel, usePeople } from '../../people/people.ts'
import { personFor } from '../../people/usePerson.ts'
import { personDirections, type DirectionRow } from '../../sections/house/directions.ts'
import { lensCultures, type Lens } from '../../shared/lens/lens.ts'
import { Mark } from '../Mark.tsx'
import { ASK } from './words.ts'

type Which = 'A' | 'B'
interface Door {
  side: Side | ''
  degrees: string
}
/** Kept for the visit, so that adding a person doesn't lose it. */
const kept: { doors: Record<Which, Door>; ids: string[] | null } = { doors: { A: { side: '', degrees: '' }, B: { side: '', degrees: '' } }, ids: null }

export default function Homes({ meId, lens, go, lang }: { meId: string; lens: Lens; go: (tab: string) => void; lang: Lang }) {
  const w = pick(ASK, lang).homes
  const s = usePeople()
  const able = s.people.filter((p) => !isUnfilled(p))
  const [doors, setDoors] = useState(kept.doors)
  const [ids, setIds] = useState(kept.ids ?? able.map((p) => p.id))
  const setDoor = (x: Which, part: Partial<Door>) => {
    kept.doors = { ...doors, [x]: { ...doors[x], ...part } }
    setDoors(kept.doors)
  }
  const toggle = (id: string) => {
    kept.ids = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
    setIds(kept.ids)
  }
  const rows = useMemo(
    () =>
      s.people
        .filter((p) => ids.includes(p.id) && !isUnfilled(p))
        .sort((a, b) => Number(b.id === meId) - Number(a.id === meId))
        .map((p) => {
          const who = personFor(s, p, lang)
          return { id: p.id, name: who.name, dirs: who.chart ? personDirections(who.chart, lang) : null }
        }),
    [s, ids, meId, lang],
  )
  const cell = (dirs: (typeof rows)[number]['dirs'], side: Side | ''): (DirectionRow & { ok: boolean }) | null => {
    if (!dirs || !side) return null
    const good = dirs.good.find((d) => d.palace === side)
    const bad = dirs.bad.find((d) => d.palace === side)
    return good ? { ...good, ok: true } : bad ? { ...bad, ok: false } : null
  }
  const has = { A: !!doors.A.side, B: !!doors.B.side }
  const count = (x: Which) => rows.filter((r) => cell(r.dirs, doors[x].side)?.ok).length
  const [a, b, of] = [count('A'), count('B'), rows.length]
  const line = !of || (!has.A && !has.B) ? w.result.pick : !has.A || !has.B ? w.result.one(w.home(has.A ? 'A' : 'B'), has.A ? a : b, of) : a === b ? (a ? w.result.tieGood(a, of) : w.result.tieNone) : a > b ? w.result.more(w.home('A'), a, of, w.home('B'), b) : w.result.more(w.home('B'), b, of, w.home('A'), a)
  const west = (['A', 'B'] as const).filter((x) => doors[x].side === 'W').map(w.home)
  return (
    <section className="card ap-homes" aria-labelledby="ap-homes-title" data-ask>
      <h3 id="ap-homes-title">
        {w.title} <Mark kind="new" />
      </h3>
      <p className="small">{w.intro}</p>
      <div className="ap-doors">
        {(['A', 'B'] as const).map((x) => (
          <fieldset key={x}>
            <legend>{w.home(x)}</legend>
            <label>
              <span className="small">{w.door}</span>
              <select value={doors[x].side} onChange={(e) => setDoor(x, { side: e.target.value as Side | '', degrees: '' })}>
                <option value="">{w.unknown}</option>
                {SIDES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d[lang]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="small">{w.degrees}</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                size={4}
                value={doors[x].degrees}
                onChange={(e) => {
                  const degrees = e.target.value.replace(/\D/g, '').slice(0, 3)
                  setDoor(x, { degrees, ...(degrees && Number(degrees) <= 360 ? { side: sideOf(Number(degrees)) } : {}) })
                }}
              />
            </label>
          </fieldset>
        ))}
      </div>
      <p className="small muted">{w.degreesHint}</p>
      <h4>{w.who}</h4>
      <div className="adjust-options" role="group" aria-label={w.who}>
        {s.people.map((p, i) => (
          <button key={p.id} type="button" className={`person-chip${ids.includes(p.id) ? ' active' : ''}`} aria-pressed={ids.includes(p.id)} disabled={isUnfilled(p)} onClick={() => toggle(p.id)}>
            {personLabel(p, i, lang)}
            {isUnfilled(p) && ` (${w.noSex})`}
          </button>
        ))}
      </div>
      <p className="ap-verdict" role="status">
        <b>{line}</b>
      </p>
      {of > 0 && (has.A || has.B) && (
        <table className="ap-table">
          <thead>
            <tr>
              <td />
              {(['A', 'B'] as const).map((x) => (
                <th key={x} scope="col">
                  {w.home(x)}
                  <span className="small muted">{SIDES.find((d) => d.id === doors[x].side)?.[lang] ?? w.unknown}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.name}</th>
                {(['A', 'B'] as const).map((x) => {
                  const c = cell(r.dirs, doors[x].side)
                  return (
                    <td key={x}>
                      {c ? (
                        <>
                          <span className={`proto-stand ${c.ok ? 'good' : 'avoid'}`}>{c.ok ? w.good : `⚠ ${w.bad}`}</span>
                          <span className="small ap-cell">{c.meaning}</span>
                        </>
                      ) : (
                        '–'
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {of > 0 && has.A && has.B && <p className="small">{w.each}</p>}
      {west.length > 0 && lensCultures(lens).includes('thai') && <p className="small">{w.west(west.join(lang === 'th' ? ' ' : ', '))}</p>}
      <p className="small muted">
        {w.rule} {w.seat}
      </p>
      <button type="button" className="link ap-back" onClick={() => go('house')}>
        {w.fullHouse}
      </button>
    </section>
  )
}
