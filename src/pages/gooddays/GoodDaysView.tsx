// The Good days tab: the page itself is src/pages/ask/NewGoodDays.tsx, built from the parts in this
// folder. Here it is only checked that an art in "What to see" picks days at all; if none does, the
// page says so.
import { useLens } from '../../shared/lens/lens.ts'
import NoSlot from '../../shared/lens/NoSlot.tsx'
import { noneHas } from '../../arts/registry.ts'
import '../../calendar/calendar.css'
import './gooddays.css'
import '../../people/people.css'
import { pick, useLang } from '../../i18n/lang.ts'
import NewGoodDays from '../ask/NewGoodDays.tsx'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'

export default function GoodDaysView() {
  const [lang] = useLang()
  const { arts } = useLens()
  if (!noneHas(arts, 'goodDays')) return <NewGoodDays />
  return (
    <div className="calendar good-days">
      <h2>{pick(W, lang).goodDayFinder}</h2>
      <NoSlot arts={arts} slot="goodDays" lang={lang} />
    </div>
  )
}

