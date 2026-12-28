// Parts of the Readings page that today's page and the prototype's (src/proto/read/ReadNew.tsx) both draw.
import { useMemo, type ReactNode } from 'react'
import type { ArtId } from '../../arts/ids.ts'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'
import { luckyArts, personLuck } from '../../lucky/forPerson.ts'
import { LuckList } from '../../lucky/LuckView.tsx'
import { AskAi } from '../../shared/askai/AskAi.tsx'
import { CULTURE_EXTRA, isWide, lensArts, type Lens } from '../../shared/lens/lens.ts'
import { groupInfo, groupOfArt, type GroupId } from '../../systems/groups.ts'
import { systemText } from '../../systems/systems.ts'
import GroupPage from './GroupPage.tsx'
import { READINGS_PAGE_WORDS as W } from './words.ts'

/** Lucky colours and numbers, art by art, worked out only once the fold is opened. */
export function Lucky({ chart, arts }: { chart: ChartResult; arts: readonly ArtId[] }) {
  const [lang] = useLang()
  const w = pick(W, lang)
  const key = arts.join(',')
  const list = useMemo(() => personLuck(chart, key.split(',') as ArtId[]), [chart, key])
  // The arts shown that have no such colours, by name.
  const without = arts.filter((a) => !luckyArts(arts).includes(a)).map((a) => systemText(a, lang).name)
  return (
    <div className="lucky-page" data-ask data-ask-in={w.luckyTitle}>
      {list.length > 0 && <p className="small muted">{w.luckyNote(list.length)}</p>}
      <LuckList list={list} chart={chart} ask />
      {without.length > 0 && <p className="small muted">{w.noLuckyIn(lang === 'th' ? thaiList(without) : without.join(', '), without.length === 1)}</p>}
      {list.length > 1 && <AskAi whole="all" title={w.luckyTitle} />}
    </div>
  )
}

/** What every reading below is given, whichever cultures show. */
export interface ReadingProps {
  chart: ChartResult
  name?: string
  personId: string
  /** An art to open and scroll to once. */
  focus: ArtId | null
  onFocused: () => void
  elements: ReactNode
}

/** `foldExtra`: the title and note of a fold for an art read in this culture's way that sits with another (prototype). */
export function CultureReadings({ lens, one, arts, ...rest }: ReadingProps & { lens: Lens; one: GroupId; arts: ArtId[]; foldExtra?: { title: string; note: string } }) {
  const own = arts.filter((a) => groupOfArt(a) === one)
  // An art read in this culture's way too, though it sits with another (numerology under Thai). A mix
  // that holds that art itself shows it once, under its own culture.
  const inChoice = lensArts(lens)
  const extra = lens.startsWith('art:') ? [] : (CULTURE_EXTRA[one] ?? []).filter((a) => !inChoice.includes(a))
  // With everything chosen a culture shown whole keeps its notes on the other traditions, as in FamilyPage.
  const group = groupInfo(one)
  const whole = isWide(lens) && group.arts.every((a) => own.includes(a))
  return <GroupPage group={group} only={whole ? undefined : own} extra={extra} {...rest} />
}
