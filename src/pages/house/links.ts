// Where the Lucky home page sends people: the Flying Stars house chart (on
// Readings) and Good days, opened on a purpose.
import { getLensState, lensArts, setLens, withArt } from '../../shared/lens/lens.ts'
import { groupOfArt } from '../../systems/groups.ts'
import { askReading } from '../readings/handoff.ts'
import { askGoodDays } from '../gooddays/handoff.ts'
import { isNew } from '../../proto/proto.ts'
import { askTab } from '../../proto/tabMemory.ts'
import { todayIso } from '../../core/time/index.ts'

/** In the prototype's new version the homes list stands on the Lucky home page itself, so that is where this goes.
 * Opens Readings with the house chart open. Readings shows only what is in "What to see", so feng shui joins it first. */
export function openHouseChart(go: (tab: string) => void): void {
  if (isNew()) {
    askTab('house', 'homes')
    return go('house')
  }
  const { lens } = getLensState()
  if (!lensArts(lens).includes('flyingstars')) setLens(withArt(lens, 'flyingstars'))
  askReading({ culture: groupOfArt('flyingstars'), art: 'flyingstars' })
  go('read')
}

/** Opens Good days on a purpose (an id from calendar/purposes.ts), searching the next 30 days. */
export function openGoodDay(go: (tab: string) => void, purpose: string): void {
  askGoodDays({ purpose, from: todayIso(), days: 30 })
  go('gooddays')
}
