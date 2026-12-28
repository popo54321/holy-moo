// Under the birth time, for someone who doesn't know it (prototype): day or night for a Wednesday, and a rough
// part of the day for anyone. WednesdayCard.tsx asks the first of them on My day.
import { guessedTime, type FormState } from '../../chart/formState.ts'
import { useWords } from '../../core/text/t.ts'
import { Mark } from '../Mark.tsx'
import { canGuess, DAY, isNight, isWednesday, needsNight, nightUnknown, ROUGH, withGuess, type Rough } from './night.ts'
import { DAY_WORDS } from './words.ts'
import './day.css'

export function NightButtons({ value: f, onChange }: { value: FormState; onChange: (f: FormState) => void }) {
  const w = useWords(DAY_WORDS)
  const guess = guessedTime(f)
  return (
    <div className="day-chips" role="group" aria-label={w.wedTitle('')}>
      <button type="button" className={`person-chip${guess && !isNight(guess) ? ' active' : ''}`} aria-pressed={!!guess && !isNight(guess)} onClick={() => onChange(withGuess(f, DAY))}>
        {w.wedDay}
      </button>
      <button type="button" className={`person-chip${guess && isNight(guess) ? ' active' : ''}`} aria-pressed={!!guess && isNight(guess)} onClick={() => onChange(withGuess(f, ROUGH.night))}>
        {w.wedNight}
      </button>
      <button type="button" className="person-chip" onClick={() => onChange(nightUnknown(guess ? { ...f, time: '', timeUnknown: true } : f))}>
        {w.notSureShort}
      </button>
    </div>
  )
}

/** On a birth form, right under the time. */
export default function RoughTime({ value: f, onChange }: { value: FormState; onChange: (f: FormState) => void }) {
  const w = useWords(DAY_WORDS)
  if (!f.date || !canGuess(f)) return null
  const guess = guessedTime(f)
  return (
    <div className="day-rough">
      {isWednesday(f) && (needsNight(f) || guess) && (
        <div className="day-ask">
          <p>
            <b>{w.wedTitle('')}</b> <Mark kind="new" />
          </p>
          <NightButtons value={f} onChange={onChange} />
          <p className="small">
            {w.wedWhy} {w.wedEarly}
          </p>
        </div>
      )}
      <div className="day-ask">
        <p>
          <b>{w.roughTitle}</b> <Mark kind="new" />
        </p>
        <div className="day-chips four" role="group" aria-label={w.roughTitle}>
          {(Object.keys(ROUGH) as Rough[]).map((k) => (
            <button key={k} type="button" className={`person-chip${guess === ROUGH[k] ? ' active' : ''}`} aria-pressed={guess === ROUGH[k]} onClick={() => onChange(guess === ROUGH[k] ? { ...f, time: '', timeUnknown: true } : withGuess(f, ROUGH[k]))}>
              {w.rough[k]}
            </button>
          ))}
        </div>
        <p className="small" role="status">
          {guess ? w.roughSet(guess) : w.roughHow}
        </p>
      </div>
    </div>
  )
}
