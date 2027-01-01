// The reading of one home: its chart, its years and months, the rooms and the beds.
import { useMemo, useState } from 'react'
import { solarYearMonth } from '../../core/luoshu/index.ts'
import { monthOverlay, isPastFormation, periodAt, periodStart, timely, yearOverlay, type KuaProfile, type MansionStar, type Palace, type Star } from './flyingstars.ts'
import { NatalGrid } from './FsGrid.tsx'
import { VisitList } from './VisitList.tsx'
import { CondoFronts, RenterList, StudioList } from './CondoFronts.tsx'
import { Outside } from './Outside.tsx'
import type { BedMate } from './home.types.ts'
import { restingLuck } from './place.ts'
import { PLACE_WORDS } from './placeWords.ts'
import { RoomPlan } from './RoomPlan.tsx'
import { chartYears, homeAdvice, homeChart, readSectors, visitKinds, type Home, type Sector } from './home.ts'
import { chartSummary } from './reading.ts'
import { PALACE_ZH } from './texts.ts'
import { FLYINGSTARS_WORDS } from './words.ts'
import { PLAIN_FS_VIEW, cellKind } from './plainView.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import './flyingstars.css'
import { FLYINGSTARS_VIEW_WORDS as W } from './viewWords.ts'
import { AskAi } from '../../shared/askai/AskAi.tsx'

const withBed = (home: Home, at: Palace, mate: BedMate | undefined): Home => {
  const { [at]: _, ...rest } = home.beds ?? {}
  return { ...home, beds: mate ? { ...rest, [at]: mate } : rest }
}

export function HomeChart({ home, kua, today, onEdit, onDelete, onHome, others }: { home: Home; kua: KuaProfile; today: Date; others: BedMate[]; onEdit: () => void; onDelete: () => void; onHome: (h: Home) => void }) {
  const [lang] = useLang()
  const w = pick(FLYINGSTARS_WORDS, lang)
  const pv = PLAIN_FS_VIEW[lang]
  const th = lang === 'th'
  const c = useMemo(() => homeChart(home), [home])
  const running = periodAt(today)
  const sectors = useMemo(() => readSectors(c, running, lang), [c, running, lang])
  const now = solarYearMonth(today.getTime())
  const yo = yearOverlay(now.year)
  const mo = monthOverlay(now.year, now.month)
  const [showYear, setShowYear] = useState(true)
  const [showMonth, setShowMonth] = useState(false)
  const [sel, setSel] = useState<Palace>(c.facing.palace)
  const s = sectors.find((x) => x.palace === sel)!
  const mansion = Object.entries(kua.dirs).find(([, v]) => v === sel)?.[0] as MansionStar | undefined
  const said = (st: Star, state: Sector['mountainState']) => (timely(state) ? w.starFs[st].timely : w.starFs[st].untimely)
  const visits = (b: Star, a: typeof yo.afflictions, kind: 'year' | 'month') => {
    const notes = visitKinds(c, sel, b, running, a, kind).map((k) => pv.visit[k](kind))
    return th ? notes.join(' · ') : notes.join('; ')
  }
  const dot = th ? '' : '.'
  const cell = pv.cellSentence[cellKind(s, sel)]
  const years = chartYears(c, running, home.year ?? today.getFullYear())
  const nowFrom = periodStart(running, now.year)
  const advice = homeAdvice(sectors, kua, yo.afflictions, running)
  return (
    <div className="fs-home" data-ask data-ask-in={home.name}>
      <p>
        <b>{pv.summary({ back: w.palace[c.sitting.palace], front: w.palace[c.facing.palace], from: years.from, to: years.to })}</b>{' '}
        <span data-no-ask>
          <button className="link" onClick={onEdit}>{pick(W).edit}</button> · <button className="link" onClick={onDelete}>{pick(W).remove}</button>
        </span>
        <span className="fs-term">{chartSummary(c, lang)}</span>
      </p>
      <ul className="fs-three">
        <li>{w.now.sleep(advice)}</li>
        <li>{w.now.work(advice)}</li>
        <li>{w.now.leave(advice, now.year)}</li>
        {restingLuck(c, running, now.year).map((r) => (
          <li key={r.kind}>{PLACE_WORDS[lang].resting(r)}</li>
        ))}
      </ul>
      <p className="small muted">
        {w.now.note} {pv.readNow(nowFrom, nowFrom + 19)}
      </p>
      <AskAi title={home.name} />
      {home.kind === 'condo' && <CondoFronts home={home} kua={kua} today={today} />}
      <RoomPlan home={home} chart={c} kua={kua} today={today} others={others} onChange={(rooms) => onHome({ ...home, rooms })} onBed={(at, mate) => onHome(withBed(home, at, mate))} />
      <Outside home={home} chart={c} today={today} onChange={(outside) => onHome({ ...home, outside })} />
      {home.studio && <StudioList />}
      {(home.kind === 'condo' || home.rent) && <RenterList home={home} />}
      {c.formations.length > 0 && (
        <p className="fs-forms">
          {c.formations.map((f) => {
            const past = isPastFormation(f, c.period, running)
            return (
            <span key={f} className={`fs-form-tag ${past ? 'past' : w.formation[f].good === false ? 'bad' : 'good'}`} title={past ? w.pastFormation(f, years.from, years.to) : w.plainFormation[f]}>
              {past ? pv.past(pv.formation[f], years.from, years.to) : pv.formation[f]} <span className="cn fs-tag-zh">{w.formation[f].zh}</span>
            </span>
            )
          })}
        </p>
      )}
      <div className="fs-home-body">
        <div>
          <NatalGrid chart={c} sectors={sectors} year={showYear ? yo.board : undefined} month={showMonth ? mo.board : undefined} selected={sel} onPick={setSel} />
          <p className="small" data-no-ask>
            <label><input type="checkbox" checked={showYear} onChange={(e) => setShowYear(e.target.checked)} /> {pv.showYear(now.year)}</label>{' '}
            <label><input type="checkbox" checked={showMonth} onChange={(e) => setShowMonth(e.target.checked)} /> {pv.showMonth}</label>
          </p>
        </div>
        <div className="fs-sector small" data-ask>
          <h4>
            {sel === 'C' ? pv.centre : w.palace[sel]}
            {sel === c.facing.palace ? ` · ${pv.front}` : sel === c.sitting.palace ? ` · ${pv.back}` : ''} <span className="cn muted">{PALACE_ZH[sel]}</span>
          </h4>
          <p>
            <b>{cell}</b>
          </p>
          <p>{pick(W).peopleAndHealth}: {said(s.mountain, s.mountainState)}{dot}</p>
          <p>{pick(W).moneyAndActivity}: {said(s.facing, s.facingState)}{dot}</p>
          {s.suits.length > 0 && <p><b>{pick(W).suits}</b> {th ? w.list(s.suits) : `${s.suits.join('; ')}.`}</p>}
          {s.cures.map((x) => <p key={x}><b>{pv.balance}:</b> {x}</p>)}
          {mansion && (
            <p>
              <b>{pv.forYou}:</b> {w.mansion[mansion].text}{dot}{' '}
              <span className="muted">
                (<span className="cn">八宅 {w.mansion[mansion].zh}</span> {w.mansion[mansion].en})
              </span>
            </p>
          )}
          {sel !== 'C' && (
            <>
              <p>
                <b>{pv.thisYear}:</b> {visits(yo.board[sel], yo.afflictions, 'year')}{dot} <span className="muted">({pv.yearStar(yo.board[sel])})</span>
              </p>
              <p>
                <b>{pv.thisMonth}:</b> {visits(mo.board[sel], mo.afflictions, 'month')}{dot} <span className="muted">({pv.monthStar(mo.board[sel])})</span>
              </p>
            </>
          )}
          <details className="fs-tech">
            <summary>{pv.details}</summary>
            <p>
              {pv.stars({ m: `${s.mountain} (${w.starFs[s.mountain].zh}, ${w.timeliness[s.mountainState].zh} ${w.timeliness[s.mountainState].en})`, f: `${s.facing} (${w.starFs[s.facing].zh}, ${w.timeliness[s.facingState].zh} ${w.timeliness[s.facingState].en})`, base: s.base })}
            </p>
            <p>{s.pair}{dot}</p>
          </details>
          <AskAi title={sel === 'C' ? pv.centre : w.palace[sel]} />
        </div>
      </div>
      <p className="small muted">{pv.gridNote}</p>
      <details className="fs-brings" data-ask>
        <summary>{pv.bringsYear(now.year)}</summary>
        <VisitList overlay={yo} now={running} chart={c} />
        <AskAi title={pv.bringsYear(now.year)} />
      </details>
      <details className="fs-brings" data-ask>
        <summary>{pv.bringsMonth}</summary>
        <VisitList overlay={mo} now={running} chart={c} />
        <AskAi title={pv.bringsMonth} />
      </details>
    </div>
  )
}
