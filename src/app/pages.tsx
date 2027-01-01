// Which page each tab opens. The tabs themselves (name, icon, note, old addresses) are in the sections'
// registry and in tabs.ts, and know nothing of the pages, so anything may read them. A page loads when
// its tab is first opened (src/core/ui/lazyPage.ts). A new tab needs one line here.
import type { ComponentType, LazyExoticComponent } from 'react'
import { lazyPage } from '../core/ui/lazyPage.ts'
import type { TabProps } from '../sections/types.ts'

export const PAGES: Readonly<Record<string, LazyExoticComponent<ComponentType<TabProps>>>> = {
  // The shell's own
  home: lazyPage(() => import('../pages/home/HomePage.tsx')),
  learn: lazyPage(() => import('../pages/learn/LearnPage.tsx')),
  people: lazyPage(() =>
    import('../pages/people/ProfilePage.tsx').then(({ default: ProfilePage }) => ({
      default: ({ go }: TabProps) => <ProfilePage onRead={() => go('read')} />,
    })),
  ),
  settings: lazyPage(() => import('./SettingsPage.tsx')),
  reminders: lazyPage(() => import('../pages/reminders/RemindersPage.tsx')),
  wallpaper: lazyPage(() => import('../pages/wallpaper/WallpaperPage.tsx')),
  ask: lazyPage(() => import('../pages/ask/AskPage.tsx')),
  more: lazyPage(() => import('./MorePage.tsx')),
  // The chart arts
  today: lazyPage<TabProps>(() => import('../pages/today/TodayPage.tsx')),
  read: lazyPage(() =>
    import('../pages/readings/ReadPage.tsx').then(({ default: ReadPage }) => ({
      default: ({ go }: TabProps) => <ReadPage onEdit={() => go('people')} />,
    })),
  ),
  year: lazyPage<TabProps>(() => import('../pages/yearahead/YearAheadPage.tsx')),
  short: lazyPage<TabProps>(() => import('../pages/small/ShortPage.tsx')),
  match: lazyPage(() => import('../pages/match/MatchPage.tsx')),
  gooddays: lazyPage(() => import('../pages/gooddays/GoodDaysView.tsx')),
  calendar: lazyPage(() => import('../pages/calendar/CalendarPage.tsx')),
  monthdays: lazyPage<TabProps>(() => import('../pages/monthdays/MonthDaysPage.tsx')),
  export: lazyPage(() => import('../pages/export/ExportPage.tsx')),
  // The other sections
  charms: lazyPage<TabProps>(() => import('../pages/charms/CharmsPage.tsx')),
  pray: lazyPage<TabProps>(() => import('../pages/pray/PrayPage.tsx')),
  dreams: lazyPage(() => import('../pages/dreams/DreamsPage.tsx')),
  signs: lazyPage(() => import('../pages/signs/SignsPage.tsx')),
  house: lazyPage(() => import('../pages/house/HousePage.tsx')),
  festivals: lazyPage(() => import('../pages/festivals/FestivalsPage.tsx')),
  names: lazyPage(() => import('../pages/names/NamesPage.tsx')),
  compass: lazyPage(() => import('../pages/compass/CompassPage.tsx')),
  chong: lazyPage(() => import('../pages/birth/ChongPage.tsx')),
  birthday: lazyPage(() => import('../pages/birth/BirthdayPage.tsx')),
  moves: lazyPage(() => import('../pages/moves/MovesPage.tsx')),
  chants: lazyPage(() => import('../pages/chants/ChantsPage.tsx')),
  vows: lazyPage(() => import('../pages/chants/VowsPage.tsx')),
}
