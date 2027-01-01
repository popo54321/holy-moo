// Places to pray by part of Thailand, then by province. Nobody's location is asked for. A province the app has
// nothing in shows the places of the same region instead (Mei looked for Songkhla and found nothing).
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useBoth, useWords } from '../../core/text/t.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import type { Place } from '../../sections/pray/types.ts'
import { ShortShelf, TopicGrid } from '../../shared/shelf/ListParts.tsx'
import { PROVINCES, REGIONS, provinceOf, type Region } from '../../sections/pray/provinces.ts'
import { askArea, chosenArea } from './provinceAsk.ts'
import { SHELF_NEW_WORDS } from '../../shared/shelf/words.ts'

const ICON: Record<Region, string> = { bangkok: '🏙️', north: '⛰️', isan: '🌾', central: '🛶', east: '🏖️', west: '🏞️', south: '🌴' }

export function ByProvince({ places, card, countLabel }: { places: readonly Place[]; card: (p: Place) => ReactNode; countLabel: (n: number) => string }) {
  const [lang] = useLang()
  const w = useWords(SHELF_NEW_WORDS).pray
  const t = useBoth()
  const [at, setAt] = useState({ ...chosenArea })
  // The answer stands under the regions, so a choice brings it into view.
  const answer = useRef<HTMLDivElement>(null)
  const picked = useRef(false)
  useEffect(() => {
    if (picked.current) answer.current?.scrollIntoView?.({ block: 'nearest' })
    picked.current = false
  }, [at])
  const choose = (region: Region | null, province: string | null) => {
    picked.current = true
    askArea(region, province)
    setAt({ region, province })
  }
  const known = places.flatMap((p) => {
    const at = provinceOf(p)
    return at ? [{ p, at }] : []
  })
  const inRegion = (r: Region) => known.filter((x) => x.at.region === r)
  const province = PROVINCES.find((x) => x.names.en === at.province)
  const region = province?.region ?? at.region
  const here = province ? known.filter((x) => x.at === province) : []
  const shown = (province && here.length ? here : region ? inRegion(region) : []).map((x) => x.p)
  const provincesHere = region ? PROVINCES.filter((x) => x.region === region && known.some((y) => y.at === x)) : []
  const sorted = [...PROVINCES].sort((a, b) => pick(a.names, lang).localeCompare(pick(b.names, lang), lang))
  return (
    <>
      <TopicGrid
        id="pray-area-title"
        title={w.areaTitle}
        options={REGIONS.map((id) => ({ id, icon: ICON[id], label: w.region[id], count: inRegion(id).length, countLabel: countLabel(inRegion(id).length) }))}
        value={region}
        onChange={(r) => choose(r, null)}
        most={7}
      />
      <label className="shelf-filter shelf-picker">
        <span className="small muted">{w.province}</span>
        <select value={province?.names.en ?? ''} onChange={(e) => choose(null, e.target.value || null)}>
          <option value="">{w.pickProvince}</option>
          {sorted.map((x) => {
            const n = known.filter((y) => y.at === x).length
            return (
              <option key={x.names.en} value={x.names.en}>
                {t(x.names)}
                {n > 0 && ` (${n})`}
              </option>
            )
          })}
        </select>
        <span className="small muted">{w.areaNote}</span>
      </label>
      {provincesHere.length > 1 && (
        <div className="system-pills" role="group" aria-label={region ? w.region[region] : undefined}>
          {provincesHere.map((x) => (
            <button key={x.names.en} type="button" className={`person-chip${x === province ? ' active' : ''}`} aria-pressed={x === province} onClick={() => choose(region, x === province ? null : x.names.en)}>
              {t(x.names)} ({known.filter((y) => y.at === x).length})
            </button>
          ))}
        </div>
      )}
      {region && (
        <div className="shelf-area" role="status" ref={answer}>
          {province && !here.length ? (
            <p className="shelf-note">
              {w.noneIn(t(province.names))} {w.nearIn(w.region[region])}
            </p>
          ) : (
            <p className="shelf-count">
              <strong>{w.placesIn(province ? t(province.names) : w.region[region], shown.length)}</strong>
            </p>
          )}
        </div>
      )}
      {shown.length > 0 && (
        <ShortShelf items={shown} resetKey={`${region}|${at.province}`}>
          {(l) => <div className="shelf-cards">{l.map(card)}</div>}
        </ShortShelf>
      )}
    </>
  )
}
