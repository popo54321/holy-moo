// The first screen's second step (prototype): which tradition answers first, one pick. The list to tick several from
// is one link further on. Nothing is saved until the button. From the study of a reader who was lost among many.
import { useEffect, useRef, useState } from 'react'
import type { CultureId } from '../../arts/ids.ts'
import { focusOn } from '../../core/ui/goTo.ts'
import { useWords } from '../../core/text/t.ts'
import { useLang } from '../../i18n/lang.ts'
import NewApkCard from '../../install/NewApkCard.tsx'
import { WELCOME_WORDS } from '../../pages/welcome/words.ts'
import { EVERYTHING, lensCultures, pickedLens, setLens } from '../../shared/lens/lens.ts'
import { cultureName } from '../../shared/lens/lensLabel.ts'
import { Row } from '../../shared/lens/LensRows.tsx'
import { LENS_WORDS } from '../../shared/lens/words.ts'
import { groupInfo } from '../../systems/groups.ts'
import { setMain } from '../main.ts'
import { Mark } from '../Mark.tsx'
import { DAY_WORDS } from './words.ts'
import './day.css'

export function ChooseMain({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const [lang] = useLang()
  const w = useWords(DAY_WORDS)
  const ww = useWords(WELCOME_WORDS)
  const lw = useWords(LENS_WORDS)
  // Where someone unsure can start: Thai for a Thai reader, who finds it chosen, else Western, which nothing chooses for them.
  const suggested: CultureId = lang === 'th' ? 'thai' : 'western'
  const [main, setPick] = useState<CultureId | null>(lang === 'th' ? 'thai' : null)
  const [several, setSeveral] = useState(false)
  const [extra, setExtra] = useState<'everything' | readonly CultureId[]>([])
  const [sent, setSent] = useState(false)
  const cultures = [suggested, ...lensCultures(EVERYTHING).filter((c) => c !== suggested)]
  const others = extra === 'everything' ? [] : extra
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo({ top: 0 })
    if (heading.current) focusOn(heading.current)
  }, [])
  const row = (c: CultureId, on: boolean, onTap: () => void, note = '') => (
    <li key={c}>
      <Row on={on} onTap={onTap} label={cultureName(c, lang)} native={groupInfo(c).native} note={`${note}${lw.cultureTells[c]}`} culture={c} />
    </li>
  )
  return (
    <div className="welcome">
      <NewApkCard />
      <button type="button" className="link welcome-back" onClick={onBack}>
        <span aria-hidden="true">‹ </span>
        {ww.back}
      </button>
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault()
          setSent(true)
          if (!main) return
          setLens(several && extra === 'everything' ? EVERYTHING : pickedLens([main, ...(several ? others.filter((c) => c !== main) : [])]))
          setMain(main)
          onDone()
        }}
      >
        <h1 ref={heading}>
          {w.whichFirst} <Mark kind="new" />
        </h1>
        <p>{w.whichFirstHow}</p>
        <ul className="welcome-traditions day-one">{cultures.map((c) => row(c, main === c, () => setPick(c), c === suggested ? `${w.notSure} · ` : ''))}</ul>
        <button type="button" className="link day-several" aria-expanded={several} onClick={() => setSeveral(!several)}>
          {several ? w.oneOnly : w.several}
        </button>
        {several && (
          <>
            <p>{w.severalHow}</p>
            <ul className="welcome-traditions">
              {cultures.filter((c) => c !== main).map((c) => row(c, others.includes(c), () => setExtra(others.includes(c) ? others.filter((x) => x !== c) : [...others, c])))}
              <li>
                <Row on={extra === 'everything'} onTap={() => setExtra(extra === 'everything' ? [] : 'everything')} label={lw.everything} note={w.everythingNote} />
              </li>
            </ul>
          </>
        )}
        <div className="welcome-go">
          <p role="alert" className="small">
            {sent && !main ? w.pickOne : ''}
          </p>
          <button type="submit" className="btn">
            {ww.see}
          </button>
        </div>
      </form>
    </div>
  )
}
