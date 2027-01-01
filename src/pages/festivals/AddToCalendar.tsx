// The button that saves festival dates to the phone's own calendar.
import { useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import type { FestivalDate } from '../../sections/festivals/dates.ts'
import type { Festival } from '../../sections/festivals/types.ts'
import { downloadIcs, toIcs } from '../../calendar/ics.ts'
import { festivalEvents } from './calendarFile.ts'
import { FESTIVAL_WORDS } from './words.ts'

/** A button that saves the days as a calendar file, or nothing if there are none. */
export function AddToCalendar({ list, file }: { list: { f: Festival; dates: readonly FestivalDate[] }[]; file: string }) {
  const [lang] = useLang()
  const w = useWords(FESTIVAL_WORDS)
  const count = list.reduce((n, x) => n + x.dates.length, 0)
  if (!count) return null
  return (
    <div className="festival-add">
      <button className="btn secondary" onClick={() => downloadIcs(`${file}.ics`, toIcs(festivalEvents(list, lang), w.fileName))}>
        {count === 1 ? w.addOne : w.addAll}
      </button>
      <p className="small muted">{w.addNote}</p>
    </div>
  )
}
