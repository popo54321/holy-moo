// The list pages' shared parts in the new version: a small top, a search whose results come up under the box,
// topics that start with the ones used most, and lists that start short. Shelf.tsx draws these in place of its own.
import { useState, type ReactNode } from 'react'
import { useLayout } from '../../app/layout.ts'
import { useWords } from '../../core/text/t.ts'
import { Cow, type CowPose } from '../../mascot/Cow.tsx'
import { lastOpened } from '../../pages/shelf/lastOpened.ts'
import { ShortList } from '../ShortList.tsx'
import { SHELF_NEW_WORDS } from './words.ts'
import './shelf.css'

/** The cow and the title on one line; what the page holds is a tap away. `notice` stays in view: here, or under the list (ShelfNotice). */
export function SmallTop({ pose, cowAlt, title, children, notice }: { pose: CowPose; cowAlt: string; title: string; children: ReactNode; notice?: string }) {
  const w = useWords(SHELF_NEW_WORDS)
  const [open, setOpen] = useState(false)
  return (
    <section className="shelf-intro shelf-top card">
      <Cow pose={pose} size={48} title={cowAlt} className="shelf-cow" />
      <h2>{title}</h2>
      <button type="button" className="link shelf-top-more" aria-expanded={open} data-no-ask onClick={() => setOpen(!open)}>
        {open ? w.hide : w.about}
      </button>
      {open && <div className="shelf-top-text">{children}</div>}
      {notice && <p className="shelf-notice small">{notice}</p>}
    </section>
  )
}

/** The page's notice under its list. */
export const ShelfNotice = ({ children }: { children: ReactNode }) => <p className="shelf-notice small shelf-notice-end">{children}</p>

interface Option<T extends string> {
  id: T
  icon?: string
  label: string
  count: number
  countLabel: string
}
/** The topics as a small grid: "All" and the first `most` on a phone, and a button for the rest. A computer has room for every one. */
export function TopicGrid<T extends string>({ id, title, all, options, value, onChange, most = 4 }: { id: string; title: string; all?: string; options: readonly Option<T>[]; value: T | null; onChange: (v: T | null) => void; most?: number }) {
  const w = useWords(SHELF_NEW_WORDS)
  const [open, setOpen] = useState(false)
  const wide = useLayout() === 'computer'
  const short = !wide && !open && options.length > most + 1
  const first = options.slice(0, most)
  // A topic chosen from the rest stays in view when the row closes.
  const chosen = options.find((o) => o.id === value)
  const shown = short ? (chosen && !first.includes(chosen) ? [...first.slice(0, -1), chosen] : first) : options
  return (
    <section className="shelf-topics-box topic-grid-box" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      <div className="topic-grid" role="group" aria-labelledby={id}>
        {all && (
          <button type="button" className={`shelf-topic shelf-topic-all${value === null ? ' active' : ''}`} aria-pressed={value === null} onClick={() => onChange(null)}>
            <span className="shelf-topic-name">{all}</span>
          </button>
        )}
        {shown.map((o) => (
          <button key={o.id} type="button" className={`shelf-topic${o.icon ? '' : ' plain'}${value === o.id ? ' active' : ''}`} aria-pressed={value === o.id} disabled={!o.count} onClick={() => onChange(value === o.id && all ? null : o.id)}>
            {o.icon && (
              <span className="shelf-topic-icon" aria-hidden="true">
                {o.icon}
              </span>
            )}
            <span className="shelf-topic-name">{o.label}</span>
            <span className="shelf-topic-count small">{o.countLabel}</span>
          </button>
        ))}
        {!wide && options.length > most + 1 && (
          <button type="button" className="shelf-topic topic-more" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="shelf-topic-name">{open ? w.fewer : w.more(options.length - shown.length)}</span>
          </button>
        )}
      </div>
    </section>
  )
}

/** A list that starts short, but long enough to hold the entry somebody just came back from. */
export function ShortShelf<T extends { id: string }>({ items, resetKey, first, children }: { items: readonly T[]; resetKey: string; first?: number; children: (shown: readonly T[]) => ReactNode }) {
  const wide = useLayout() === 'computer'
  const [back] = useState(lastOpened)
  const usual = first ?? (wide ? 12 : 5)
  const at = back === null ? -1 : items.findIndex((x) => x.id === back)
  return (
    <ShortList items={items} first={Math.max(usual, at + 1)} resetKey={resetKey}>
      {children}
    </ShortList>
  )
}
