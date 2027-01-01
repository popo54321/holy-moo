// The choices of "What to see" (J16), as a list that folds by region of the world (J99): everything,
// what is chosen now, then one row per region with its cultures inside. A region is only a heading for
// finding things: what is saved is cultures and arts (lens.ts), never a region.
import type { ReactNode } from 'react'
import { pick, type Lang } from '../../i18n/lang.ts'
import { useDialog } from '../../core/ui/sheet/useDialog.ts'
import { lensArts, useLens } from './lens.ts'
import { mainLensLabel } from './lensLabel.ts'
import { LENS_WORDS } from './words.ts'
import { useMain } from '../main/main.ts'
import SeeChoices from './SeeChoices.tsx'
import './lens.css'

/** The choices themselves: in the panel, and on the Settings page. */
export function LensChoices(props: { lang: Lang; /** A row that opens a page was tapped. */ onLeave?: () => void }) {
  return <SeeChoices {...props} />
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
              {w.chosenNow(mainLensLabel(lens, main.culture, lang), lensArts(lens).length)}
            </p>
          </div>
          <button type="button" className="btn lens-done" onClick={onClose}>
            {w.done}
          </button>
        </div>
        <div className="lens-scroll">
          <LensChoices lang={lang} onLeave={onClose} />
        </div>
      </div>
    </>
  )
}
