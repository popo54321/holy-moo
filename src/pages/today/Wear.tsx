// The colours to wear, on My day.
import type { ReactNode } from 'react'
import { useWords } from '../../core/text/t.ts'
import { tr, type Lang } from '../../i18n/lang.ts'
import type { When } from '../../i18n/thatDay.ts'
import { cultureName } from '../../shared/lens/lensLabel.ts'
import { groupOfArt } from '../../systems/groups.ts'
import { colourName, type DayColours } from './colours.ts'
import { MY_DAY_WORDS } from './myDayWords.ts'

/** What to put on, each colour with what it is for, and every colour to leave in the wardrobe. */
export function Wear({ colours: { art, daily, wear, avoid }, when, from, lang, share }: { colours: DayColours; when: When; from: ReactNode; lang: Lang; /** The button for a picture of the day. */ share: ReactNode }) {
  const n = useWords(MY_DAY_WORDS)
  return (
    <div className="day-wear">
      <div className="day-wear-head">
        <h3>
          {when === 'tomorrow' ? n.wearTomorrow : n.wear} {from}
        </h3>
        {share}
      </div>
      <ul>
        {wear.map(({ colour, use }) => (
          <li key={colour.hex + (use?.en ?? '')}>
            <span className="day-spot" style={{ background: colour.hex }} aria-hidden="true" />
            <span>
              <b>{colourName(colour, lang, avoid)}</b>
              {use && <span className="small">{tr(use, lang)}</span>}
            </span>
          </li>
        ))}
      </ul>
      {!daily && <p className="small">{n.lifelong(cultureName(groupOfArt(art), lang))}</p>}
      {avoid.length > 0 && (
        <p className="day-avoid">
          <span aria-hidden="true">🚫</span> {n.avoid}{' '}
          {avoid.map((c) => (
            <span key={c.hex} className="luck-swatch">
              <span className="luck-dot" style={{ background: c.hex }} aria-hidden="true" /> {colourName(c, lang)}
            </span>
          ))}
        </p>
      )}
    </div>
  )
}
