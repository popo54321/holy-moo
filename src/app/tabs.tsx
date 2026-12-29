// Every tab: the shell's own (home, About the arts, Birth details, More, Settings)
// and every section's, in TAB_ORDER, and which tab an address opens. The bottom bar
// groups them into five places (places.ts, ROADMAP J17).
import { lazyPage } from '../core/ui/lazyPage.ts'
import { SECTIONS, TAB_ORDER } from '../sections/registry.ts'
import type { SectionModule, TabEntry, TabProps } from '../sections/types.ts'
import { APP_WORDS as W } from './words.ts'
import { both } from '../shared/day/words.ts'

/** The shell's own tabs, which belong to no section. They wear the app's own look (Holy Moo). */
export const SHELL_TABS: readonly TabEntry[] = [
  {
    id: 'home',
    label: { en: W.en.home, th: W.th.home },
    icon: '🐮',
    note: { en: W.en.homeNote, th: W.th.homeNote },
    Page: lazyPage(() => import('../pages/home/HomePage.tsx')),
  },
  { id: 'learn', label: { en: W.en.aboutTheArts, th: W.th.aboutTheArts }, icon: '📚', note: { en: W.en.whereEachArtComes, th: W.th.whereEachArtComes }, Page: lazyPage(() => import('../pages/learn/LearnPage.tsx')) },
  {
    id: 'people',
    label: { en: W.en.birthDetails, th: W.th.birthDetails },
    icon: '✍️',
    note: { en: W.en.birthDetailsNote, th: W.th.birthDetailsNote },
    Page: lazyPage(() =>
      import('../people/ProfilePage.tsx').then(({ default: ProfilePage }) => ({
        default: ({ go }: TabProps) => <ProfilePage onRead={() => go('read')} />,
      })),
    ),
  },
  { id: 'settings', label: { en: W.en.settings, th: W.th.settings }, icon: '⚙️', note: { en: W.en.settingsNote, th: W.th.settingsNote }, Page: lazyPage(() => import('./SettingsPage.tsx')) },
  { id: 'reminders', label: { en: W.en.reminders, th: W.th.reminders }, icon: '🔔', note: { en: W.en.remindersNote, th: W.th.remindersNote }, Page: lazyPage(() => import('../pages/reminders/RemindersPage.tsx')) },
  { id: 'wallpaper', label: { en: W.en.wallpaper, th: W.th.wallpaper }, icon: '🖼️', note: { en: W.en.wallpaperNote, th: W.th.wallpaperNote }, Page: lazyPage(() => import('../pages/wallpaper/WallpaperPage.tsx')) },
  { id: 'ask', label: both('askLabel'), note: both('askNote'), icon: '🙋', Page: lazyPage(() => import('../pages/ask/AskPage.tsx')) },
  // The bottom bar's More button opens this list.
  { id: 'more', label: { en: W.en.more, th: W.th.more }, icon: '☰', note: { en: W.en.moreNote, th: W.th.moreNote }, Page: lazyPage(() => import('./MorePage.tsx')) },
]

/** The first tab, opened by an empty or unknown address. */
export const HOME = 'home'

/** Every tab, the shell's and the sections', in TAB_ORDER; tabs not listed there go last, section by section. */
export function buildTabs(sections: readonly SectionModule[] = SECTIONS): TabEntry[] {
  const all = [...SHELL_TABS, ...sections.flatMap((s) => s.tabs)]
  const rank = (id: string) => {
    const i = TAB_ORDER.indexOf(id)
    return i < 0 ? TAB_ORDER.length : i
  }
  return all.sort((a, b) => rank(a.id) - rank(b.id))
}

export const TABS: readonly TabEntry[] = buildTabs()

/** The tab an address opens: a tab's own id or one of its old aliases, else the home page (so the old #fortune and #iching, from the fortune telling that was removed, and #herbs, from the herbs and remedies that were scrapped, open the home page). */
export function tabOf(hash: string, tabs: readonly TabEntry[] = TABS): TabEntry {
  const h = hash.replace(/^#/, '')
  return tabs.find((t) => t.id === h) ?? tabs.find((t) => t.aliases?.includes(h)) ?? tabs.find((t) => t.id === HOME)!
}
