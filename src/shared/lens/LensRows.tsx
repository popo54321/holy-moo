// The rows of the "What to see" list: one thing to tick, a culture with its arts, a region, the Short readings and
// "Combine the arts". LensPanel.tsx puts them together, and so does the prototype's list (src/proto/day/SeeChoices.tsx).
import { useState } from 'react'
import type { ArtId, CultureId } from '../../arts/ids.ts'
import { tr, pick, type Lang } from '../../i18n/lang.ts'
import { SECTIONS } from '../../sections/registry.ts'
import { groupInfo } from '../../systems/groups.ts'
import type { RegionId } from '../../systems/regions.ts'
import { systemText } from '../../systems/systems.ts'
import { groupThemeStyle } from '../../systems/themes.ts'
import { isNew } from '../../proto/proto.ts'
import { isWide, laterArtsIn, lensCultures, setCombine, setLens, tapped, toggled, useLens, wholeCultures } from './lens.ts'
import { cultureName } from './lensLabel.ts'
import { LENS_WORDS } from './words.ts'
import './lens.css'
import { Native } from '../Native.tsx'

/** The Short readings page (J98), when the app has one: its small arts are not ticked here, so its row only opens it. */
const SHORT = SECTIONS.flatMap((s) => s.tabs).find((t) => t.id === 'short')

/** One thing to tick, across the whole width; the welcome screen's question uses it too. 'some' is a culture with only some of its arts chosen. */
export function Row({ on, onTap, label, native, note, culture, sub }: { on: boolean | 'some'; onTap: () => void; label: string; native?: string; note?: string; culture?: CultureId; sub?: boolean }) {
  return (
    <button type="button" className={`lens-row${sub ? ' sub' : ''}${on ? ' on' : ''}`} aria-pressed={on === 'some' ? 'mixed' : on} style={culture ? groupThemeStyle(culture) : undefined} onClick={onTap}>
      <span className="lens-tick" aria-hidden="true">
        {on === 'some' ? '–' : on ? '✓' : ''}
      </span>
      <span>
        <b>{label}</b>
        {native && ' '}
        {native && <Native of={native} name={label} className="small muted" />}
        {note && <span className="lens-row-note small muted">{note}</span>}
      </span>
    </button>
  )
}

/** One culture: a row to tick and, when it has several arts, an arrow that opens them. */
export function CultureRow({ c, lang }: { c: CultureId; lang: Lang }) {
  const w = pick(LENS_WORDS, lang)
  const { lens, arts } = useLens()
  // The prototype shows each tradition as ticked with everything chosen, and a tap takes off that one alone.
  const wide = isWide(lens) && !isNew()
  const tap = isNew() ? tapped : toggled
  const name = cultureName(c, lang)
  const { native } = groupInfo(c)
  const all = groupInfo(c).arts
  const whole = !wide && wholeCultures(lens).includes(c)
  const some = !wide && !whole && all.some((a) => arts.includes(a))
  const later = laterArtsIn(c)
  // With a whole culture chosen a tap on one of its arts keeps only that one, so they are not shown as
  // ticked one by one. An art that came later is, as it stands beside the culture.
  const artOn = (a: ArtId) => (isNew() && isWide(lens) && arts.includes(a)) || !wide && arts.includes(a) && (!whole || later.includes(a) || all.length - later.length === 1)
  const [open, setOpen] = useState(some || (!wide && later.some((a) => arts.includes(a))))
  return (
    <li>
      <div className="lens-culture">
        <Row on={whole || (some && 'some')} onTap={() => setLens(tap(lens, `culture:${c}`))} label={name} native={native} note={w.cultureTells[c]} culture={c} />
        {all.length > 1 && (
          <button type="button" className="lens-more" aria-expanded={open} aria-label={w.showArts(name)} onClick={() => setOpen(!open)}>
            <span aria-hidden="true">▾</span>
          </button>
        )}
      </div>
      {open && all.length > 1 && (
        <div className="lens-arts" role="group" aria-label={w.showArts(name)}>
          <p className="small muted">{w.orOneArt}</p>
          {all.map((a) => (
            <Row key={a} on={artOn(a)} onTap={() => setLens(tap(lens, `art:${a}`))} label={systemText(a, lang).name} note={w.artNote[a]} sub />
          ))}
        </div>
      )}
    </li>
  )
}

/** One region, folded unless something in it is chosen. */
export function Region({ id, name, cultures, lang }: { id: RegionId; name: string; cultures: CultureId[]; lang: Lang }) {
  const w = pick(LENS_WORDS, lang)
  const { lens } = useLens()
  const wide = isWide(lens) && !isNew()
  const tap = isNew() ? tapped : toggled
  const on = wide ? 0 : cultures.filter((c) => lensCultures(lens).includes(c)).length
  const [open, setOpen] = useState(on > 0)
  return (
    <section className="lens-region">
      <h4>
        <button type="button" className="lens-region-head" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span>
            <b>{name}</b>
            <span className="small muted">{cultures.length === 1 ? !open && w.cultureTells[cultures[0]] : cultures.map((c) => cultureName(c, lang)).join(lang === 'th' ? ' ' : ', ')}</span>
          </span>
          {on > 0 && <span className="lens-count small">{w.onOf(on, cultures.length)}</span>}
          <span className="lens-arrow" aria-hidden="true">
            ▾
          </span>
        </button>
      </h4>
      {open && (
        <ul>
          {cultures.map((c) => (
            <CultureRow key={c} c={c} lang={lang} />
          ))}
          {cultures.length > 1 && (
            <li>
              <Row on={!wide && cultures.every((c) => wholeCultures(lens).includes(c))} onTap={() => setLens(tap(lens, `region:${id}`))} label={w.allOfRegion(name)} />
            </li>
          )}
        </ul>
      )}
    </section>
  )
}

export function ShortRow({ lang, onLeave }: { lang: Lang; onLeave?: () => void }) {
  if (!SHORT) return null
  return (
    <a className="lens-row lens-short" href={`#${SHORT.id}`} onClick={onLeave}>
      <span aria-hidden="true">{SHORT.icon}</span>
      <span>
        <b>{tr(SHORT.label, lang)}</b>
        <span className="lens-row-note small muted">{tr(SHORT.note, lang)}</span>
      </span>
      <span aria-hidden="true">›</span>
    </a>
  )
}

/** One answer from every art chosen. Only with more than one is there anything to combine. */
export function CombineRow({ lang }: { lang: Lang }) {
  const w = pick(LENS_WORDS, lang)
  const { combine, arts } = useLens()
  if (arts.length < 2) return null
  return (
    <label className="lens-combine">
      <input type="checkbox" checked={combine} onChange={(e) => setCombine(e.target.checked)} />
      <span>
        <b>{w.combine}</b>
        <span className="small muted"> {w.combineHelp}</span>
      </span>
    </label>
  )
}
