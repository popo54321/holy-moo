// "My day": the first tab of the one page for today. The answer in front is short: how the day is,
// money, work and love, the colours to wear, the good hours and the next holy day. The other traditions' answers are
// one row, and everything else today's card told is in one fold under it. Every fact comes from the same
// places as today's card (pages/today/), so nothing here can say something else.
import { useState } from 'react'
import type { ArtId } from '../../arts/ids.ts'
import { noneHas } from '../../arts/registry.ts'
import { addDays, isoOf, todayAt } from '../../core/time/index.ts'
import { useLang } from '../../i18n/lang.ts'
import '../../lucky/lucky.css'
import { usePerson } from '../../people/usePerson.ts'
import NoSlot from '../../shared/lens/NoSlot.tsx'
import { useLens } from '../../shared/lens/lens.ts'
import { useTradition } from '../../shared/tradition.ts'
import { placeOfSaved } from './dayAnswer.ts'
import { artShown } from './dayCard.ts'
import { load } from './dayParts.ts'
import DayTabs, { type DayView } from './DayTabs.tsx'
import WeekView from './WeekView.tsx'
import { useClock } from './useClock.ts'
import './yourday.css'
import { useMain } from '../../shared/main/main.ts'
import '../../shared/day.css'
import { DayCard } from './DayCard.tsx'

const EVENING = 18

export default function MyDay({ onView, go }: { onView?: (view: DayView) => void; go: (tab: string) => void }) {
  const [view, setDay] = useState<DayView>('today')
  const setView = (v: DayView) => {
    setDay(v)
    onView?.(v)
  }
  const who = usePerson()
  const [lang] = useLang()
  const lens = useLens()
  const main = useMain()
  const [own] = useTradition()
  const clock = useClock()
  const [saved] = useState(load)
  // Another tradition looked at for a moment. The main one is back at the next visit.
  const [looking, setLooking] = useState<ArtId | null>(null)
  const now = todayAt(placeOfSaved(saved, who).timeZone, clock)
  if (noneHas(lens.arts, 'goodDays')) return <NoSlot arts={lens.arts} slot="goodDays" lang={lang} />
  const mainArt = (names: readonly ArtId[]): ArtId => main.artOf(names) ?? artShown(names, lens.arts, lang, null)
  const artOf = (names: readonly ArtId[]): ArtId => (looking && names.includes(looking) ? looking : mainArt(names))
  const ask = { saved, who, lens, own, lang }
  const tomorrow = view === 'tomorrow'
  return (
    <>
      <DayTabs view={view} setView={setView} />
      {view === 'week' ? (
        <WeekView from={now.iso} ask={{ ...ask, art: artOf }} />
      ) : (
        <DayCard
          key={view}
          ask={{ ...ask, iso: tomorrow ? isoOf(addDays(now.date, 1)) : now.iso }}
          when={view}
          minute={tomorrow ? -1 : (now.minute ?? -1)}
          clock={clock}
          artOf={artOf}
          mainArt={mainArt}
          look={setLooking}
          go={go}
          seeTomorrow={!tomorrow && clock.getHours() >= EVENING ? () => setView('tomorrow') : undefined}
        />
      )}
    </>
  )
}
