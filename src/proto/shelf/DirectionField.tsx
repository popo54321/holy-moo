// A compass direction picked by its name, with the degrees as an extra for somebody who has measured them (Mei's
// mother-in-law knows "south-east", not 135). A name alone stands for the middle of that direction.
import { useEffect, useId, useRef } from 'react'
import { useWords } from '../../core/text/t.ts'
import { SHELF_NEW_WORDS } from './words.ts'
import './shelf.css'

const norm = (n: number) => ((n % 360) + 360) % 360
const sideAt = (deg: number) => Math.floor(norm(deg + 22.5) / 45)

/** `value` undefined: nothing picked yet. `unknown`: the reader may leave it out. */
export function DirectionField({ label, help, value, onChange, unknown, missing }: { label: string; help?: string; value: number | undefined; onChange: (deg: number | undefined) => void; unknown?: boolean; /** Said under the field when it has to be picked first. */ missing?: string }) {
  const w = useWords(SHELF_NEW_WORDS).sides
  const id = useId()
  const box = useRef<HTMLSelectElement>(null)
  // Saving without it brings the reader back to it.
  useEffect(() => {
    if (missing) box.current?.focus()
  }, [missing])
  return (
    <div className="direction-field">
      <label htmlFor={id}>{label}</label>
      <div className="direction-row">
        <select ref={box} id={id} aria-invalid={missing ? true : undefined} value={value === undefined ? '' : sideAt(value)} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value) * 45)}>
          <option value="">{unknown ? w.unknown : w.pick}</option>
          {w.names.map((n, i) => (
            <option key={n} value={i}>
              {n}
            </option>
          ))}
        </select>
        <label className="direction-deg small">
          {w.degrees}
          <input
            type="text"
            inputMode="decimal"
            value={value === undefined ? '' : String(Math.round(value * 10) / 10)}
            onChange={(e) => {
              const t = e.target.value.replace(/[^\d.]/g, '').slice(0, 5)
              onChange(t === '' || !Number.isFinite(Number(t)) ? undefined : Math.min(Number(t), 359.9))
            }}
          />
        </label>
      </div>
      {missing && (
        <p className="small" role="alert">
          <strong>{missing}</strong>
        </p>
      )}
      <p className="small muted">{help ?? w.note}</p>
    </div>
  )
}
