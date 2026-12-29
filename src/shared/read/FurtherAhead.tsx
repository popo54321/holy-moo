// The way to the planet moves and the life periods, from the pages where somebody asks "is this the right time?".
// Two testers found both pages by accident.
import { pick, useLang } from '../../i18n/lang.ts'
import { askLifePeriods } from './readMemory.ts'
import { READ_WORDS } from './words.ts'
import './read.css'

export function FurtherAhead({ onPeriods, clash }: { /** On Readings itself: opens the tab in place. */ onPeriods?: () => void; /** The clash-year page too, with its own words. */ clash?: { text: string; button: string } }) {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  return (
    <section className="card mp-further" data-no-ask>
      <h3>
        {w.bigTitle}
      </h3>
      <p className="small">
        {w.bigText} {clash?.text}
      </p>
      <div className="mp-two">
        {clash && (
          <a className="btn secondary" href="#chong">
            {clash.button}
          </a>
        )}
        <a className="btn secondary" href="#moves">
          {w.toMoves}
        </a>
        {onPeriods ? (
          <button type="button" className="btn secondary" onClick={onPeriods}>
            {w.toPeriods}
          </button>
        ) : (
          <a className="btn secondary" href="#read" onClick={askLifePeriods}>
            {w.toPeriods}
          </a>
        )}
      </div>
    </section>
  )
}
