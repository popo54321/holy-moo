// Places to pray (ROADMAP step 13): which temple or shrine to visit to ask for
// what, and how to pray there; Thailand first, then the rest of Asia, then the world's in the fold.
// Lucky spots (statues, stones, streets) stand under a heading of their own, in the list and in the fold (J102).
// The search (search.ts) and the topic (what to ask for) are the main ways in, both in view over the
// list (ROADMAP J47); the god, the tradition and the country are second filters, behind Adjust.
// A card shows the first line of why people go; a place's page has the rest.
// The data is in src/sections/pray/data.ts.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { isOwn, type CultureFilter } from '../../shared/lens/lens.ts'
import LensNote from '../../shared/lens/LensNote.tsx'
import { filterLabel } from '../../shared/lens/lensLabel.ts'
import { useCultureFilter } from '../../shared/lens/useCultureFilter.ts'
import { PRAY_WORLD } from '../../sections/world.ts'
import { useFollowed } from '../../shared/lens/customs.ts'
import { sortWorld, useWorld } from '../../shared/lens/useWorld.ts'
import { useFolds } from '../shelf/useFolds.ts'
import { ShelfResults } from '../shelf/ShelfResults.tsx'
import { keepTyped } from '../shelf/keepTyped.ts'
import { PRAY_ORIGINS, traditionsOfPlace } from '../../sections/pray/traditions.ts'
import { useLang } from '../../i18n/lang.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import { DEITIES, DEITY_IDS, deitiesOf, type DeityId } from '../../sections/pray/deities.ts'
import { FIRST_VISIT, visitKindOf } from '../../sections/pray/firstVisit.ts'
import { firstLine } from '../../sections/pray/firstLine.ts'
import { thanksOf } from '../../sections/pray/thanks.ts'
import { BIRTH_CHEDIS } from '../../sections/birth/chedis.ts'
import { Fold } from '../../shared/answer/Fold.tsx'
import { PLACES } from '../../sections/pray/data.ts'
import { PRAY_WISHES, type Country, type Place, type PrayWish } from '../../sections/pray/types.ts'
import type { Both } from '../../sections/content.types.ts'
import type { TabProps } from '../../sections/types.ts'
import { PlaceChants } from '../chants/PlaceChants.tsx'
import { Lines, OriginPicker, Part, Picker, ShelfAdjust, ShelfCard, ShelfDetail, ShelfIntro, ShelfSearch, Sources, Topics } from '../shelf/Shelf.tsx'
import { useOpenEntry } from '../shelf/useOpenEntry.ts'
import { filterPlaces, mapLink, placeCountries, wishCounts } from './filters.ts'
import { clearPlaceAsk, peekPlaceAsk } from './handoff.ts'
import { searchPlaces } from './search.ts'
import { PRAY_WORDS } from './words.ts'
import './pray.css'
import { ORIGIN_NAMES, originsIn, type OriginId } from '../../systems/regions.ts'
import { Mark } from '../../proto/Mark.tsx'
import { PageTabs } from '../../proto/PageTabs.tsx'
import { isNew } from '../../proto/proto.ts'
import { ByProvince } from '../../proto/shelf/ByProvince.tsx'
import { ShelfNotice } from '../../proto/shelf/ListParts.tsx'
import { askArea } from '../../proto/shelf/provinceAsk.ts'
import { provinceNamed } from '../../proto/shelf/provinces.ts'
import { useTabs } from '../../proto/shelf/useTabs.ts'
import { SHELF_NEW_WORDS } from '../../proto/shelf/words.ts'

/** An icon per topic, beside its name on the topic buttons. */
const WISH_ICON: Record<PrayWish, string> = {
  love: '💗',
  work: '💼',
  money: '💰',
  luck: '🍀',
  study: '📚',
  health: '🩺',
  children: '👶',
  safety: '🧳',
  protection: '🛡️',
  court: '⚖️',
  house: '🏠',
  visa: '✈️',
  charm: '✨',
  anything: '🙏',
}

/** The twelve birth-year relic towers. */
const BIRTH_YEAR = new Set(Object.values(BIRTH_CHEDIS).map((c) => c.place))

/** Offered when a search finds nothing. */
const COMMON: DeityId[] = ['ganesha', 'guanyin', 'wessuwan', 'brahma', 'lakshmi']

function PlaceDetail({ p, all, onBack, onDeity, go }: { p: Place; /** Every place, the world's too. */ all: readonly Place[]; onBack: () => void; onDeity: (id: DeityId) => void; go?: TabProps['go'] }) {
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

export default function PrayPage({ go }: Partial<TabProps>) {
  const [lang] = useLang()
  const w = useWords(PRAY_WORDS)
  const t = useBoth()
  const [query, setQuery] = useState('')
  const [deity, setDeity] = useState<DeityId | null>(null)
  // Starts on the tradition chosen in the header, in whatever country its places stand (ROADMAP J22).
  // The rest of the world's places come once the page has drawn (J100).
  const { places: world } = useWorld(PRAY_WORLD)
  const nw = useWords(SHELF_NEW_WORDS)
  const [tabKey, openTab] = useTabs('pray')
  useFollowed()
  const folds = useFolds()
  const every = world.length ? [...PLACES, ...world] : PLACES
  const origins = originsIn([...PRAY_ORIGINS, ...world.flatMap((p) => p.origins)])
  const [tradition, setTradition] = useCultureFilter(origins)
  const names = ORIGIN_NAMES[lang]
  const [country, setCountry] = useState<Country | null>(null)
  const [wish, setWish] = useState<PrayWish | null>(null)
  // The topic buttons fill most of a phone's screen, so choosing one brings its list into view.
  const chosen = useRef<HTMLParagraphElement>(null)
  const pickedWish = useRef(false)
  useEffect(() => {
    if (pickedWish.current && wish) chosen.current?.scrollIntoView?.({ block: 'nearest' })
    pickedWish.current = false
  }, [wish])
  // Another page (ปีชง, Your birthday) can ask for one place to be open.
  const [open, show] = useOpenEntry(peekPlaceAsk)
  useEffect(clearPlaceAsk, [])
  const clear = () => {
    setTradition(null)
    setCountry(null)
    setWish(null)
    setDeity(null)
  }
  const reset = () => {
    setQuery('')
    clear()
  }
  // From a place to every place with the same god.
  const showDeity = (id: DeityId) => {
    reset()
    setDeity(id)
    show(null)
    if (isNew()) openTab('wish')
  }
  const place = open ? every.find((p) => p.id === open) : undefined
  if (place)
    return (
      <div className="shelf-page pray-page">
        <PlaceDetail p={place} all={every} go={go} onBack={() => show(null)} onDeity={showDeity} />
      </div>
    )

  // Every country is offered. Picking one where the tradition or the god has no place drops that filter.
  const pickCountry = (c: Country | null) => {
    if (c && !filterPlaces(every, c, null, tradition, deity).length) {
      if (!filterPlaces(every, c, null, tradition).length) setTradition(null)
      setDeity(null)
    }
    setCountry(c)
  }
  const pickTradition = (x: CultureFilter<OriginId>) => {
    if (country && !filterPlaces(every, country, null, x).length) setCountry(null)
    if (deity && !filterPlaces(every, null, null, x, deity).length) setDeity(null)
    setTradition(x)
  }
  const pickWish = (x: PrayWish | null) => {
    pickedWish.current = true
    setWish(x)
  }
  const pickDeity = (x: DeityId | null) => {
    if (x && !filterPlaces(every, country, null, tradition, x).length) {
      setCountry(null)
      setTradition(null)
    }
    setDeity(x)
  }
  const { found: all, meant, near } = searchPlaces(PLACES, query)
  const elsewhere = searchPlaces(world, query).found
  const keep = (l: readonly Place[], of: CultureFilter<OriginId>) => filterPlaces(l, country, wish, of, deity)
  // A country picked by hand shows all it has, so nothing of it waits in the fold.
  const { shown: matching, rest } = country && !tradition ? { shown: keep([...all, ...elsewhere], null), rest: [] } : sortWorld(all, elsewhere, tradition, keep, traditionsOfPlace)
  const { shown: places, outside } = keepTyped(all, matching, query)
  const counts = wishCounts(tradition || country ? every : [...PLACES, ...world.filter((p) => isOwn({ origins: p.origins }))], country, tradition, deity)
  const deityCounts = DEITY_IDS.map((id) => ({ id, n: every.filter((p) => deitiesOf(p.id).includes(id)).length }))
  const on = [filterLabel(tradition, names, lang), deity && t(DEITIES[deity].names), wish && `${WISH_ICON[wish]} ${w.wish[wish]}`, country && w.countries[country]].filter((x): x is string => !!x)
  const card = (p: Place) => (
    <ShelfCard key={p.id} title={t(p.names)} sub={[...(p.origins ? [p.origins.map((o) => names[o]).join(', ')] : []), w.kind[p.kind], `${t(p.region)}, ${w.countries[p.country]}`].join(' · ')} text={t(firstLine(p))} tags={p.askFor.map((x) => w.wish[x])} onOpen={() => show(p.id)} />
  )
  // The temples and shrines, then the lucky spots under their own heading.
  const grouped = (l: readonly Place[], cards: (c: ReactNode) => ReactNode) => {
    const spots = l.filter((p) => p.kind === 'folk-spot')
    const pray = l.filter((p) => p.kind !== 'folk-spot')
    return (
      <>
        {(pray.length > 0 || !spots.length) && cards(pray.map(card))}
        {spots.length > 0 && (
          <section className="pray-spots">
            <h3>{w.luckySpots}</h3>
            <p className="small muted">{w.luckySpotsNote}</p>
            <div className="shelf-cards">{spots.map(card)}</div>
          </section>
        )}
      </>
    )
  }
  if (isNew()) {
    const isSpot = (p: Place) => p.kind === 'folk-spot'
    const listKey = [tradition, country, wish, deity].join('|')
    const adjust = (l: readonly Place[], total: number) => (
      <ShelfAdjust shown={l.length} total={Math.max(total, l.length)} on={on} onClear={clear}>
        <div className="shelf-filters">
          <Picker label={w.deity} options={deityCounts.map(({ id, n }) => ({ id, label: `${t(DEITIES[id].names)} (${n})` }))} value={deity} onChange={pickDeity} />
          <OriginPicker label={w.tradition} options={origins} names={names} value={tradition} onChange={pickTradition} />
          <Picker label={w.country} options={placeCountries(every).map((id) => ({ id, label: w.countries[id] }))} value={country} onChange={pickCountry} />
        </div>
      </ShelfAdjust>
    )
    const lensNote = <LensNote options={origins} filter={tradition} names={names} onAll={() => setTradition(null)} lang={lang} />
    const list = (l: readonly Place[], away: readonly Place[], foldId: string, other?: ReactNode) => (
      <ShelfResults
        query={query} meant={meant} note={near ? w.near : undefined} outside={outside} shown={l} rest={away} peopleOf={traditionsOfPlace} folds={folds} foldId={foldId} listKey={listKey}
        cards={(x, frame) => frame(x.map(card))} offers={COMMON.map((id) => ({ id, label: t(DEITIES[id].names) }))} tip={w.searchTip} onOpen={(id) => showDeity(id as DeityId)}
        onReset={reset} other={other}
      />
    )
    const temples = places.filter((p) => !isSpot(p))
    const spots = places.filter(isSpot)
    const spotsAway = rest.filter(isSpot)
    const typed = provinceNamed(query)
    const area = typed && (
      <p className="shelf-note">
        {!all.length && `${nw.pray.noneIn(t(typed.names))} `}
        <button type="button" className="btn secondary shelf-line-btn" onClick={() => {
          askArea(typed.region, all.length ? typed.names.en : null)
          setQuery('')
          openTab('area')
        }}>
          {nw.pray.openArea(nw.pray.region[typed.region])}
        </button>
      </p>
    )
    return (
      <div className="shelf-page pray-page">
        <ShelfIntro pose="wai" cowAlt={w.cowAlt} title={w.title} notice={w.notice} noticeBelow>
          <p>{w.intro}</p>
        </ShelfIntro>
        <ShelfSearch label={w.search} hint={w.searchHint} value={query} onChange={setQuery} />
        {query.trim() ? (
          <div className="shelf-found">
            {list([...temples, ...spots], rest, 'world', area)}
            {adjust(places, PLACES.length)}
            {lensNote}
          </div>
        ) : (
          <PageTabs
            key={tabKey}
            page="pray"
            label={nw.pray.tabs}
            tabs={[
              {
                id: 'wish',
                label: nw.pray.wish,
                body: () => (
                  <>
                    <Topics
                      id="pray-topics-title"
                      title={w.topicsTitle}
                      options={PRAY_WISHES.map((id) => ({ id, icon: WISH_ICON[id], label: w.wish[id], count: counts[id], countLabel: w.places(counts[id]) }))}
                      value={wish}
                      onChange={pickWish}
                    />
                    {wish && !outside && (
                      <p className="pray-chosen" ref={chosen}>
                        <strong>
                          {WISH_ICON[wish]} {w.wish[wish]}
                        </strong>{' '}
                        <span className="muted">{w.wishNote[wish]}</span>
                        <br />
                        <span className="small muted">{w.mainFirst}</span>
                      </p>
                    )}
                    {adjust(temples, PLACES.filter((p) => !isSpot(p)).length)}
                    {(temples.length > 0 || !spots.length) && list(temples, rest.filter((p) => !isSpot(p)), 'world')}
                    {(wish || country || deity) && spots.length > 0 && (
                      <button type="button" className="btn secondary shelf-line-btn" onClick={() => openTab('spots')}>
                        {nw.pray.spotsHere(spots.length)}
                      </button>
                    )}
                    {lensNote}
                  </>
                ),
              },
              { id: 'area', label: nw.pray.area, isNew: true, body: () => <ByProvince places={every} card={card} countLabel={w.places} /> },
              {
                id: 'spots',
                label: nw.pray.spots,
                body: () => (
                  <>
                    <p className="small muted">
                      {w.luckySpotsNote} <Mark kind="moved" />
                    </p>
                    {adjust(spots, PLACES.filter(isSpot).length)}
                    {list(spots, spotsAway, 'spots')}
                    {lensNote}
                  </>
                ),
              },
            ]}
          />
        )}
        <ShelfNotice>{w.notice}</ShelfNotice>
      </div>
    )
  }
  return (
    <div className="shelf-page pray-page">
      <ShelfIntro pose="wai" cowAlt={w.cowAlt} title={w.title} notice={w.notice}>
        <p>{w.intro}</p>
      </ShelfIntro>
      <div className="shelf-filters">
        <ShelfSearch label={w.search} hint={w.searchHint} value={query} onChange={setQuery} />
      </div>
      <Topics
        id="pray-topics-title"
        title={w.topicsTitle}
        options={PRAY_WISHES.map((id) => ({ id, icon: WISH_ICON[id], label: w.wish[id], count: counts[id], countLabel: w.places(counts[id]) }))}
        value={wish}
        onChange={pickWish}
      />
      {/* The god, the tradition and the country sit behind Adjust (ROADMAP J20). */}
      <ShelfAdjust shown={places.length} total={Math.max(PLACES.length, places.length)} on={on} onClear={clear}>
        <div className="shelf-filters">
          <Picker label={w.deity} options={deityCounts.map(({ id, n }) => ({ id, label: `${t(DEITIES[id].names)} (${n})` }))} value={deity} onChange={pickDeity} />
          <OriginPicker label={w.tradition} options={origins} names={names} value={tradition} onChange={pickTradition} />
          <Picker label={w.country} options={placeCountries(every).map((id) => ({ id, label: w.countries[id] }))} value={country} onChange={pickCountry} />
        </div>
      </ShelfAdjust>
      <LensNote options={origins} filter={tradition} names={names} onAll={() => setTradition(null)} lang={lang} />
      {wish && !outside && (
        <p className="pray-chosen" ref={chosen}>
          <strong>
            {WISH_ICON[wish]} {w.wish[wish]}
          </strong>{' '}
          <span className="muted">{w.wishNote[wish]}</span>
          <br />
          <span className="small muted">{w.mainFirst}</span>
        </p>
      )}
      <ShelfResults
        query={query} meant={meant} note={near ? w.near : undefined} outside={outside} shown={places} rest={rest} peopleOf={traditionsOfPlace} folds={folds}
        cards={grouped} offers={COMMON.map((id) => ({ id, label: t(DEITIES[id].names) }))} tip={w.searchTip} onOpen={(id) => showDeity(id as DeityId)}
        onReset={reset}
      />
    </div>
  )
}
