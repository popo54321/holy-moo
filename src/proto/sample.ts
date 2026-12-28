// The made-up people of the prototype. Nobody real: names and birth details are invented.
import { KEYS } from '../core/store/keys.ts'
import { read, remove, write } from '../core/store/storage.ts'
import { getLang } from '../i18n/lang.ts'

const place = (name: string, latitude: number, longitude: number) => ({ name, country: 'Thailand', latitude, longitude, timeZone: 'Asia/Bangkok' })
const person = (id: string, name: string, date: string, time: string, gender: 'male' | 'female', at: ReturnType<typeof place>) => ({
  id,
  updated: '2026-12-28T00:00:00.000Z',
  confirmed: true,
  form: { name, date, time, timeUnknown: !time, place: at, manualZone: '', manualLongitude: '', manualLatitude: '', gender },
})
const BKK = place('Bangkok', 13.75, 100.5)

const PEOPLE = {
  activeId: 'mali',
  meId: 'mali',
  people: [person('mali', 'มะลิ', '1994-06-17', '10:25', 'female', BKK), person('ton', 'ต้น', '1992-02-04', '07:40', 'male', BKK), person('pim', 'พิม', '1998-08-19', '', 'female', BKK)],
}

const clear = () => {
  const keep = { proto: read(KEYS.proto), lang: read(KEYS.lang) }
  for (const k of Object.values(KEYS)) remove(k)
  try {
    localStorage.removeItem('bazi.goodDaysSearch.v1')
  } catch {
    // Storage is blocked: there is nothing to clear.
  }
  if (keep.proto) write(KEYS.proto, keep.proto)
  write(KEYS.lang, keep.lang ?? getLang())
}
const again = () => {
  location.hash = ''
  location.reload()
}

const fill = () => {
  write(KEYS.people, JSON.stringify(PEOPLE))
  write(KEYS.lens, JSON.stringify({ lens: 'mix:thai+chinese+western', combine: false, chosen: true }))
}

/** Before anything is drawn: a first visit to the prototype finds the made-up people. */
export function seedSample(): void {
  if (read(KEYS.proto) || read(KEYS.people)) return
  if (!read(KEYS.lang)) write(KEYS.lang, 'th')
  fill()
}
export function startWithSample(): void {
  clear()
  fill()
  again()
}
/** Nobody saved, as on a first visit: the welcome screen comes up. */
export function startAsNew(): void {
  clear()
  write(KEYS.proto, read(KEYS.proto) ?? JSON.stringify({ v: 'new', marks: true }))
  again()
}
