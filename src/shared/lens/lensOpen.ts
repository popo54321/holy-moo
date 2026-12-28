// Whether the "What to see" panel is open. The first-launch question and the prototype's card about the main
// tradition open the header's panel too: the page under it starts afresh at the first tick, so a panel of its own
// would close there.
import { createStore } from '../../core/store/createStore.ts'

let isOpen = false
let picking = false
export const lensPanel = createStore(() => isOpen)
/** `pickMain`: with the list for changing the main tradition open. */
export const openLensPanel = (pickMain = false): void => {
  picking = pickMain
  isOpen = true
  lensPanel.notify()
}
export const setLensPanel = (open: boolean): void => {
  if (!open) picking = false
  isOpen = open
  lensPanel.notify()
}
export const isPickingMain = (): boolean => picking
