// Every tab: the shell's own (home, About the arts, Birth details, More, Settings)
// and every section's, in TAB_ORDER, and which tab an address opens. The page each opens is in pages.tsx. The bottom bar
// groups them into five places (places.ts, ROADMAP J17).
import { SECTIONS, TAB_ORDER } from '../sections/registry.ts'
import type { SectionModule, TabEntry } from '../sections/types.ts'
import { APP_WORDS as W } from './words.ts'
import { MORE_WORDS as M } from './moreWords.ts'

/** The shell's own tabs, which belong to no section. They wear the app's own look (Holy Moo). */
export const SHELL_TABS: readonly TabEntry[] = [
  {
    id: 'home',
    label: { en: W.en.home, th: W.th.home },
    icon: '🐮',
    note: { en: W.en.homeNote, th: W.th.homeNote },
  },
  { id: 'learn', label: { en: W.en.aboutTheArts, th: W.th.aboutTheArts }, icon: '📚', note: { en: W.en.whereEachArtComes, th: W.th.whereEachArtComes } },
  {
    id: 'people',
    label: { en: W.en.birthDetails, th: W.th.birthDetails },
    icon: '✍️',
    note: { en: W.en.birthDetailsNote, th: W.th.birthDetailsNote },
  },
  { id: 'settings', label: { en: W.en.settings, th: W.th.settings }, icon: '⚙️', note: { en: W.en.settingsNote, th: W.th.settingsNote } },
  { id: 'reminders', label: { en: W.en.reminders, th: W.th.reminders }, icon: '🔔', note: { en: W.en.remindersNote, th: W.th.remindersNote } },
  { id: 'wallpaper', label: { en: W.en.wallpaper, th: W.th.wallpaper }, icon: '🖼️', note: { en: W.en.wallpaperNote, th: W.th.wallpaperNote } },
  { id: 'ask', label: { en: M.en.askLabel, th: M.th.askLabel }, note: { en: M.en.askNote, th: M.th.askNote }, icon: '🙋' },
  // The bottom bar's More button opens this list.
  { id: 'more', label: { en: W.en.more, th: W.th.more }, icon: '☰', note: { en: W.en.moreNote, th: W.th.moreNote } },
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
