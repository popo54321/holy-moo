// One "Copy to ask an AI" button at the foot of a page, in place of one on nearly every card (all six testers).
// The app's frame draws <AskPageFoot /> once, after the page; until it does, the first part of the page puts the
// button there itself (AskNew.tsx), so it works either way.
import { useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useWords } from '../../core/text/index.ts'
import { Mark } from '../Mark.tsx'
import { isNew } from '../proto.ts'
import { addFoot, inPageOrder, useAsk, type AskEntry } from './askStore.ts'
import { AskPanel } from './AskPanel.tsx'
import { ASK_FOOT_WORDS } from './askWords.ts'
import '../../shared/askai/askai.css'
import './shelf.css'

/** `panel`: the button of one panel over the page, for the parts in it. */
export function FootButton({ panel = null }: { panel?: Element | null }) {
  const w = useWords(ASK_FOOT_WORDS)
  const entries = useAsk().entries.filter((e) => e.panel === panel)
  const [open, setOpen] = useState<AskEntry[] | null>(null)
  if (!entries.length) return null
  const press = () => {
    const parts = inPageOrder(entries)
    if (parts.length) setOpen(parts)
  }
  return (
    <div className="ask-foot" data-no-ask>
      <button type="button" className="ask-ai-btn" onClick={press}>
        <span aria-hidden="true">📋</span> {w.button}
      </button>
      <Mark kind="moved">{w.from}</Mark>
      {open && createPortal(<AskPanel entries={open} onClose={() => setOpen(null)} />, document.body)}
    </div>
  )
}

function Foot() {
  useLayoutEffect(addFoot, [])
  return <FootButton />
}
export const AskPageFoot = () => (isNew() ? <Foot /> : null)
