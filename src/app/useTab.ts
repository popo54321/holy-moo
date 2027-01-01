// Which tab is open, and how the address, the browser's Back and Forward, and Android's back button move
// between them. Each history entry holds how many screens deep it is and how many panels are open over the
// page (src/core/ui/back.ts).
import { useEffect, useRef, useState } from 'react'
import { backStep, closeNewestPanel, depthOf, depthState, matchPanels, openPanels, panelsIn, panelsMoved } from '../core/ui/back.ts'
import { isNative } from '../core/device/native.ts'
import { forgetAdding } from '../people/adding.ts'
import { HOME, TABS, tabOf } from './tabs.ts'

const fromHash = () => tabOf(location.hash).id

/** `moved` and `focusPage` must stay the same function from one drawing to the next (useCallback). */
interface Options {
  /** Nobody is saved yet: the welcome screen stands in for every page. */
  locked: boolean
  /** Another page has opened. */
  moved: () => void
  /** Puts the focus on the page, when the welcome screen gives way to it or comes back. */
  focusPage: () => void
}

/** The open tab's id, and `choose`, which opens another by its id (an unknown id does nothing). */
export function useTab({ locked, moved, focusPage }: Options): { tab: string; choose: (id: string) => void } {
  const [tab, setTab] = useState<string>(fromHash)
  // How many screens deep this visit is, kept in each history entry (src/core/ui/back.ts).
  const depth = useRef(0)
  const tabNow = useRef(tab)
  useEffect(() => {
    tabNow.current = tab
    // The blank form for one more person belongs to this visit of Birth details.
    if (tab !== 'people') forgetAdding()
  }, [tab])
  useEffect(() => {
    const known = depthOf(history.state)
    if (known === null) history.replaceState(depthState(0), '')
    depth.current = known ?? 0
    // The page was loaded again on a panel's entry: the panel is gone.
    matchPanels()
    // The browser's Back and Forward buttons, and links such as <a href="#today">.
    const onMove = () => {
      const n = depthOf(history.state)
      if (n === null) {
        // A plain link added this entry: number it as one more screen.
        depth.current += 1
        history.replaceState(depthState(depth.current), '')
      } else depth.current = n
      panelsMoved()
      const next = fromHash()
      if (next !== tabNow.current) {
        tabNow.current = next
        setTab(next)
        moved()
        window.scrollTo({ top: 0 })
      }
    }
    window.addEventListener('popstate', onMove)
    window.addEventListener('hashchange', onMove)
    return () => {
      window.removeEventListener('popstate', onMove)
      window.removeEventListener('hashchange', onMove)
    }
  }, [moved])
  const choose = (id: string) => {
    if (!TABS.some((t) => t.id === id)) return
    if (id !== tabNow.current) {
      depth.current += 1
      // From an open panel, the new screen takes the place of the panel's entry.
      history[panelsIn(history.state) ? 'replaceState' : 'pushState'](depthState(depth.current), '', `#${id}`)
      tabNow.current = id
      setTab(id)
      moved()
    }
    window.scrollTo({ top: 0 })
  }
  const wasLocked = useRef(locked)
  useEffect(() => {
    if (wasLocked.current === locked) return
    wasLocked.current = locked
    // The last person has been removed: whoever comes next starts at Home, not on the page left behind.
    if (locked) {
      history.replaceState(depthState(depth.current), '', `#${HOME}`)
      window.dispatchEvent(new Event('hashchange'))
    }
    window.scrollTo({ top: 0 })
    focusPage()
  }, [locked, focusPage])
  // Android's back button: close a panel, go back a screen, then the home page, then close the app.
  const back = useRef(() => {})
  useEffect(() => {
    back.current = () => {
      const step = backStep({ panels: openPanels(), depth: locked ? 0 : depth.current, tab: locked ? HOME : tabNow.current, home: HOME })
      if (step === 'close') closeNewestPanel()
      else if (step === 'back') history.back()
      else if (step === 'home') {
        history.replaceState(depthState(depth.current), '', `#${HOME}`)
        tabNow.current = HOME
        setTab(HOME)
        window.scrollTo({ top: 0 })
      } else void import('@capacitor/app').then(({ App: NativeApp }) => NativeApp.exitApp())
    }
  })
  useEffect(() => {
    if (!isNative()) return
    let off: (() => void) | null = null
    let gone = false
    void import('@capacitor/app').then(async ({ App: NativeApp }) => {
      const handle = await NativeApp.addListener('backButton', () => back.current())
      if (gone) void handle.remove()
      else off = () => void handle.remove()
    })
    return () => {
      gone = true
      off?.()
    }
  }, [])
  return { tab, choose }
}
