// "2 ธ.ค.", "2 Dec": a day where there is little room.
import { SHORT_MONTHS_EN, SHORT_MONTHS_TH } from '../../i18n/dates.ts'
import type { Lang } from '../../i18n/lang.ts'
import { ymdOf } from '../../core/time/index.ts'

export const shortDay = (iso: string, lang: Lang): string => {
  const { month, day } = ymdOf(iso)
  return `${day} ${(lang === 'th' ? SHORT_MONTHS_TH : SHORT_MONTHS_EN)[month - 1]}`
}
