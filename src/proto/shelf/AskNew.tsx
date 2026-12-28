// <AskAi> in the new version: it tells the foot of the page about its part and draws nothing here. A panel over the
// page covers that foot, so each panel gets one button of its own, at its end.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FootButton } from './AskFoot.tsx'
import { addAsk, useAsk, type AskEntry, type AskOf } from './askStore.ts'

/** The button where no frame draws one: at the end of a panel, or between the page and the app's last lines. */
function OwnFoot({ panel }: { panel: Element | null }) {
  const [host] = useState(() => document.createElement('div'))
  useLayoutEffect(() => {
    const end = document.querySelector('.app-footer')
    if (panel) (panel.querySelector('.sheet-body') ?? panel).append(host)
    else if (end) end.before(host)
    else document.querySelector('main')?.after(host)
    return () => host.remove()
  }, [host, panel])
  return createPortal(<FootButton panel={panel} />, host)
}

export function AskNew(props: AskOf) {
  const mark = useRef<HTMLSpanElement>(null)
  const now = useRef(props)
  const [mine, setMine] = useState<AskEntry | null>(null)
  const { entries, feet } = useAsk()
  useEffect(() => {
    now.current = props
  })
  useLayoutEffect(() => {
    const at = mark.current!
    const entry: AskEntry = { at, panel: at.closest('[role="dialog"]'), now: () => now.current }
    setMine(entry)
    return addAsk(entry)
  }, [])
  const first = mine && entries.find((e) => e.panel === mine.panel) === mine
  return (
    <>
      <span ref={mark} hidden className="ask-mark" />
      {first && (mine.panel || feet === 0) && <OwnFoot panel={mine.panel} />}
    </>
  )
}
