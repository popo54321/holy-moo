// The person's saved homes, and who else could share a bed in them.
import { useEffect, useMemo } from 'react'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { activePerson, isUnfilled, personLabel, usePeople, type PeopleState } from '../../people/people.ts'
import { chartFor } from '../../people/personChart.ts'
import { solarYearMonth } from '../../core/luoshu/index.ts'
import { kuaProfile } from './flyingstars.ts'
import type { BedMate } from './home.types.ts'
import { freshBeds, saveHomes, type Home } from './home.ts'
import { useHomes } from './homes.ts'
import { useLang, type Lang } from '../../i18n/lang.ts'
import './flyingstars.css'

/** The other saved people, each with their direction number, for a bed two people share. */
function bedMates(people: PeopleState, me: string, lang: Lang): BedMate[] {
  return people.people.flatMap((p, i) => {
    const c = p.id === me || isUnfilled(p) ? undefined : chartFor(p.form).chart
    return c ? [{ id: p.id, name: personLabel(p, i, lang), kua: kuaProfile(solarYearMonth(c.utcMillis).year, c.input.gender).kua }] : []
  })
}

/** The person's saved homes, with their beds kept right when a direction number changes. */
export function useMyHomes(kuaOf: ChartResult) {
  const [lang] = useLang()
  const people = usePeople()
  const personId = activePerson(people).id
  const solarYear = useMemo(() => solarYearMonth(kuaOf.utcMillis).year, [kuaOf])
  const gender = kuaOf.input.gender
  const kua = useMemo(() => kuaProfile(solarYear, gender), [solarYear, gender])
  const others = useMemo(() => bedMates(people, personId, lang), [people, personId, lang])
  const stored = useHomes(personId)
  const homes = useMemo(() => freshBeds(stored, others), [stored, others])
  // The reading and the AI export read the saved homes, so a corrected bed is saved too.
  useEffect(() => {
    if (JSON.stringify(homes) !== JSON.stringify(stored)) saveHomes(personId, homes)
  }, [homes, stored, personId])
  return { kua, others, homes, setHomes: (hs: Home[]) => saveHomes(personId, hs) }
}
