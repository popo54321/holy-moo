// Tabs inside one page, each with one job. The page remembers the open one for this visit, and an address
// or another page can ask for one (askTab). Every tab's page part is drawn when it is first opened.
import { useEffect, useState, type ReactNode } from 'react'
import { Mark } from './Mark.tsx'
import { asked, last } from './tabMemory.ts'
import './proto.css'

export interface PageTab {
  id: string
  label: string
  icon?: string
  /** Shows the "new" label beside the tab's name. */
  isNew?: boolean
  body: () => ReactNode
}

export function PageTabs({ page, label, tabs, start }: { page: string; /** What the row of tabs is, for a screen reader. */ label: string; tabs: readonly (PageTab | false | null | undefined)[]; start?: string }) {
  const list = tabs.filter((t): t is PageTab => !!t)
  const [open, setOpen] = useState(() => asked.get(page) ?? start ?? last.get(page) ?? list[0].id)
  useEffect(() => void asked.delete(page), [page])
  const now = list.find((t) => t.id === open) ?? list[0]
  const pickTab = (id: string) => {
    last.set(page, id)
    setOpen(id)
  }
  return (
    <>
      <div className="proto-tabs" role="tablist" aria-label={label} data-no-ask>
        {list.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${page}-${t.id}`}
            aria-selected={t.id === now.id}
            aria-controls={`panel-${page}`}
            tabIndex={t.id === now.id ? 0 : -1}
            onClick={() => pickTab(t.id)}
            onKeyDown={(e) => {
              const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
              if (!step) return
              const to = list[(list.indexOf(now) + step + list.length) % list.length]
              pickTab(to.id)
              document.getElementById(`tab-${page}-${to.id}`)?.focus()
            }}
          >
            {t.icon && <span aria-hidden="true">{t.icon} </span>}
            {t.label}
            {t.isNew && <Mark kind="new" />}
          </button>
        ))}
      </div>
      <div id={`panel-${page}`} role="tabpanel" aria-labelledby={`tab-${page}-${now.id}`} className="proto-panel" key={now.id}>
        {now.body()}
      </div>
    </>
  )
}
