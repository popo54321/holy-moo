// What stands chosen in "By province", kept while a place is open, and a region another part of the page asks for.
import type { Region } from '../../sections/pray/provinces.ts'

export const chosenArea: { region: Region | null; province: string | null } = { region: null, province: null }
export function askArea(region: Region | null, province: string | null): void {
  chosenArea.region = region
  chosenArea.province = province
}
