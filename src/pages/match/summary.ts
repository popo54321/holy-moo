// The answer about two people in a sentence or two, as Compatibility and the question page say it.
import { pick, type Lang } from '../../i18n/lang.ts'
import { countedArts, type Match } from '../../match/match.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import { MATCH_PAGE_WORDS as W } from './words.ts'

/** The answer in a sentence or two. With one art chosen: its own words and score, with no count of arts (ROADMAP J22). */
export function summaryOf(m: Match, lang: Lang): string {
  const ui = pick(W, lang)
  // Arts whose answer is shown and not counted say so in their own cards.
  const counted = countedArts(m)
  const solo = m.arts.length === 1 ? m.arts[0] : counted.length === 1 ? counted[0] : null
  if (solo?.tie) return `${solo.headline}${lang === 'th' ? '' : '.'} ${solo.tieLine ?? ui.oneArtTie(solo.name)}`
  // Nothing here is counted: each art's own line, with no count and no average.
  if (!counted.length && m.arts.length) return m.arts.map((x) => `${x.name}: ${x.headline}`).join(' · ')
  return solo
    ? `${MATCH_WORDS[lang].headline[solo.tone][m.purpose]}${lang === 'th' ? '' : '.'} ${ui.oneArtGives(solo.name, solo.score)}`
    : `${ui.overall[m.tone][m.purpose]} ${ui.ofArtsSayGood(m.good, counted.length, m.hard, m.score)}`
}
