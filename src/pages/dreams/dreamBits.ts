// What the list of dreams and a dream's own page share.
import type { Dream, DreamTheme, WorldDream } from '../../sections/dreams/types.ts'

/** The one book of somebody who chose one tradition alone: it answers by itself, and the line that sums up all the books goes with the others. */
export const ownBook = (d: Dream | WorldDream, only: string | null) => ((only === 'thai' || only === 'chinese' || only === 'western') ? d[only] : undefined)

export const THEME_ICON: Record<DreamTheme, string> = { animals: '🐾', people: '👪', danger: '🏃', body: '🦷', travel: '🚗', spirit: '🙏', home: '🏠', nature: '🌊', money: '💰' }
