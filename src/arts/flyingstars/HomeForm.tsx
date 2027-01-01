// The form for one home: its name, direction, door and year.
import { useState } from 'react'
import { typedYear, yearIn } from '../../i18n/years.ts'
import { mountainAt, mountainLabel, natalChart, norm, periodOfYear, periodStart, type Star } from './flyingstars.ts'
import { MountainRing } from './FsGrid.tsx'
import { PLACE_WORDS } from './placeWords.ts'
import { ROOM_WORDS } from './roomWords.ts'
import { ChoiceList } from '../../core/ui/answer/AdjustRow.tsx'
import { homeFront, type Home } from './home.ts'
import { FLYINGSTARS_WORDS } from './words.ts'
import { PLAIN_FS_VIEW } from './plainView.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import './flyingstars.css'
import { FLYINGSTARS_VIEW_WORDS as W } from './viewWords.ts'
import { DirectionField } from '../../shared/shelf/DirectionField.tsx'
import { SHELF_NEW_WORDS } from '../../shared/shelf/words.ts'

const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as Star[]

/** Typed degrees as a bearing, or nothing when the box is empty or can't be read. */
const degrees = (t: string) => (t.trim() !== '' && Number.isFinite(Number(t)) ? norm(Number(t)) : undefined)

export function HomeForm({ home, fresh, onSave, onCancel }: { home: Home; /** Not saved yet: its direction is only a start, which nobody picked. */ fresh: boolean; onSave: (h: Home) => void; onCancel: () => void }) {
  const [lang] = useLang()
  const w = pick(FLYINGSTARS_WORDS, lang)
  const pv = PLAIN_FS_VIEW[lang]
  const th = lang === 'th'
  const [h, setH] = useState<Home>(home)
  const [yearText, setYearText] = useState(home.year ? String(yearIn(home.year, lang)) : '')
  const facing = norm(Number.isFinite(h.facing) ? h.facing : 0)
  const rw = ROOM_WORDS[lang]
  const [entranceText, setEntranceText] = useState(home.entrance === undefined ? '' : String(home.entrance))
  const pw = PLACE_WORDS[lang]
  const [doorText, setDoorText] = useState(home.door === undefined ? '' : String(home.door))
  // The form asks for the direction by name, and never saves one nobody picked.
  const nw = SHELF_NEW_WORDS[lang].sides
  const [picked, setPicked] = useState(!fresh)
  const [short, setShort] = useState(false)
  const byDoor = h.kind === 'condo' && !!h.shut && degrees(doorText) !== undefined
  const doorField = <DirectionField unknown label={pw.doorLabel.replace(/ ?\([^)]*\)/, '')} help={pw.doorHelp} value={degrees(doorText)} onChange={(deg) => setDoorText(deg === undefined ? '' : String(deg))} />
  const save = () => {
    if (!picked && !byDoor) return setShort(true)
    const { kind, entrance: _, door: _door, shut, ...rest } = h
    const entrance = degrees(entranceText)
    const door = degrees(doorText)
    onSave({ ...rest, name: h.name.trim() || pick(W).home, facing: !picked && byDoor ? door! : facing, ...(kind === 'condo' ? { kind, ...(entrance === undefined ? {} : { entrance }), ...(door === undefined ? {} : { door }), ...(shut ? { shut } : {}) } : {}) })
  }
  // A condo whose balcony stays shut shows the chart by its own door, as the page will read it.
  const front = homeFront({ ...h, facing, door: degrees(doorText) })
  const c = natalChart(h.period, front)
  const fm = mountainAt(front)
  const off = Math.abs(Math.round(c.offset * 10) / 10)
  const label = (m: typeof fm) => (th ? `${w.palace[m.palace]} ${(m.index % 3) + 1}` : `${m.pinyin}, ${mountainLabel(m)}`)
  return (
    <div className="fs-form" data-no-ask>
      <ChoiceList label={rw.homeType} options={[{ id: 'house', label: rw.house }, { id: 'condo', label: rw.condo }]} value={h.kind ?? 'house'} onChange={(v) => setH({ ...h, kind: v === 'condo' ? 'condo' : undefined })} />
      <ChoiceList label={pw.studioLabel} options={[{ id: 'rooms', label: pw.studio.rooms }, { id: 'one', label: pw.studio.one }]} value={h.studio ? 'one' : 'rooms'} onChange={(v) => setH({ ...h, studio: v === 'one' ? true : undefined })} />
      <ChoiceList label={pw.rentLabel} options={[{ id: 'own', label: pw.rent.own }, { id: 'rent', label: pw.rent.rent }]} value={h.rent ? 'rent' : 'own'} onChange={(v) => setH({ ...h, rent: v === 'rent' ? true : undefined })} />
      {h.kind === 'condo' && <ChoiceList label={pw.shutLabel} options={[{ id: 'open', label: pw.shut.open }, { id: 'shut', label: pw.shut.shut }]} value={h.shut ? 'shut' : 'open'} onChange={(v) => setH({ ...h, shut: v === 'shut' ? true : undefined })} />}
      <div className="controls">
        <label>
          {pick(W).name}
          <input value={h.name} onChange={(e) => setH({ ...h, name: e.target.value })} />
        </label>
        {h.kind === 'condo' && h.shut && doorField}
        {byDoor ? (
          <p className="small wide">{nw.noBalcony}</p>
        ) : (
          <DirectionField
            label={(h.kind === 'condo' ? rw.condoFacing : pv.facingLabel).replace(/ ?\([^)]*\)/, '')}
            value={picked ? facing : undefined}
            missing={short ? nw.first : undefined}
            onChange={(deg) => {
              setPicked(deg !== undefined)
              setShort(false)
              setH({ ...h, facing: deg ?? 180 })
            }}
          />
        )}
        {h.kind === 'condo' && (
          <>
            <DirectionField unknown label={rw.entranceLabel.replace(/ ?\([^)]*\)/, '')} help={rw.entranceHelp} value={degrees(entranceText)} onChange={(deg) => setEntranceText(deg === undefined ? '' : String(deg))} />
            {!h.shut && doorField}
          </>
        )}
        <label>
          {pick(W).yearBuiltOrMoved}
          <input
            type="text"
            inputMode="numeric"
            placeholder={pick(W).yearExample}
            value={yearText}
            onChange={(e) => {
              const t = e.target.value.replace(/\D/g, '').slice(0, 4)
              setYearText(t)
              const y = typedYear(t)
              if (y) setH({ ...h, year: y, period: periodOfYear(y) })
            }}
          />
        </label>
        <label>
          {pv.periodLabel} <span className="cn muted">元運</span>
          <select value={h.period} onChange={(e) => setH({ ...h, period: Number(e.target.value) as Star })}>
            {PERIODS.map((p) => {
              const s = periodStart(p, h.year ?? 2030)
              return (
                <option key={p} value={p}>
                  {pv.periodOption(s, s + 19, p)}
                </option>
              )
            })}
          </select>
        </label>
      </div>
      {(picked || byDoor) && <div className="fs-form-body">
        <MountainRing facing={front} />
        <div className="small">
          <p>
            <b>{pv.faces(w.palace[fm.palace], `${Math.round(front * 10) / 10}°`)}</b>{' '}
            {c.method === 'replacement' ? pv.adjusted(off) : pv.usual}
            {c.voidLine && ` ${pv.onLine}`}
          </p>
          <p className="muted">
            {th ? (
              <>
                ทิศย่อย <span className="cn">{fm.zh}</span> ({label(fm)}) หลังบ้านอยู่ที่ <span className="cn">{c.sitting.zh}</span> ({label(c.sitting)}) คือ <span className="cn">{c.sitting.zh}山{c.facing.zh}向</span>{' '}
                {c.method === 'replacement' ? `เอียงไปทาง ${c.leansTo.zh} ใช้ผังแทนดาว (替卦)` : 'ใช้ผังปกติ (下卦)'}
                {c.voidLine && ` (${c.voidLine === 'major' ? '大空亡' : '小空亡'})`}
              </>
            ) : (
              <>
                Mountain <span className="cn">{fm.zh}</span> ({label(fm)}); the back sits in <span className="cn">{c.sitting.zh}</span> ({label(c.sitting)}): <span className="cn">{c.sitting.zh}山{c.facing.zh}向</span>,{' '}
                {c.method === 'replacement' ? `leaning to ${c.leansTo.zh}, replacement chart 替卦` : 'normal chart 下卦'}
                {c.voidLine && ` (${c.voidLine === 'major' ? '大空亡' : '小空亡'})`}.
              </>
            )}
          </p>
          <p className="muted">{pv.measure}</p>
          {h.kind === 'condo' && <p className="muted">{pw.condoMeasure}</p>}
        </div>
      </div>}
      <div className="fs-form-buttons">
        <button className="btn" onClick={save}>{pick(W).save}</button>{' '}
        <button className="btn secondary" onClick={onCancel}>{pick(W).cancel}</button>
      </div>
    </div>
  )
}
