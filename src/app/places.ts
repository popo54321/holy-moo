// The five places of the bottom bar (ROADMAP J17) and which tabs sit in each. The tabs
// themselves and their addresses (#today, #read, #chart…) are unchanged; a place only
// groups them. Today (Home and the day hour by hour), Me (Readings and Year ahead), Calendar (the calendars, Good
// days and the month's Thai good days), Together (Compatibility) and More (everything else).
import type { AppWords } from './words.types.ts'

type PlaceId = 'today' | 'me' | 'calendar' | 'together' | 'more'

export interface Place {
  id: PlaceId
  /** The icon above the label. Decoration only. */
  icon: string
  /** The label's key in the shell's words. */
  label: keyof AppWords
  /** Its tabs; the first is where the bar's button goes. With more than one, the page shows them as tabs at the top. */
  tabs: readonly string[]
}

/** Every tab that sits under More, in the order the More page lists them. */
export const MORE_ORDER: readonly string[] = ['ask', 'short', 'charms', 'pray', 'chants', 'vows', 'chong', 'birthday', 'moves', 'dreams', 'signs', 'house', 'compass', 'festivals', 'names', 'reminders', 'wallpaper', 'learn', 'people', 'export', 'settings']

/** The buttons of the bar. Home and Today are one page, so both light up Today, and its button opens #home. */
export const PLACES: readonly Place[] = [
  { id: 'today', icon: '☀️', label: 'placeToday', tabs: ['home', 'today'] },
  { id: 'me', icon: '📜', label: 'placeMe', tabs: ['read', 'year'] },
  { id: 'calendar', icon: '📅', label: 'placeCalendar', tabs: ['calendar', 'gooddays', 'monthdays'] },
  { id: 'together', icon: '🤝', label: 'placeTogether', tabs: ['match'] },
  { id: 'more', icon: '☰', label: 'placeMore', tabs: ['more', ...MORE_ORDER] },
]

/** The labels of the tabs at the top of a place with more than one tab. Readings and Year ahead keep their own tab names. */
export const SUB_LABELS: Readonly<Record<string, keyof AppWords>> = { calendar: 'subCalendar', gooddays: 'subGoodDays', monthdays: 'subMonthDays' }

/** The place a tab sits in. A tab no place names (a new section's) goes under More. */
export function placeOf(tab: string): Place {
  return PLACES.find((p) => p.tabs.includes(tab)) ?? PLACES[PLACES.length - 1]
}

/** The tabs the More page lists, from the ids given: those under More, in MORE_ORDER, then any others (new sections) in the order given. */
export function moreTabs(ids: readonly string[]): string[] {
  const under = ids.filter((id) => id !== 'more' && placeOf(id).id === 'more')
  const rank = (id: string) => {
    const i = MORE_ORDER.indexOf(id)
    return i < 0 ? MORE_ORDER.length : i
  }
  return under.map((id, i) => ({ id, i })).sort((a, b) => rank(a.id) - rank(b.id) || a.i - b.i).map((x) => x.id)
}
