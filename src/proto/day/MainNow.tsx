// Said once on My day (prototype), to someone who already had several traditions and never picked a main one: which
// one answers first now, and that the others are all still there.
import { useWords } from '../../core/text/t.ts'
import { useLens } from '../../shared/lens/lens.ts'
import { openLensPanel } from '../../shared/lens/lensOpen.ts'
import { mainSeen, setKeepOpen, setMain, useMain } from '../main.ts'
import { Mark } from '../Mark.tsx'
import { DAY_WORDS } from './words.ts'

export default function MainNow() {
  const w = useWords(DAY_WORDS)
  const main = useMain()
  const { chosen, combined } = useLens()
  if (main.known || !main.others.length || !chosen || combined) return null
  return (
    <section className="card day-main-now" aria-labelledby="main-now">
      <h3 id="main-now">
        {w.mainNow(main.name)} <Mark kind="new" />
      </h3>
      <p>{w.mainNowHow}</p>
      <div className="day-buttons">
        <button type="button" className="btn" onClick={() => setMain(main.culture)}>
          {w.ok}
        </button>
        <button type="button" className="btn secondary" onClick={() => (mainSeen(), openLensPanel(true))}>
          {w.changeMain}
        </button>
        <button type="button" className="btn secondary" onClick={() => (setMain(main.culture), setKeepOpen(true))}>
          {w.keepOpen}
        </button>
      </div>
    </section>
  )
}
