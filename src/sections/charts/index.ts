// The chart arts: the arts read from a birth chart, and the tabs that read
// them together (Today, Readings, Year ahead, Compatibility, Good days, Calendar
// and Export). Pages load only when their tab is first opened.
import { ORDER } from '../../arts/base.ts'
import type { SectionModule } from '../types.ts'
import { CHARTS_SECTION_WORDS as W } from './words.ts'

export const charts: SectionModule = {
  id: 'charts',
  name: { en: W.en.destiny, th: W.th.destiny },
  note: { en: W.en.destinyNote, th: W.th.destinyNote },
  arts: ORDER.culture,
  tabs: [
    { id: 'today', label: { en: W.en.today, th: W.th.today }, icon: '☀️', note: { en: W.en.goodAndPoorTimes, th: W.th.goodAndPoorTimes } },
    {
      id: 'read',
      label: { en: W.en.readings, th: W.th.readings },
      icon: '📜',
      note: { en: W.en.readingsNote, th: W.th.readingsNote },
      aliases: ['chart'],
    },
    { id: 'year', label: { en: W.en.yearAhead, th: W.th.yearAhead }, icon: '⏳', note: { en: W.en.theNextTwelveMonths, th: W.th.theNextTwelveMonths } },
    // The small arts (ROADMAP J98). It sits under More in the bottom bar, first in the list.
    { id: 'short', label: { en: W.en.shortReadings, th: W.th.shortReadings }, icon: '✨', note: { en: W.en.shortReadingsNote, th: W.th.shortReadingsNote } },
    { id: 'match', label: { en: W.en.compatibility, th: W.th.compatibility }, icon: '🤝', note: { en: W.en.compareTwoSavedPeople, th: W.th.compareTwoSavedPeople } },
    { id: 'gooddays', label: { en: W.en.goodDays, th: W.th.goodDays }, icon: '⭐', note: { en: W.en.findTheBestDays, th: W.th.findTheBestDays } },
    { id: 'calendar', label: { en: W.en.calendar, th: W.th.calendar }, icon: '📅', note: { en: W.en.calendarNote, th: W.th.calendarNote } },
    { id: 'monthdays', label: { en: W.en.monthDays, th: W.th.monthDays }, icon: '🌙', note: { en: W.en.monthDaysNote, th: W.th.monthDaysNote } },
    { id: 'export', label: { en: W.en.export, th: W.th.export }, icon: '📤', note: { en: W.en.exportNote, th: W.th.exportNote } },
  ],
}
