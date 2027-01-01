// The icon and the first date of a festival, for the list and for the festival's own page.
import { datesOf, type FestivalDate } from '../../sections/festivals/dates.ts'
import type { Festival } from '../../sections/festivals/types.ts'
import type { OriginId } from '../../systems/regions.ts'

/** A picture for each of the first six; any other people gets the plain one. */
const CULTURE_ICON: Partial<Record<OriginId, string>> = { thai: '🪷', chinese: '🏮', indian: '🪔', japanese: '⛩️', korean: '🥮', western: '🕯️' }

export const iconOf = (id: OriginId): string => CULTURE_ICON[id] ?? '🎉'

/** The first time a festival comes in a year, or null. */
export const firstDate = (f: Festival, year: number): FestivalDate | null => datesOf(f, year)[0] ?? null
