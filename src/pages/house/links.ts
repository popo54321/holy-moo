// Where the Lucky home page sends people: its own list of homes, each with its house chart, and
// Good days, opened on a purpose.
import { askGoodDays } from '../gooddays/handoff.ts'
import { askTab } from '../../shared/main/tabMemory.ts'
import { todayIso } from '../../core/time/index.ts'

/** Opens Lucky home on "My homes", where the house charts are. */
export function openHouseChart(go: (tab: string) => void): void {
  askTab('house', 'homes')
  go('house')
}

/** Opens Good days on a purpose (an id from calendar/purposes.ts), searching the next 30 days. */
export function openGoodDay(go: (tab: string) => void, purpose: string): void {
  askGoodDays({ purpose, from: todayIso(), days: 30 })
  go('gooddays')
}
