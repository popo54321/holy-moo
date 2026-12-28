// Which good hours My day tells (prototype): only what is still to come, daytime before the middle of the
// night, and no scrap of a few minutes while a longer stretch is left.
import { wakingSlots, type TimeSlot } from '../../calendar/gooddays/types.ts'

/** A stretch shorter than this is left out when there is a longer one. */
const LEAST = 30

export function hoursToCome(good: readonly TimeSlot[], minute: number): { slot: TimeSlot; now: boolean }[] {
  const left = good.filter((s) => s.to > minute)
  const up = wakingSlots([...left]).filter((s) => s.to > minute)
  const from = up.length ? up : left
  const room = (s: TimeSlot) => s.to - Math.max(s.from, minute)
  const long = from.filter((s) => room(s) >= LEAST)
  return (long.length ? long : from).slice(0, 2).map((slot) => ({ slot, now: slot.from <= minute }))
}
