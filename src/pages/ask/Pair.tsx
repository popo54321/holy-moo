// How two people get on, inside an answer about the two of them.
import type { ArtId } from '../../arts/ids.ts'
import { artInGroup } from '../../calendar/gooddays/choices.ts'
import { MATCH_TONE_WORD } from '../../core/tone/index.ts'
import { pick, tr, useLang } from '../../i18n/lang.ts'
import { ADVICE_WORDS } from '../../match/advice.words.ts'
import { artCard } from '../../match/card.ts'
import type { Advice } from '../../match/advice.ts'
import type { Match } from '../../match/match.ts'
import { bondOf, type ArtMatch, type Purpose as Bond } from '../../match/types.ts'
import { summaryOf } from '../match/summary.ts'
import { MATCH_PAGE_WORDS } from '../match/words.ts'
import { Others } from '../../shared/main/Others.tsx'
import { ASK } from './words.ts'

/** The match in one line, what goes well, where the two rub and what to do about it. */
/** Each art's own answer about two people, and with the arts combined, the one answer of all of them, as on Compatibility. */
export interface Matched {
  arts: ArtMatch[]
  all?: { m: Match; v: Advice }
}

export function Pair({ matches: { arts: matches, all }, bond, mainArt }: { matches: Matched; bond: Bond; mainArt: ArtId | null }) {
  const [lang] = useLang()
  const w = pick(ASK, lang).ask
  const m = matches.find((x) => x.art === mainArt) ?? matches[0]
  if (!m) return null
  const { goes, rubs } = artCard(m)
  const tips = ADVICE_WORDS[lang]
  const word = (x: ArtMatch) => (x.tie ?? tr(MATCH_TONE_WORD[x.tone], lang))
  const others = <Others says={matches.map((x) => ({ art: x.art, name: artInGroup(x.art, lang), stand: x.tie || x.noMark ? null : x.tone === 'good' ? 'good' : x.tone === 'hard' ? 'avoid' : 'mid', word: word(x), line: x.headline }))} about="match" />
  if (all)
    return (
      <>
        <p>{summaryOf(all.m, lang)}</p>
        {all.v.works.length > 0 && (
          <p className="small">
            <b>{w.goes}:</b> {all.v.works.slice(0, 2).map((p) => p.plain ?? p.text).join(lang === 'th' ? ' · ' : ' ')}
          </p>
        )}
        {all.v.watch.slice(0, 1).map((x) => (
          <p key={x.title} className="small">
            <b>{w.rubs}{lang === 'th' ? '' : ':'}</b> {x.title}
            <span className="ap-tip">
              <b>{tips.whatToDo}</b> {x.tip}
            </span>
          </p>
        ))}
        {others}
      </>
    )
  return (
    <>
      <p>
        <b>{m.headline}</b> <span className="small muted">{m.tie ?? pick(MATCH_PAGE_WORDS, lang).oneArtGives(m.name, m.score)}</span>
      </p>
      {goes.length > 0 && (
        <p className="small">
          <b>{w.goes}:</b> {goes.slice(0, 2).map((p) => p.plain ?? p.text).join(lang === 'th' ? ' · ' : ' ')}
        </p>
      )}
      {rubs.slice(0, 2).map((r) => (
        <p key={r.topic ?? 'x'} className="small">
          <b>{w.rubs}{lang === 'th' ? '' : ':'}</b> {r.topic ? `${tips.topic[r.topic]}${lang === 'th' ? ' ' : '. '}` : ''}
          {(r.points[0].plain ?? r.points[0].text)}
          {r.topic && (
            <span className="ap-tip">
              <b>{tips.whatToDo}</b> {tips.tip[r.topic][bondOf(bond)]}
            </span>
          )}
        </p>
      ))}
      {others}
    </>
  )
}
