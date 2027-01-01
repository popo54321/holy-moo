// "What the others say about this": the row under the main tradition's answer on one subject (love, work, money).
import type { ReactNode } from 'react'
import type { ArtId, CultureId } from '../../arts/ids.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { cultureName } from '../../shared/lens/lensLabel.ts'
import { groupOfArt } from '../../systems/groups.ts'
import type { Ease, SubjectReading } from '../../systems/subjects.types.ts'
import { mainArtOf } from '../../shared/main/main.ts'
import { READ_WORDS } from '../../shared/read/words.ts'
import '../../shared/main/parts.css'

export function OtherSubject({ all, lead, mainName, open, children }: { all: SubjectReading; lead: ArtId; mainName: string; open: boolean; children: ReactNode }) {
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  const arts = all.arts.map((a) => a.art)
  const mine = all.arts.find((a) => a.art === lead)?.ease
  const cultures = [...new Set(arts.map(groupOfArt))].filter((c) => c !== groupOfArt(lead))
  /** Each tradition once, by its own main art. */
  const easeOf = (c: CultureId): Ease | null | undefined => all.arts.find((a) => a.art === mainArtOf(arts, c))?.ease
  const n = (e: Ease) => cultures.filter((c) => easeOf(c) === e).length
  const counts = (['easy', 'mixed', 'care'] as const).filter((e) => n(e)).map((e) => w.ease[e](n(e)))
  const against = cultures.filter((c) => (mine === 'easy' && easeOf(c) === 'care') || (mine === 'care' && easeOf(c) === 'easy'))
  return (
    <div className="mp-others">
      {against.length > 0 && <p className="mp-differ">{against.length === 1 ? w.subjectOne(cultureName(against[0], lang), easeOf(against[0]) === 'easy', mainName) : w.subjectMany(against.length, mainName)}</p>}
      <details className="mp-others-fold" open={open || undefined}>
        <summary>
          <b>{cultures.length ? w.subjectOthers : w.subjectSame(mainName)}</b> {counts.length > 0 && <span className="small muted">{counts.join(' · ')}</span>}
        </summary>
        {children}
      </details>
    </div>
  )
}
