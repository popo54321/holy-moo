import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart.ts'
import ChartPart from '../../reading/ChartPart.tsx'
import ReadingView from '../../reading/ReadingView.tsx'
import CopyText from '../../systems/CopyText.tsx'
import { BAD_MANSIONS, GOOD_MANSIONS, ROWS, type KuaProfile, type MansionStar, type Palace } from './flyingstars.ts'
import { flyingStarsReading, flyingStarsText } from './reading.ts'
import { FLYINGSTARS_WORDS } from './words.ts'
import { PLAIN_FS_VIEW } from './plainView.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import './flyingstars.css'
import { FLYINGSTARS_VIEW_WORDS as W } from './viewWords.ts'
import { AskAi } from '../../shared/askai/AskAi.tsx'
import { asRead } from './noBalcony.ts'
import { HomesSection } from './HomesSection.tsx'
import { useMyHomes } from './useMyHomes.ts'

export default function FlyingStarsView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const [lang] = useLang()
  const [today] = useState(() => new Date())
  const { kua, homes: saved } = useMyHomes(base)
  const homes = useMemo(() => saved.map(asRead), [saved])
  const reading = useMemo(() => flyingStarsReading({ kua, homes, today }, lang), [kua, homes, today, lang])
  const text = useMemo(() => flyingStarsText({ kua, homes, today }, name), [kua, homes, today, name])

  return (
    <>
      <ReadingView reading={reading} title={pick(W).profileReading} chartBelow />
      <ChartPart system="flyingstars">
        <section className="card fs-chart" data-ask>
          <h2>
            {pick(W).fengShuiFlyingStars} <span className="cn small muted">玄空飛星</span>
          </h2>
          <p className="small">{PLAIN_FS_VIEW[lang].intro}</p>
          <div className="fs-kua">
            <KuaBody kua={kua} />
          </div>
          <AskAi title={pick(W).fengShuiFlyingStars} />
        </section>

        <HomesSection chart={base} />
      </ChartPart>
      <CopyText text={text} />
    </>
  )
}

function KuaBody({ kua }: { kua: KuaProfile }) {
  const [lang] = useLang()
  const w = pick(FLYINGSTARS_WORDS, lang)
  const pv = PLAIN_FS_VIEW[lang]
  const th = lang === 'th'
  const at = (p: Palace): MansionStar | undefined => (Object.entries(kua.dirs).find(([, v]) => v === p)?.[0] as MansionStar | undefined)
  const item = (m: MansionStar, cls: string) => (
    <li key={m} className={cls}>
      <b>{w.palace[kua.dirs[m]]}</b>: {pv.mansion[m]}{' '}
      <span className="muted">
        <span className="cn">{w.mansion[m].zh}</span> {w.mansion[m].en}
      </span>
    </li>
  )
  return (
    <div className="fs-kua-body">
      <div>
        <p className="fs-big">
          {pv.number[0]} <b>{kua.kua}</b>
          <span className="fs-term">
            {pv.number[1]} · <span className="cn">{w.kua[kua.kua].trigram}</span> · {th ? `กลุ่ม${w.group[kua.group]}` : `${kua.group} group`} {kua.group === 'East' ? '東四命' : '西四命'}
          </span>
        </p>
        <p className="small">
          {pv.how({ year: kua.solarYear, male: kua.gender === 'male', tie: kua.raw === 5 })} {pv.group(kua.group === 'East')}
        </p>
        <ul className="small fs-mansions">
          {GOOD_MANSIONS.map((m) => item(m, 'good-text'))}
          {BAD_MANSIONS.map((m) => item(m, 'bad-text'))}
        </ul>
      </div>
      <div className="fs-sgrid fs-kgrid" data-no-ask role="group" aria-label={pick(W).yourDirections}>
        {ROWS.flat().map((p) => {
          const m = at(p)
          const good = m && GOOD_MANSIONS.includes(m)
          return (
            <div key={p} className={`fs-scell${m ? (good ? ' good' : ' bad') : ''}`} title={m ? `${w.palace[p]}: ${pv.mansion[m]}` : undefined}>
              <span className="fs-dir">{p === 'C' ? '' : w.palace[p]}</span>
              {m ? (
                <>
                  <b className="fs-kword">{pv.mansionShort[m]}</b>
                  <span className="cn fs-kzh">{w.mansion[m].zh}</span>
                </>
              ) : (
                <>
                  <b>{kua.kua}</b>
                  <span className="fs-kzh">{pv.yourNumber}</span>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
