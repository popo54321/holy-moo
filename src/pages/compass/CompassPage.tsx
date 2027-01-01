// Feng shui compass (羅盤, J9). Answer first (J18, J20): one card that finds the direction (the
// phone's compass, or a direction typed in) and then turns into the house reading; where the
// reading is taken from and when the home was built sit behind Adjust; the star chart and the full
// reading are behind "Why?", and how to hold the phone, front and back, the 24 directions and when
// the compass reads wrong each fold up. Every reading comes from the Flying Stars art's own code
// (src/sections/compass/reading.ts).
import { typedYear } from '../../i18n/years.ts'
import { useMemo, useState } from 'react'
import { useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { usePersonChart } from '../../people/usePerson.ts'
import { useLens } from '../../shared/lens/lens.ts'
import { lensLabel } from '../../shared/lens/lensLabel.ts'
import { AdjustRow, ChoiceList } from '../../core/ui/answer/AdjustRow.tsx'
import { Fold } from '../../core/ui/answer/Fold.tsx'
import type { TabProps } from '../../sections/types.ts'
import { ShelfIntro } from '../../shared/entries/Shelf.tsx'
import type { Stance } from '../../sections/compass/heading.ts'
import { houseAnswer, houseSections, measureNote, periodFor, saveHouse } from '../../sections/compass/reading.ts'
import type { CompassWindow } from '../../sections/compass/sensor.ts'
import { Elsewhere } from './Elsewhere.tsx'
import { COMPASS_WORDS } from './words.ts'
import './compass.css'
import { ShelfNotice } from '../../shared/shelf/ListParts.tsx'
import { AnswerCard, Why } from './AnswerCard.tsx'
import { FindCard } from './FindCard.tsx'
import { STANCES, deg } from './degrees.ts'

/** `win` lets the tests hand in a fake window with a made-up compass. */
export default function CompassPage({ go, win }: TabProps & { win?: CompassWindow }) {
  const [lang] = useLang()
  const w = useWords(COMPASS_WORDS)
  const lens = useLens()
  const { chart, name, person } = usePersonChart()
  const [stance, setStance] = useState<Stance>('front')
  const [yearText, setYearText] = useState('')
  const [condo, setCondo] = useState(false)
  const [facing, setFacing] = useState<number | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const year = typedYear(yearText)
  const per = periodFor(year)
  const summary = w.summary({ condo, stance, year, from: per.from, to: per.to })
  const answer = useMemo(() => (facing === null ? null : houseAnswer(facing, per.period, lang, chart ?? null, year)), [facing, per.period, lang, chart, year])
  const sections = useMemo(() => (answer ? houseSections(answer, w.homeName, lang, chart ?? null) : []), [answer, w.homeName, lang, chart])
  return (
    <div className="shelf-page compass-page" data-ask-in={answer ? `${(condo ? w.answerTitleCondo : w.answerTitle)(answer.facing.dir, deg(answer.facingDeg))} · ${summary}` : undefined}>
      <ShelfIntro pose="compass" cowAlt={w.cowAlt} title={w.title} notice={w.notice} noticeBelow>
        <p>{w.intro}</p>
        {!lens.has('flyingstars') && <p className="small">{w.lensNote(lensLabel(lens.lens, lang))}</p>}
      </ShelfIntro>
      <AdjustRow summary={summary} title={w.adjustTitle}>
        <ChoiceList label={w.homeType} options={[{ id: 'house', label: w.house }, { id: 'condo', label: w.condo }]} value={condo ? 'condo' : 'house'} onChange={(v) => { setCondo(v === 'condo'); setSaved(null) }} />
        <ChoiceList label={w.stanceLabel} options={STANCES.map((id) => ({ id, label: (condo ? w.stanceCondo : w.stance)[id] }))} value={stance} onChange={setStance} />
        <label>
          {w.yearLabel}
          <input type="text" inputMode="numeric" placeholder={w.yearExample} value={yearText} onChange={(e) => setYearText(e.target.value.replace(/\D/g, '').slice(0, 4))} />
        </label>
        <p className="small">{year ? w.periodLine(per.from, per.to, per.period) : w.yearHelp(per.from, per.to)}</p>
      </AdjustRow>
      {answer ? (
        <AnswerCard
          a={answer}
          condo={condo}
          w={w}
          lang={lang}
          name={name}
          saved={saved}
          go={go}
          onAgain={() => {
            setFacing(null)
            setSaved(null)
          }}
          onSave={() => setSaved(saveHouse(person.id, answer, w.homeName, year, condo))}
        />
      ) : (
        <FindCard condo={condo} stance={stance} setStance={setStance} onUse={setFacing} win={win} />
      )}
      {answer && (
        <Fold main title={w.why} openTitle={w.whyOpen}>
          <Why key={`${answer.facingDeg}-${answer.period}`} a={answer} w={w} lang={lang} sections={sections} />
        </Fold>
      )}
      {answer && (
        <Fold key={answer.facingDeg} title={w.elsewhereTitle} className="world-fold">
          <Elsewhere facing={answer.facingDeg} />
        </Fold>
      )}
      <Fold title={w.howHoldTitle}>
        {w.howHold.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="small muted">{measureNote(lang, condo)}</p>
      </Fold>
      <Fold title={w.frontBackTitle}>
        {w.frontBack.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="compass-term">{w.frontBackTerm}</p>
      </Fold>
      <Fold title={w.mountainsTitle}>
        <p>{w.mountains}</p>
      </Fold>
      <Fold title={w.wrongTitle}>
        {w.wrong.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </Fold>
      <ShelfNotice>{w.notice}</ShelfNotice>
    </div>
  )
}
