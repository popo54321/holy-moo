// A long list that starts short, with one button for more and one for all.
import { useState, type ReactNode } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import './parts.css'

const WORDS = {
  en: { more: (n: number) => `Show ${n} more`, all: (n: number) => `Show all ${n}`, less: 'Show fewer' },
  th: { more: (n: number) => `ดูเพิ่มอีก ${n} รายการ`, all: (n: number) => `ดูทั้งหมด ${n} รายการ`, less: 'ย่อรายการ' },
}

/** `resetKey`: a new search or filter starts the list short again. Below `first` + 3 items the whole list shows. */
export function ShortList<T>({ items, first = 8, step = 12, resetKey = '', children }: { items: readonly T[]; first?: number; step?: number; resetKey?: string; children: (shown: readonly T[]) => ReactNode }) {
  const [lang] = useLang()
  const w = pick(WORDS, lang)
  const [state, setState] = useState({ key: resetKey, n: first })
  const n = state.key === resetKey ? state.n : first
  const set = (next: number) => setState({ key: resetKey, n: next })
  const whole = items.length <= first + 3
  const left = items.length - n
  return (
    <>
      {children(whole ? items : items.slice(0, n))}
      {!whole && (
        <div className="mp-more btn-row" data-no-ask>
          {left > 0 && (
            <button type="button" className="btn secondary" onClick={() => set(Math.min(items.length, n + step))}>
              {w.more(Math.min(step, left))}
            </button>
          )}
          {left > step && (
            <button type="button" className="btn secondary" onClick={() => set(items.length)}>
              {w.all(items.length)}
            </button>
          )}
          {left <= 0 && (
            <button type="button" className="btn secondary" onClick={() => set(first)}>
              {w.less}
            </button>
          )}
        </div>
      )}
    </>
  )
}
