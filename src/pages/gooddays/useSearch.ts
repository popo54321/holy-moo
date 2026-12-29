// What Good days searches for, all but the arts, the hours and the second person (src/pages/ask/goodDaysSearch.ts keeps it).
import type { SortBy, When } from '../../calendar/gooddays/choices.ts'
import type { Place } from '../../chart/engine/places.ts'
import type { TimesChoice } from './timesPlace.ts'

export interface Search {
  purposeId: string
  /** The first day, "2027-01-20", or '' while the box holds no whole date. */
  from: string
  /** Kept as typed text, so the box can be emptied and retyped (a number turned an empty box into 0). */
  daysText: string
  when: When
  sortBy: SortBy
  /** Whose hours, and the town found with the place search. */
  placeChoice: TimesChoice
  town: Place | null
  /** Waking hours only. */
  daytime: boolean
  useChart: boolean
}
