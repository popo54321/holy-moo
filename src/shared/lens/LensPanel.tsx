// The choices of "What to see" (J16), as a list that folds by region of the world (J99): everything,
// what is chosen now, then one row per region with its cultures inside. A region is only a heading for
// finding things: what is saved is cultures and arts (lens.ts), never a region.
import type { ReactNode } from 'react'
import type { CultureId } from '../../arts/ids.ts'
import { ORDER } from '../../arts/base.ts'
import { tr, pick, type Lang } from '../../i18n/lang.ts'
import { REGIONS } from '../../systems/regions.ts'
import { groupThemeStyle } from '../../systems/themes.ts'
import { useDialog } from '../sheet/useDialog.ts'
import { EVERYTHING, holdsFirstNine, isWide, lensArts, lensCultures, regionCultures, setLens, toggled, useLens, wholeCultures } from './lens.ts'
import { CustomsOnly } from './CustomsOnly.tsx'
import { cultureName, lensLabel, mainLensLabel } from './lensLabel.ts'
import { LENS_WORDS } from './words.ts'
import { isNew } from '../../proto/proto.ts'
import { useMain } from '../../proto/main.ts'
import SeeChoices from '../../proto/day/SeeChoices.tsx'
import { CombineRow, Region, Row, ShortRow } from './LensRows.tsx'
import './lens.css'

/** The choices themselves: in the panel, and on the Settings page. */
export function LensChoices(props: { lang: Lang; /** A row that opens a page was tapped. */ onLeave?: () => void }) {
  return isNew() ? <SeeChoices {...props} /> : <ChoicesNow {...props} />
}

function ChoicesNow({ lang, onLeave }: { lang: Lang; onLeave?: () => void }) {
  const w = pick(LENS_WORDS, lang)
  const { lens } = useLens()
  const mine = isWide(lens) ? [] : lensCultures(lens)
  const kept: CultureId = lang === 'th' && mine.includes('thai') ? 'thai' : mine[0]
  const held = lensArts(lens).length
  const full = held === ORDER.culture.length
  return (
    <div className="lens-choices">
      {/* One row, however much of it is on: "the first nine" is how a choice is saved, never a choice to offer (Po, 23 December 2026). */}
      <Row on={full || (holdsFirstNine(lens) && 'some')} onTap={() => setLens(EVERYTHING)} label={w.everything} note={!full && holdsFirstNine(lens) ? w.someOn(held, ORDER.culture.length) : w.everythingLater} />
      {/* With one culture there is nothing to take off: the last one stays. */}
      {mine.length > 1 && (
        <div className="lens-mine" role="group" aria-label={w.yourChoice}>
          <span className="small muted">{w.yourChoice}</span>
          {mine.map((c) => (
            <button key={c} type="button" className="person-chip active" style={groupThemeStyle(c)} aria-label={w.takeOff(cultureName(c, lang))} onClick={() => setLens(takenOff(c))}>
              {cultureName(c, lang)} <span aria-hidden="true">✕</span>
            </button>
          ))}
          {/* The choice is never empty, so clearing many leaves one: Thai for a Thai reader who has it, else the first ticked. */}
          {mine.length > 2 && (
            <button type="button" className="link" onClick={() => setLens(`culture:${kept}`)}>
              {w.keepOnly(cultureName(kept, lang))}
            </button>
          )}
        </div>
      )}
      {REGIONS.map((r) => ({ r, cultures: regionCultures(r.id) }))
        .filter((x) => x.cultures.length)
        .map(({ r, cultures }) => (
          <Region key={r.id} id={r.id} name={tr(r.name, lang)} cultures={cultures} lang={lang} />
        ))}
      <CustomsOnly lang={lang} />
      <ShortRow lang={lang} onLeave={onLeave} />
      <CombineRow lang={lang} />
    </div>
  )

  /** The choice without a culture, whether all or only some of its arts are in it. */
  function takenOff(c: CultureId) {
    const whole = wholeCultures(lens).includes(c)
    return toggled(whole ? lens : toggled(lens, `culture:${c}`), `culture:${c}`)
  }
}

/** The panel over the page: a bar that stays in view with the choice and Done, then the choices. */
export function LensPanel({ lang, onClose }: { lang: Lang; onClose: () => void }): ReactNode {
  const w = pick(LENS_WORDS, lang)
  const { lens } = useLens()
  const main = useMain()
  const panel = useDialog(true, onClose)
  return (
    <>
      <div className="lens-backdrop" onClick={onClose} />
      <div ref={panel} className="lens-panel card" role="dialog" aria-modal="true" tabIndex={-1} aria-label={w.whatToSee}>
        <div className="lens-bar">
          <div>
            <h3>{w.whatToSee}</h3>
            <p className="small" role="status">
              {w.chosenNow(isNew() ? mainLensLabel(lens, main.culture, lang) : lensLabel(lens, lang), lensArts(lens).length)}
            </p>
          </div>
          <button type="button" className="btn lens-done" onClick={onClose}>
            {w.done}
          </button>
        </div>
        <div className="lens-scroll">
          {!isNew() && <p className="small muted">{w.panelHelp}</p>}
          <LensChoices lang={lang} onLeave={onClose} />
        </div>
      </div>
    </>
  )
}
