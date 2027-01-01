// One place to pray: what to ask for there, what to bring and how to get there.
import { traditionsOfPlace } from '../../sections/pray/traditions.ts'
import { useLang } from '../../i18n/lang.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import { DEITIES, deitiesOf, type DeityId } from '../../sections/pray/deities.ts'
import { FIRST_VISIT, visitKindOf } from '../../sections/pray/firstVisit.ts'
import { thanksOf } from '../../sections/pray/thanks.ts'
import { BIRTH_CHEDIS } from '../../sections/birth/chedis.ts'
import { Fold } from '../../core/ui/answer/Fold.tsx'
import type { Place } from '../../sections/pray/types.ts'
import type { Both } from '../../sections/content.types.ts'
import type { TabProps } from '../../sections/types.ts'
import { PlaceChants } from '../chants/PlaceChants.tsx'
import { Lines, Part, ShelfDetail, Sources } from '../../shared/entries/Shelf.tsx'
import { mapLink } from './filters.ts'
import { PRAY_WORDS } from './words.ts'
import { WISH_ICON } from './wishIcons.ts'

/** The twelve birth-year relic towers. */
const BIRTH_YEAR = new Set(Object.values(BIRTH_CHEDIS).map((c) => c.place))

export function PlaceDetail({ p, all, onBack, onDeity, go }: { p: Place; /** Every place, the world's too. */ all: readonly Place[]; onBack: () => void; onDeity: (id: DeityId) => void; go?: TabProps['go'] }) {
  const [lang] = useLang()
  const w = useWords(PRAY_WORDS)
  const t = useBoth()
  const other = lang === 'th' ? p.names.en : p.names.th
  const thanks = thanksOf(p)
  const visit = visitKindOf(p)
  // Nobody is worshipped at a lucky spot, so its page doesn't say "pray" (J102).
  const spot = p.kind === 'folk-spot'
  const facts = ([['hours', p.hours], ['fee', p.fee], ['getThere', p.getThere]] as const).filter((x): x is readonly ['hours' | 'fee' | 'getThere', Both] => !!x[1])
  // The gods with other places to see as well.
  const shared = deitiesOf(p.id).filter((id) => all.some((x) => x.id !== p.id && deitiesOf(x.id).includes(id)))
  const local = p.names.local?.map((n) => n.text) ?? []
  return (
    <ShelfDetail title={t(p.names)} sub={`${w.kind[p.kind]} · ${t(p.region)}, ${w.countries[p.country]} · ${w.alsoCalled}: ${[other, ...local].join(' · ')}`} onBack={onBack} origins={traditionsOfPlace(p)}>
      <Part title={w.why}>
        <p>{t(p.why)}</p>
        {BIRTH_YEAR.has(p.id) && (
          <>
            <p>{w.birthYear}</p>
            {go && (
              <p>
                <button type="button" className="btn secondary pray-birth-year" onClick={() => go('birthday')}>
                  {w.findBirthYear}
                </button>
              </p>
            )}
          </>
        )}
        {p.askFor.length > 0 && (
          <p className="pray-wishes">
            {p.askFor.map((x) => (
              <span key={x} className="shelf-tag small">
                {WISH_ICON[x]} {w.wish[x]}
              </span>
            ))}
          </p>
        )}
        <p className="small muted">{w.beliefNote}</p>
      </Part>
      <Part title={spot ? w.story : w.whoIsThere}>
        <p>{t(p.deity)}</p>
        {shared.length > 0 && (
          <div className="btn-row shelf-offers">
            {shared.map((id) => (
              <button key={id} type="button" className="btn secondary" onClick={() => onDeity(id)}>
                {w.morePlaces(t(DEITIES[id].names))}
              </button>
            ))}
          </div>
        )}
      </Part>
      {visit && (
        <Fold title={w.firstVisit[visit]}>
          <div className="card pray-first">
            <ol>
              {FIRST_VISIT[visit].steps.map((s) => (
                <li key={s.en}>{t(s)}</li>
              ))}
            </ol>
            <p className="small muted">{w.firstVisitNote}</p>
          </div>
        </Fold>
      )}
      <Part title={spot ? w.whatToDo : w.howToPray}>
        <ol>
          {p.howToPray.map((s) => (
            <li key={s.en}>{t(s)}</li>
          ))}
        </ol>
      </Part>
      {go && <PlaceChants place={p} go={go} />}
      {p.offerings.length > 0 && (
        <Part title={spot ? w.toBring : w.offerings}>
          <Lines items={p.offerings.map(t)} />
        </Part>
      )}
      <Part title={w.etiquette}>
        <Lines items={p.etiquette.map(t)} />
      </Part>
      {p.dont && (
        <Part title={w.dont}>
          <Lines items={p.dont.map(t)} />
        </Part>
      )}
      {thanks.lines.length > 0 && (
        <Part title={w.thanks}>
          <Lines items={thanks.lines.map(t)} />
          {thanks.common && <p className="small muted">{w.thanksCommon}</p>}
        </Part>
      )}
      <Part title={w.beforeYouGo} tone="care">
        {facts.length > 0 && (
          <dl className="pray-facts">
            {facts.map(([id, text]) => (
              <div key={id}>
                <dt>{w[id]}</dt>
                <dd>{t(text)}</dd>
              </div>
            ))}
          </dl>
        )}
        {p.visitNote && <p>{t(p.visitNote)}</p>}
        <p className="small">{spot ? w.spotNotice : w.notice}</p>
        <p>
          <a className="btn secondary pray-map" href={mapLink(p)} target="_blank" rel="noreferrer">
            {w.map}
          </a>
        </p>
      </Part>
      <Sources sources={[...p.sources, ...(visit ? FIRST_VISIT[visit].sources : []), ...thanks.sources]} />
    </ShelfDetail>
  )
}
