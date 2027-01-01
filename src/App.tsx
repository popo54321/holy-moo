import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { applyAtlas } from './systems/themes.ts'
import PageGuard from './app/PageGuard.tsx'
import BackToTop from './app/BackToTop.tsx'
import { FileNote, type FileAnswer } from './people/OpenPeopleFile.tsx'
import { noOneYet, usePeople } from './people/people.ts'
import { useSyncMe } from './people/useSyncMe.ts'
import LensSwitch, { LensWelcome } from './shared/lens/LensSwitch.tsx'
import { lensArts, useLens } from './shared/lens/lens.ts'
import ArtsReady from './shared/arts/ArtsReady.tsx'
import { useLang, pick, tr } from './i18n/lang.ts'
import { useYears } from './i18n/years.ts'
import { HOME, TABS, tabOf } from './app/tabs.ts'
import { useTab } from './app/useTab.ts'
import { PAGES } from './app/pages.tsx'
import { APP_WORDS as UI_WORDS } from './app/words.ts'
import { COMMON_WORDS } from './shared/commonWords.ts'
import Arrived from './app/Arrived.tsx'
import BottomBar from './app/BottomBar.tsx'
import SubTabs from './app/SubTabs.tsx'
import PersonAvatar from './app/PersonAvatar.tsx'
import SavedNotes from './app/SavedNotes.tsx'
import SideBar from './app/SideBar.tsx'
import { Loading } from './shared/Loading.tsx'
import { useLayout } from './shared/layout.ts'
import { CowFace } from './mascot/Cow.tsx'
import { lazyPage } from './core/ui/lazyPage.ts'
import { AskPageFoot } from './shared/shelf/AskFoot.tsx'
import { AddedNote, WhoNow } from './people/AddPerson.tsx'

const WelcomePage = lazyPage(() => import('./pages/welcome/WelcomePage.tsx'))

// The tabs, their pages and their looks all come from the registry: the shell's own tabs
// in src/app/tabs.ts and each section's in src/sections/, and the pages in src/app/pages.tsx (see HANDOVER "How to add a
// section"). The bottom bar groups them into five places (src/app/places.ts, ROADMAP
// J17). On a computer (1024 px and wider) a sidebar holds the same places instead
// (src/app/SideBar.tsx, src/shared/layout.ts, ROADMAP J21). Each page loads when its tab
// is first opened (src/core/ui/lazyPage.ts).

/** The pages that show no heading of their own: a screen reader gets one. */
const UNNAMED = ['read', 'people', 'calendar']

export default function App() {
  // Until somebody's birth date is saved, the welcome screen stands in for every page (J123). The
  // address stays, so the page a link asked for opens after it, and no history entry is added.
  const people = usePeople()
  const locked = noOneYet(people)
  // What came of a people file opened on the welcome screen, said again above the first page after it.
  const [answer, setAnswer] = useState<FileAnswer | null>(null)
  const mainRef = useRef<HTMLElement>(null)
  const begun = useRef(false)
  useSyncMe()
  const moved = useCallback(() => setAnswer(null), [])
  const focusPage = useCallback(() => mainRef.current?.focus({ preventScroll: true }), [])
  const { tab, choose } = useTab({ locked, moved, focusPage })
  const [lang] = useLang()
  // A new choice of what to see opens each page afresh, so its own filters start from it (ROADMAP J16).
  const { lens } = useLens()
  // A new choice opens the page afresh. Settings holds the choice itself, so it stays as it is while
  // the person ticks one tradition after another.
  // The same goes for the years, พ.ศ. or ค.ศ.
  const [years] = useYears()
  // The page waits for a chosen art that loads on its own (src/shared/arts/ArtsReady.tsx).
  const chosen = useMemo(() => lensArts(lens), [lens])
  const mainKey = tab === 'settings' ? lang : `${lang}|${lens}|${years}`
  const current = tabOf(tab)
  const Page = PAGES[current.id]
  useEffect(applyAtlas, [])

  const w = pick(UI_WORDS, lang)
  const title = locked || tab === HOME ? w.homeTitle : `${tr(current.label, lang)} · Holy Moo`
  useEffect(() => {
    document.title = title
  }, [title])
  const layout = useLayout()
  const page = (
    <PageGuard key={tab} page={tab}>
      <Suspense fallback={<Loading />}>
        <ArtsReady arts={chosen}>
          {UNNAMED.includes(tab) && <h2 className="said-only">{tr(current.label, lang)}</h2>}
          <Page go={choose} tabs={TABS} />
          <AskPageFoot />
          <Arrived begunRef={begun} />
        </ArtsReady>
      </Suspense>
    </PageGuard>
  )
  const footer = (
    <footer className="app-footer">
      <b>{pick(COMMON_WORDS, lang).entertainmentOnly}</b>{' '}
      {w.allInBrowser}
    </footer>
  )
  const notes = (
    <>
      <SavedNotes tab={locked ? 'people' : tab} />
      {!locked && answer && <FileNote answer={answer} />}
      {!locked && <AddedNote />}
    </>
  )
  if (locked)
    return (
      <div className="app welcoming">
        <main ref={mainRef} tabIndex={-1}>
          {notes}
          <PageGuard page="welcome">
            <Suspense fallback={<Loading />}>
              {/* A file can bring someone with a name and no date: the form then opens with theirs. */}
              <WelcomePage key={people.activeId} answer={answer} onAnswer={setAnswer} />
            </Suspense>
          </PageGuard>
        </main>
        {footer}
      </div>
    )
  if (layout === 'computer') {
    // The computer layout (ROADMAP J21): the sidebar on the left, the page on the right. The page
    // sits in .page-body inside main.page-<tab>, which src/app/wide.css uses for the wide pages.
    return (
      <div className="app layout-computer">
        <button type="button" className="skip-link" onClick={() => mainRef.current?.focus()}>
          {w.skipToPage}
        </button>
        <SideBar tab={tab} tabs={TABS} go={choose} />
        <div className="app-main">
          <main key={mainKey} ref={mainRef} tabIndex={-1} className={`page-${tab}`}>
            <LensWelcome />
            <SubTabs tab={tab} tabs={TABS} go={choose} />
            {notes}
            <div className="page-body">{page}</div>
          </main>
          {footer}
        </div>
      </div>
    )
  }
  return (
    <div className={layout === 'tablet' ? 'app layout-tablet' : 'app'}>
      <header className="app-header">
        <h1>
          <button className="brand" onClick={() => choose(HOME)} aria-label={w.backHome}>
            <CowFace />
            <span className="brand-name">
              Holy Moo
              <small>{w.tagline}</small>
            </span>
          </button>
        </h1>
        <div className="header-tools">
          <PersonAvatar onEdit={() => choose('people')} />
          <LensSwitch />
        </div>
      </header>
      <WhoNow />
      <main key={mainKey} ref={mainRef} tabIndex={-1} className={`page-${tab}`}>
        <LensWelcome />
        <SubTabs tab={tab} tabs={TABS} go={choose} />
        {notes}
        {page}
      </main>
      {footer}
      <BackToTop />
      <BottomBar tab={tab} go={choose} />
    </div>
  )
}
