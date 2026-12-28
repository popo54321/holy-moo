// The one page for today (prototype): Home and Today together. "My day" is the first tab, at #home; the whole of
// the Today page, hour by hour and with every reason, is the second, at #today.
import { Suspense, lazy, useState } from 'react'
import { useWords } from '../../core/text/t.ts'
import { useLang } from '../../i18n/lang.ts'
import InstallButton from '../../install/InstallButton.tsx'
import { askAppCard } from '../../install/appCardAsk.ts'
import NewApkCard from '../../install/NewApkCard.tsx'
import '../../install/install.css'
import { Cow } from '../../mascot/Cow.tsx'
import DateOnlyNote, { DateOnlyLine } from '../../people/DateOnlyNote.tsx'
import { personLabel } from '../../people/people.ts'
import { usePersonChart } from '../../people/usePerson.ts'
import { VowsDue } from '../../pages/chants/VowsDue.tsx'
import type { DayView } from '../../pages/today/DayTabs.tsx'
import { TodayWhole } from '../../pages/today/TodayPage.tsx'
import { HOME_PAGE_WORDS } from '../../pages/home/words.ts'
import '../../pages/home/home.css'
import { PageTabs } from '../PageTabs.tsx'
import MainNow from './MainNow.tsx'
import MyDay from './MyDay.tsx'
import OnYourMind from './OnYourMind.tsx'
import WednesdayCard from './WednesdayCard.tsx'
import { DAY_WORDS } from './words.ts'
import './day.css'

// The season brings the festivals' calendars, so it loads after the page.
const SeasonCard = lazy(() => import('../../pages/home/SeasonCard.tsx'))

type Go = (tab: string) => void

export default function OneToday({ go, start }: { go: Go; start: 'mine' | 'hours' }) {
  const w = useWords(DAY_WORDS)
  return (
    <PageTabs
      page="today"
      label={w.todayTabs}
      start={start}
      tabs={[
        { id: 'mine', label: w.tabMine, icon: '🐮', body: () => <Mine go={go} /> },
        { id: 'hours', label: w.tabHours, icon: '🕘', body: () => <TodayWhole go={go} /> },
      ]}
    />
  )
}

function Mine({ go }: { go: Go }) {
  const [lang] = useLang()
  const h = useWords(HOME_PAGE_WORDS)
  const { people, person, index, view } = usePersonChart()
  const [day, setDay] = useState<DayView>('today')
  // Never over the reading for everyone, which is what shows when the details give no chart.
  const name = view ? person.form.name.trim() : ''
  return (
    <div className="moo-home day-page">
      <div className="day-main">
        <NewApkCard />
        <VowsDue go={go} />
        <MainNow />
        <WednesdayCard />
        <section className="moo-hero card">
          <div className="moo-hero-head">
            <Cow size={96} title={h.cowHello} className="moo-hero-cow" />
            <div>
              <p className="moo-hello">{h.hello(name)}</p>
              <h2>{h.luck[day](name || (view && people.people.length > 1 ? personLabel(person, index, lang) : ''))}</h2>
              <DateOnlyLine />
            </div>
          </div>
          <div className="moo-hero-text">
            {!view && (
              <p className="small muted">
                {h.generalReading} <a href="#people">{h.enterBirthDetails}</a>
              </p>
            )}
            <MyDay onView={setDay} go={go} />
            <DateOnlyNote />
          </div>
        </section>
      </div>
      <div className="day-side">
        <OnYourMind go={go} />
        <Suspense fallback={null}>
          <SeasonCard onGo={go} />
        </Suspense>
        <p className="moo-fun small">{h.entertainmentOnly}</p>
        <div className="moo-app">
          <InstallButton compact />
          <button type="button" className="link" onClick={() => (askAppCard(), go('settings'))}>
            🤖 {h.appAndUpdates}
          </button>
        </div>
      </div>
    </div>
  )
}
