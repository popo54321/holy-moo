// Readings, in four tabs. The main tradition answers first, the
// subjects stand in the open, each other tradition is one closed line, and life periods and colours have a tab.
import { useEffect, useState, type ReactNode } from 'react'
import DateOnlyNote from '../../people/DateOnlyNote.tsx'
import { personLabel } from '../../people/people.ts'
import { usePersonChart } from '../../people/usePerson.ts'
import { FlagsFold } from '../../pages/readings/Flags.tsx'
import { LifeGlance } from '../../pages/readings/LifeGlance.tsx'
import SubjectView from '../../pages/readings/SubjectView.tsx'
import SystemsPage from '../../pages/readings/SystemsPage.tsx'
import { CultureReadings, Lucky } from '../../pages/readings/parts.tsx'
import { clearReadingAsk, peekReadingAsk } from '../../pages/readings/handoff.ts'
import { READINGS_PAGE_WORDS as W } from '../../pages/readings/words.ts'
import '../../pages/readings/readings.css'
import { SmallArtsBeside } from '../../pages/small/SmallArts.tsx'
import type { ArtId, CultureId } from '../../arts/ids.ts'
import { shortDate } from '../../i18n/dates.ts'
import { pick, tr, useLang } from '../../i18n/lang.ts'
import { hasLifePeriods } from '../../lifeperiods/lifePeriods.ts'
import LifePeriodsView from '../../lifeperiods/LifePeriodsView.tsx'
import { ElementGuideCard } from '../../planner/ElementGuide.tsx'
import { goTo } from '../../core/ui/goTo.ts'
import { AdjustRow, ChoiceList } from '../answer/AdjustRow.tsx'
import { Fold } from '../answer/Fold.tsx'
import { cultureName } from '../lens/lensLabel.ts'
import { CULTURE_EXTRA, isWide, lensCultures, useLens, wholeCultures } from '../lens/lens.ts'
import { FAMILIES, familyInfo, familyOf, groupOfArt, type FamilyId } from '../../systems/groups.ts'
import { SUBJECTS, type SubjectId } from '../../systems/subjects.types.ts'
import { SUBJECT_WORDS } from '../../systems/subjectWords.ts'
import { systemText } from '../../systems/systems.ts'
import { AddTradition } from '../main/Others.tsx'
import { mainArtOf, useMain } from '../main/main.ts'
import { PageTabs } from '../main/PageTabs.tsx'
import { askTab } from '../main/tabMemory.ts'
import { FurtherAhead } from './FurtherAhead.tsx'
import { keepSubject, subjectOf } from './readMemory.ts'
import { READ_WORDS } from './words.ts'
import '../../chart/chart.css'
import '../../people/people.css'
import './read.css'

const ICON: Record<SubjectId, string> = { love: '❤️', money: '💰', work: '💼', health: '🌿', family: '🏠' }
const foldId = (c: CultureId) => `read-other-${c}`

/** A part to open: a culture's readings, or one art of it. */
interface Target {
  culture: CultureId
  art: ArtId | null
}

export default function ReadNew({ onEdit }: { onEdit: () => void }) {
  const result = usePersonChart()
  const { person, index, chart } = result
  const [lang] = useLang()
  const w = pick(READ_WORDS, lang)
  const rw = pick(W, lang)
  const lens = useLens()
  const main = useMain()
  const wide = isWide(lens.lens)
  // What another page asked for opens its own tab: the main tradition's, or its line among the others.
  const [target, setTarget] = useState<Target | null>(() => {
    const asked = peekReadingAsk()
    if (!asked) return null
    askTab('read', asked.culture === main.culture ? 'main' : 'others')
    return { culture: asked.culture, art: asked.art ?? null }
  })
  const [turn, setTurn] = useState(0)
  useEffect(clearReadingAsk, [])
  const [subject, setSubjectNow] = useState<SubjectId | null>(() => (peekReadingAsk() ? null : subjectOf(person.id)))
  const [family, setFamily] = useState<FamilyId | 'all'>('all')
  // Whose bar was pressed, when it isn't the main tradition's: what opens is then that art's answer.
  const [barOf, setBarOf] = useState<ArtId | null>(null)
  const setSubject = (s: SubjectId | null, art: ArtId | null = null) => {
    keepSubject(person.id, s)
    setSubjectNow(s)
    setBarOf(art)
  }
  const openTab = (id: string, at: Target | null = null) => {
    askTab('read', id)
    setTarget(at)
    setTurn(turn + 1)
    window.scrollTo?.({ top: 0 })
  }
  const openPart = (culture: CultureId, art: ArtId | null = null) => openTab(culture === main.culture ? 'main' : 'others', { culture, art })
  const shown = () => setTarget(null)

  const name = person.form.name.trim() || undefined
  if (result.unfilled)
    return (
      <div className="read-page">
        <div className="card">
          <p>{rw.needsBirthDetails}</p>
          <button className="btn" onClick={onEdit}>
            {rw.enterBirthDetails}
          </button>
        </div>
      </div>
    )

  const others = lensCultures(lens.lens).filter((c) => c !== main.culture)
  const cultures = [main.culture, ...others]
  const lead = mainArtOf(lens.arts)
  // Numerology is read under Thai too, as on today's page.
  const extras = wide || lens.lens.startsWith('art:') ? [] : wholeCultures(lens.lens).flatMap((c) => CULTURE_EXTRA[c] ?? [])
  const every = [...new Set([...lens.arts, ...extras])]
  const arts = lead ? [lead, ...every.filter((a) => a !== lead)] : every
  const luckyMain = arts.filter((a) => groupOfArt(a) === main.culture)
  const luckyRest = arts.filter((a) => !luckyMain.includes(a))
  const sw = pick(SUBJECT_WORDS, lang)

  const readings = (c: CultureId): ReactNode => (
    <CultureReadings
      key={`${lens.lens}:${c}:${turn}`}
      lens={lens.lens}
      one={c}
      arts={lens.arts}
      chart={chart!}
      name={name}
      personId={person.id}
      focus={target?.culture === c ? target.art : null}
      onFocused={shown}
      foldExtra={{ title: w.extraTitle, note: w.extraNote }}
      elements={
        result.view && (
          <p>
            <button type="button" className="link mp-to" onClick={() => openTab('life')}>
              {w.elementsLink}
            </button>
          </p>
        )
      }
    />
  )

  const overview = () => (
    <>
      <div className="card mp-subjects" data-no-ask>
        <h3>
          {w.pickSubject}
        </h3>
        <div className="mp-subject-chips" role="group" aria-label={w.pickSubject}>
          {[null, ...SUBJECTS].map((s) => (
            <button key={s ?? 'all'} type="button" className={`person-chip${s === subject ? ' active' : ''}`} aria-pressed={s === subject} onClick={() => setSubject(s)}>
              <span aria-hidden="true">{s ? ICON[s] : '📜'} </span>
              {s ? sw.name[s] : w.all}
            </button>
          ))}
        </div>
      </div>
      {subject ? (
        <>
          <SubjectView
            key={`${subject}${barOf ?? ''}`}
            chart={chart!}
            person={result.view?.views ?? null}
            arts={arts}
            name={name}
            personId={person.id}
            start={subject}
            lead={arts.length > 1 ? (barOf ?? lead) : null}
            mainName={barOf ? systemText(barOf, lang).name : main.name}
            keepOpen={main.keepOpen}
            onArts={() => openTab('main')}
          />
          <FurtherAhead onPeriods={() => openTab('life')} />
        </>
      ) : (
        <>
          <LifeGlance chart={chart!} arts={arts} name={name} personId={person.id} onSubject={setSubject} />
          <FlagsFold key={person.id} chart={chart!} arts={arts} />
        </>
      )}
    </>
  )

  const listed = others.filter((c) => family === 'all' || familyOf(c).id === family)
  const families = FAMILIES.filter((f) => f.groups.some((g) => others.includes(g)))
  const othersTab = () => (
    <>
      <p className="small">{w.othersIntro(main.name)}</p>
      {families.length > 1 && others.length > 4 && (
        <AdjustRow className="read-adjust" title={rw.adjustTitle} summary={rw.showing(family === 'all' ? rw.everything : tr(familyInfo(family).name, lang))}>
          <ChoiceList label={rw.familyLabel} options={[{ id: 'all' as const, label: rw.everything }, ...families.map((f) => ({ id: f.id, label: tr(f.name, lang) }))]} value={family} onChange={setFamily} />
        </AdjustRow>
      )}
      {families
        .filter((f) => f.groups.some((g) => listed.includes(g)))
        .map((f) => (
          <div key={f.id} className="mp-family">
            {others.length > 4 && f.groups.length > 1 && (
              <details className="read-origin small">
                <summary>{tr(f.name, lang)}</summary>
                <p>{tr(f.origin, lang)}</p>
              </details>
            )}
            {f.groups
              .filter((c) => listed.includes(c))
              .map((c) => (
                <Fold
                  key={`${c}${turn}`}
                  id={foldId(c)}
                  className="mp-other"
                  title={w.readWay(cultureName(c, lang))}
                  note={lens.arts
                    .filter((a) => groupOfArt(a) === c)
                    .map((a) => systemText(a, lang).name)
                    .join(' · ')}
                  startOpen={target?.culture === c}
                >
                  <Arrive id={foldId(c)} on={target?.culture === c && !target.art} done={shown}>
                    {readings(c)}
                  </Arrive>
                </Fold>
              ))}
          </div>
        ))}
      {wide && (
        <Fold title={rw.howEachArtWorks} note={rw.howEachArtWorksNote} className="read-systems">
          <SystemsPage onPick={(id) => openPart(groupOfArt(id), id)} onPickGroup={(g) => openPart(g)} />
        </Fold>
      )}
    </>
  )

  const life = () => (
    <div className="read-more">
      {hasLifePeriods(arts) && <LifePeriodsView chart={chart!} arts={arts} />}
      <Fold title={w.luckMain} className="read-lucky">
        <Lucky chart={chart!} arts={luckyMain} />
        {luckyRest.length > 0 && (
          <Fold title={w.luckOthers} startOpen={main.keepOpen}>
            <Lucky chart={chart!} arts={luckyRest} />
          </Fold>
        )}
      </Fold>
      {result.view && lens.arts.includes('bazi') && (
        <Fold title={rw.elementsTitle} note={rw.elementsNote} className="read-elements">
          <ElementGuideCard person={result.view.views} lang={lang} ask />
        </Fold>
      )}
      <SmallArtsBeside question="birth" cultures={cultures} everything={wide} me={{ birth: chart!.input.date, chart: chart! }} prefix="read" />
    </div>
  )

  return (
    <div className="read-page">
      <DateOnlyNote />
      <p className="small read-who read-adjust">
        <b>{personLabel(person, index, lang)}</b> · {shortDate(person.form.date, lang)}
        {person.form.timeUnknown ? '' : ` ${person.form.time}`}{' '}
        <button className="link" onClick={onEdit}>
          {rw.editDetails}
        </button>
      </p>
      {result.error && (
        <div className="card error">
          {result.error}{' '}
          <button className="link" onClick={onEdit}>
            {rw.fixTheBirthDetails}
          </button>
        </div>
      )}
      {chart && (
        <PageTabs
          key={turn}
          page="read"
          label={w.readTabs}
          tabs={[
            { id: 'all', label: w.overview, body: overview },
            {
              id: 'main',
              label: main.name,
              body: () => (
                <>
                  {readings(main.culture)}
                  {!others.length && <AddTradition lang={lang} />}
                </>
              ),
            },
            others.length > 0 && { id: 'others', label: w.others, body: othersTab },
            { id: 'life', label: w.life, body: life },
          ]}
        />
      )}
    </div>
  )
}

/** Goes to a part once it is drawn, when another page asked for it. */
function Arrive({ id, on, done, children }: { id: string; on: boolean; done: () => void; children: ReactNode }) {
  const [asked] = useState(on)
  useEffect(() => {
    if (!asked) return
    goTo(id)
    done()
  })
  return children
}
