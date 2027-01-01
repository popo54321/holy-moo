// Finding the direction: the phone's compass, or typed by hand.
import { useId, useMemo, useState } from 'react'
import { useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { ChoiceList } from '../../core/ui/answer/AdjustRow.tsx'
import { Fold } from '../../core/ui/answer/Fold.tsx'
import NumberInput from '../../core/ui/NumberInput.tsx'
import { facingFrom, roundHalf, sittingFrom, type Stance } from '../../sections/compass/heading.ts'
import { MountainRing } from '../../sections/compass/chart.tsx'
import { allMountains, mountainOf } from '../../sections/compass/reading.ts'
import type { CompassWindow } from '../../sections/compass/sensor.ts'
import { useCompass } from './useCompass.ts'
import { COMPASS_WORDS } from './words.ts'
import { DirectionField } from '../../shared/shelf/DirectionField.tsx'
import { SHELF_NEW_WORDS } from '../../shared/shelf/words.ts'
import { STANCES, deg } from './degrees.ts'

/** The compass face: the luopan ring turned so that it lines up with the world, and a fixed mark for where the top of the phone points. */
function Dial({ heading }: { heading: number }) {
  return (
    <div className="compass-dial">
      <span className="compass-pointer" aria-hidden="true" />
      <div className="compass-rose" style={{ transform: `rotate(${180 - heading}deg)` }}>
        <MountainRing facing={heading} size={240} />
      </div>
    </div>
  )
}

export function FindCard({ stance, setStance, onUse, win, condo }: { condo: boolean; stance: Stance; setStance: (s: Stance) => void; onUse: (facing: number) => void; win?: CompassWindow }) {
  const [lang] = useLang()
  const w = useWords(COMPASS_WORDS)
  const c = useCompass(win)
  const nw = useWords(SHELF_NEW_WORDS).sides
  // The names of the directions are offered at once, and none is chosen for the reader.
  const [picked, setPicked] = useState(false)
  const [typed, setTyped] = useState(180)
  const titleId = useId()
  const failed = c.status === 'none' || c.status === 'denied' || c.status === 'relative'
  const mountains = useMemo(() => allMountains(lang), [lang])
  const typedFacing = facingFrom(typed, stance)
  const typedM = mountainOf(typed, lang)
  const line = (h: number) => {
    const m = mountainOf(h, lang)
    const front = mountainOf(facingFrom(h, stance), lang)
    const back = mountainOf(sittingFrom(facingFrom(h, stance)), lang)
    return { m, front, back }
  }
  const live = c.status === 'live' && c.heading !== null ? line(c.heading) : null
  const status = c.status === 'asking' ? w.asking : c.status === 'waiting' ? w.waiting : c.status === 'denied' ? w.denied : c.status === 'none' ? w.none : c.status === 'relative' ? w.relative : null
  return (
    <section className="card compass-card" aria-labelledby={titleId}>
      <h3 id={titleId}>🧭 {condo ? w.findTitleCondo : w.findTitle}</h3>
      <p className="small">{(condo ? w.holdShortCondo : w.holdShort)[stance]}</p>
      {live && c.heading !== null ? (
        <div className="compass-live">
          <Dial heading={c.heading} />
          <div className="compass-read">
            <p className="compass-big">{w.pointing(live.m.dir, live.m.slice, deg(c.heading))}</p>
            <p className="compass-term">
              <span className="cn">{live.m.zh}</span> {live.m.pinyin} · {live.m.code}
            </p>
            <p>{w.gives(live.front.dir, live.back.dir)}</p>
            {!c.flat && <p className="compass-warn small" role="status">{w.tilt}</p>}
            {c.calibrate && <p className="compass-warn small" role="status">{w.calibrate}</p>}
            <p className="btn-row">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const h = c.heading
                  if (h === null) return
                  c.stop()
                  onUse(roundHalf(facingFrom(h, stance)))
                }}
              >
                {w.useThis}
              </button>
            </p>
          </div>
        </div>
      ) : (
        <>
          {status && (
            <p className={`small${failed ? ' compass-warn' : ''}`} role="status">
              {status}
            </p>
          )}
          {c.status !== 'asking' && c.status !== 'waiting' && (
            <p className="btn-row">
              <button type="button" className={failed ? 'btn secondary' : 'btn'} onClick={c.start}>
                {c.status === 'idle' ? w.start : w.startAgain}
              </button>
            </p>
          )}
        </>
      )}
      <div className="compass-typed">
        <h4>{nw.pickTitle}</h4>
        <ChoiceList label={nw.which} options={STANCES.map((id) => ({ id, label: w.typedIs[id] }))} value={stance} onChange={setStance} />
        <>
            <DirectionField label={w.typedIs[stance]} value={picked ? typed : undefined} onChange={(v) => {
              setPicked(v !== undefined)
              if (v !== undefined) setTyped(v)
            }} />
            <Fold title={nw.exact}>
              <label className="compass-field">
                <span>{w.degreesLabel}</span>
                <NumberInput min={0} max={359.5} step={0.5} size={7} value={typed} onValue={(v) => { setTyped(v); setPicked(true) }} />
                <span className="small muted">{w.degreesHelp}</span>
              </label>
              <label className="compass-field">
                <span>{w.pickLabel}</span>
                <select value={typedM.index} onChange={(e) => { setTyped(mountains[Number(e.target.value)].centre); setPicked(true) }}>
                  {mountains.map((m) => (
                    <option key={m.index} value={m.index}>
                      {w.mountainOption(m.dir, m.slice, m.zh, deg(m.from), deg(m.to))}
                    </option>
                  ))}
                </select>
              </label>
            </Fold>
          </>
        {picked && <p>{w.typedGives(mountainOf(typedFacing, lang).dir, deg(typedFacing), mountainOf(sittingFrom(typedFacing), lang).dir)}</p>}
        <p className="btn-row">
          <button type="button" className={failed || c.status === 'idle' ? 'btn' : 'btn secondary'} disabled={!picked} onClick={() => onUse(roundHalf(typedFacing))}>
            {w.useThis}
          </button>
        </p>
      </div>
    </section>
  )
}
