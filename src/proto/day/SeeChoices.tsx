// "What to see" (prototype): the main tradition on top, then the others and how they show, then today's whole list,
// and the card for a new art, which used to stand on Home.
import { useState } from 'react'
import type { CultureId } from '../../arts/ids.ts'
import { ORDER } from '../../arts/base.ts'
import { useWords } from '../../core/text/t.ts'
import { tr, type Lang } from '../../i18n/lang.ts'
import { CustomsOnly } from '../../shared/lens/CustomsOnly.tsx'
import { EVERYTHING, holdsFirstNine, isWide, lensArts, lensCultures, regionCultures, setLens, tapped, useLens, wholeCultures, type Lens } from '../../shared/lens/lens.ts'
import { cultureName } from '../../shared/lens/lensLabel.ts'
import { isPickingMain } from '../../shared/lens/lensOpen.ts'
import { CombineRow, Region, Row, ShortRow } from '../../shared/lens/LensRows.tsx'
import NewArtCard from '../../shared/lens/NewArtCard.tsx'
import { LENS_WORDS } from '../../shared/lens/words.ts'
import { groupThemeStyle } from '../../systems/themes.ts'
import { REGIONS } from '../../systems/regions.ts'
import { setKeepOpen, setMain, useMain } from '../main.ts'
import { Mark } from '../Mark.tsx'
import { DAY_WORDS } from './words.ts'
import './day.css'

/** What was chosen before "Everything", so that a second press goes back to it. For this visit. */
let before: Lens | null = null

/** The one that answers first, and a row of buttons to change it. */
function MainRow({ lang }: { lang: Lang }) {
  const w = useWords(DAY_WORDS)
  const main = useMain()
  const { lens } = useLens()
  const [open, setOpen] = useState(isPickingMain)
  const held = lensCultures(lens)
  const all = [...held, ...lensCultures(EVERYTHING).filter((c) => !held.includes(c))]
  const choose = (c: CultureId) => {
    if (!held.includes(c)) setLens(tapped(lens, `culture:${c}`))
    setMain(c)
    setOpen(false)
  }
  return (
    <section className="day-main-row">
      <div>
        <p>
          <b>{w.main(main.name)}</b> <Mark kind="new" />
          <span className="small muted">{w.mainHow}</span>
        </p>
        <button type="button" className="btn secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {w.change}
        </button>
      </div>
      {open && (
        <div className="day-pick" role="group" aria-label={w.pickMain}>
          <p className="small">{w.pickMain}</p>
          <div className="lens-chips">
            {all.map((c) => (
              <button key={c} type="button" className={`person-chip${c === main.culture ? ' active' : ''}`} aria-pressed={c === main.culture} style={groupThemeStyle(c)} onClick={() => choose(c)}>
                {cultureName(c, lang)}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default function SeeChoices({ lang, onLeave }: { lang: Lang; onLeave?: () => void }) {
  const w = useWords(DAY_WORDS)
  const lw = useWords(LENS_WORDS)
  const main = useMain()
  const { lens } = useLens()
  const wide = isWide(lens)
  const mine = lensCultures(lens)
  const held = lensArts(lens).length
  const full = held === ORDER.culture.length
  const keepMain = () => setLens(`culture:${main.culture}`)
  const everything = () => {
    if (full) return setLens(before && !isWide(before) ? before : `culture:${main.culture}`)
    before = lens
    setLens(EVERYTHING)
  }
  const takenOff = (c: CultureId) => {
    const whole = wholeCultures(lens).includes(c)
    return tapped(whole ? lens : tapped(lens, `culture:${c}`), `culture:${c}`)
  }
  return (
    <div className="lens-choices">
      <MainRow lang={lang} />
      <h4 className="day-others-title">{w.others}</h4>
      <p className="small muted">{lw.panelHelp}</p>
      {/* With one culture there is nothing to take off: the last one stays. */}
      {mine.length > 1 && (
        <div className="lens-mine" role="group" aria-label={lw.yourChoice}>
          <span className="small muted">{lw.yourChoice}</span>
          {!wide &&
            [main.culture, ...main.others].map((c) => (
              <button key={c} type="button" className="person-chip active" style={groupThemeStyle(c)} aria-label={lw.takeOff(cultureName(c, lang))} onClick={() => setLens(takenOff(c))}>
                {cultureName(c, lang)} {c === main.culture && <small>({w.mainTag})</small>} <span aria-hidden="true">✕</span>
              </button>
            ))}
          {wide && <span>{mine.map((c) => cultureName(c, lang)).join(lang === 'th' ? ' ' : ', ')}</span>}
          {mine.length > 2 && (
            <button type="button" className="link" onClick={keepMain}>
              {lw.keepOnly(cultureName(main.culture, lang))}
            </button>
          )}
        </div>
      )}
      <CombineRow lang={lang} />
      {main.others.length > 0 && (
        <label className="lens-combine">
          <input type="checkbox" checked={main.keepOpen} onChange={(e) => setKeepOpen(e.target.checked)} />
          <span>
            <b>{w.keepOpen}</b> <Mark kind="new" />
            <span className="small muted"> {w.keepOpenHow}</span>
          </span>
        </label>
      )}
      <Row on={full || (holdsFirstNine(lens) && 'some')} onTap={everything} label={lw.everything} note={full ? (before ? w.putBack : lw.everythingLater) : holdsFirstNine(lens) ? lw.someOn(held, ORDER.culture.length) : lw.everythingLater} />
      {REGIONS.map((r) => ({ r, cultures: regionCultures(r.id) }))
        .filter((x) => x.cultures.length)
        .map(({ r, cultures }) => (
          <Region key={r.id} id={r.id} name={tr(r.name, lang)} cultures={cultures} lang={lang} />
        ))}
      <div className="day-new-art">
        <NewArtCard moved />
      </div>
      <CustomsOnly lang={lang} />
      <ShortRow lang={lang} onLeave={onLeave} />
    </div>
  )
}
