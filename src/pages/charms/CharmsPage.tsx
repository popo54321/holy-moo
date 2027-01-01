// Charms (ROADMAP step 13): real charms and amulets (J34, CharmFinder.tsx), lucky stones and gems,
// and a maker for your own lucky bracelet (J2, BraceletMaker.tsx). The data is in src/sections/charms.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/lang.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import { STONES } from '../../sections/charms/data.ts'
import { CHARM_WISHES, STONE_COLOURS, type CharmWish, type Stone, type StoneColour } from '../../sections/charms/types.ts'
import type { TabProps } from '../../sections/types.ts'
import { Lines, OriginPicker, Part, Pills, ShelfAdjust, ShelfCard, ShelfDetail, ShelfIntro, Sources } from '../../shared/entries/Shelf.tsx'
import { PRECIOUS } from '../../sections/charms/braceletRules.ts'
import { BraceletMaker } from './BraceletMaker.tsx'
import { MAKER_START, type MakerChoices } from './makerChoices.ts'
import { CHARMS, CHARM_ORIGINS } from '../../sections/charms/charmList.ts'
import type { Charm } from '../../sections/charms/charmTypes.ts'
import { BuyGuide, CharmDetail, CharmFinder } from './CharmFinder.tsx'
import { FINDER_START, type FinderFilters } from './finder.ts'
import LensNote from '../../shared/lens/LensNote.tsx'
import { filterLabel } from '../../shared/lens/lensLabel.ts'
import { useCultureFilter } from '../../shared/lens/useCultureFilter.ts'
import { STONE_ORIGINS } from '../../sections/charms/traditions.ts'
import { filterStones, stonePeople } from './filters.ts'
import { searchBoth } from './search.ts'
import { CHARMS_WORDS } from './words.ts'
import { CHARMS_WORLD } from '../../sections/world.ts'
import { sortWorld, useWorld } from '../../shared/lens/useWorld.ts'
import { useFolds } from '../../shared/entries/useFolds.ts'
import { ShelfResults } from '../../shared/entries/ShelfResults.tsx'
import { keepTyped } from '../../shared/entries/keepTyped.ts'
import { ORIGIN_NAMES, originsIn } from '../../systems/regions.ts'
import { ShelfSearch } from '../../shared/entries/Shelf.tsx'
import { setLastOpened } from '../../shared/entries/lastOpened.ts'
import { CHARM_USES, type CharmUse } from '../../sections/charms/charmTypes.ts'
import { PageTabs } from '../../shared/main/PageTabs.tsx'
import { ShelfNotice, TopicGrid } from '../../shared/shelf/ListParts.tsx'
import { useTabs } from '../../shared/shelf/useTabs.ts'
import { SHELF_NEW_WORDS } from '../../shared/shelf/words.ts'

const USE_ICON: Record<CharmUse, string> = { love: '💗', money: '💰', work: '💼', health: '🩺', calm: '🌿', protection: '🛡️', study: '📚', luck: '🍀', travel: '🧳' }

function StoneDetail({ s, onBack }: { s: Stone; onBack: () => void }) {
  const [lang] = useLang()
  const w = useWords(CHARMS_WORDS)
  const t = useBoth()
  return (
    <ShelfDetail title={t(s.names)} sub={[lang === 'th' ? s.names.en : s.names.th, s.colours.map((c) => w.colours[c]).join(', ')].join(' · ')} onBack={onBack} origins={s.origins}>
      <Part title={w.saidToHelp}>
        <p>{t(s.saidToHelp)}</p>
        <p className="small muted">{s.wishes.map((x) => w.wish[x]).join(', ')}</p>
      </Part>
      {s.whatItIs && (
        <Part title={w.whatItIs}>
          <p>{t(s.whatItIs)}</p>
        </Part>
      )}
      {s.goesWith && (
        <Part title={w.goesWith}>
          <Lines items={s.goesWith.map(t)} />
        </Part>
      )}
      <Part title={w.howToWear}>
        <Lines items={[...s.wear.map(t), ...(PRECIOUS[s.id]?.length ? [w.standInFor(w.list(PRECIOUS[s.id].map((id) => t(STONES.find((x) => x.id === id)!.names))))] : [])]} />
      </Part>
      <Part title={w.care}>
        <Lines items={s.care.map(t)} />
      </Part>
      {s.cleanse && (
        <Part title={w.cleanse}>
          <Lines items={s.cleanse.map(t)} />
        </Part>
      )}
      {s.caution && (
        <Part title={w.watchOut} tone="care">
          <p>{t(s.caution)}</p>
        </Part>
      )}
      <Sources sources={s.sources} />
    </ShelfDetail>
  )
}

/** The stones offered when a search finds nothing. */
const COMMON_STONES = ['amethyst', 'rose-quartz', 'jade', 'moonstone', 'tigers-eye', 'clear-quartz']
/** Stable, so that the search index of a list is made once. */
const charmPeople = (c: Charm) => c.origins

/** The guide to getting a charm safely, opened like an entry. */
const GUIDE = 'guide'

export default function CharmsPage({ go }: Partial<TabProps>) {
  const [lang] = useLang()
  const w = useWords(CHARMS_WORDS)
  const nw = useWords(SHELF_NEW_WORDS).charms
  // What "Find mine" looks for, apart from the lists' own filters.
  const [mine, setMine] = useState<FinderFilters>(FINDER_START)
  useEffect(() => () => setLastOpened(null), [])
  const t = useBoth()
  // The charms' own filters live here, so opening a charm keeps them (J34).
  const [finder, setFinder] = useState<FinderFilters>(FINDER_START)
  // The rest of the world's charms and stones come once the page has drawn (J100).
  const world = useWorld(CHARMS_WORLD)
  const folds = useFolds()
  const charmOrigins = originsIn([...CHARM_ORIGINS, ...world.charms.flatMap((c) => c.origins)])
  // "Find mine" has no filter row, so it keeps a choice of traditions of its own: one picked on the lists never narrows it unseen.
  const [mineCharms, setMineCharms] = useCultureFilter(charmOrigins)
  const stoneOrigins = originsIn([...STONE_ORIGINS, ...world.stones.flatMap((s) => s.origins)])
  const [charmsOf, setCharmsOf] = useCultureFilter(charmOrigins)
  const [wish, setWish] = useState<CharmWish | null>(null)
  const [colour, setColour] = useState<StoneColour | null>(null)
  // Whose belief: starts on the choice of what to see (ROADMAP J22).
  const [tradition, setTradition] = useCultureFilter(stoneOrigins)
  const [mineStones, setMineStones] = useCultureFilter(stoneOrigins)
  const [tabKey, openTab] = useTabs('charms')
  const names = ORIGIN_NAMES[lang]
  const clear = () => {
    setTradition(null)
    setWish(null)
    setColour(null)
  }
  // One search for both lists (J103), kept while an entry is open.
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  // The charm the buying guide was opened from, to go back to it.
  const [guideFrom, setGuideFrom] = useState<string | null>(null)
  // The bracelet's choices live here, so opening a stone keeps them (J33).
  const [maker, setMaker] = useState<MakerChoices>(MAKER_START)
  // Where the page was when an entry was opened: going back returns there.
  const left = useRef(0)
  const show = (id: string | null) => {
    if (id && !open) left.current = window.scrollY
    if (id && id !== GUIDE) setLastOpened(id)
    setOpen(id)
  }
  useLayoutEffect(() => {
    window.scrollTo({ top: open ? 0 : left.current })
  }, [open])
  const stone = open ? [...STONES, ...world.stones].find((s) => s.id === open) : undefined
  if (stone) return <div className="shelf-page"><StoneDetail s={stone} onBack={() => show(null)} /></div>

  const charm = open ? [...CHARMS, ...world.charms].find((c) => c.id === open) : undefined
  if (charm) return <div className="shelf-page"><CharmDetail c={charm} onBack={() => show(null)} onGuide={() => { setGuideFrom(charm.id); show(GUIDE) }} go={go} /></div>
  if (open === GUIDE) return <div className="shelf-page"><BuyGuide onBack={() => { setGuideFrom(null); show(guideFrom) }} /></div>

  const found = searchBoth<Stone>(STONES, world.stones, query, stonePeople)
  const { shown: matching, rest } = sortWorld<Stone>(found.own, found.world, tradition, (l, of) => filterStones(l, wish, colour, of), stonePeople)
  const { shown: stones, outside } = keepTyped(found.own, matching, query)
  const reset = () => {
    clear()
    setQuery('')
  }
  const card = (s: Stone) => (
    <ShelfCard key={s.id} title={t(s.names)} sub={[...(s.origins ? [s.origins.map((x) => names[x]).join(', ')] : []), s.colours.map((c) => w.colours[c]).join(', ')].join(' · ')} text={t(s.saidToHelp)} tags={s.wishes.map((x) => w.wish[x])} onOpen={() => show(s.id)} />
  )
  const stoneResults = (l: readonly Stone[], away: readonly Stone[], key: string, onReset: () => void, off = false) => (
      <ShelfResults
        query={query} meant={found.meant} outside={off} shown={l} rest={away} peopleOf={stonePeople} folds={folds} foldId="stones" listKey={key}
        cards={(x, frame) => frame(x.map(card))}
        offers={COMMON_STONES.flatMap((id) => STONES.filter((s) => s.id === id)).map((s) => ({ id: s.id, label: t(s.names) }))} tip={w.searchTip} onOpen={show}
        onReset={onReset}
      />
    )
    const finderOf = (part: 'tab' | 'list', filters: FinderFilters, onFilters: (f: FinderFilters) => void, own?: { of: typeof charmsOf; onOf: typeof setCharmsOf; everything: () => void }) => (
      <CharmFinder part={part} filters={filters} onFilters={onFilters} tradition={own ? own.of : charmsOf} onTradition={own ? own.onOf : setCharmsOf} onEverything={own?.everything} onOpen={show} onGuide={() => show(GUIDE)} folds={folds} origins={charmOrigins} query={query} onQuery={setQuery} />
    )
    // A search can start on any tab, so "Show everything" opens the one that has it all.
    const everyCharm = {
      of: charmsOf,
      onOf: setCharmsOf,
      everything: () => {
        reset()
        setFinder(FINDER_START)
        setCharmsOf(null)
        openTab('charms')
      },
    }
    // In "Find mine" every tradition shows and the wish stays; where to keep it goes only when a list is empty.
    const everyPeople = () => {
      setMineCharms(null)
      setMineStones(null)
    }
    const everyMine = () => {
      everyPeople()
      setMine({ ...mine, kept: null })
    }
    const charmsFound = searchBoth(CHARMS, world.charms, query, charmPeople)
    const n = (x: { own: readonly unknown[]; world: readonly unknown[] }) => x.own.length + x.world.length
    // A list that only guesses at the word gives way to one that has it.
    const showStones = n(found) > 0 && !(found.meant && n(charmsFound) > 0 && !charmsFound.meant)
    const showCharms = !showStones || (n(charmsFound) > 0 && !(charmsFound.meant && !found.meant))
    // One line under both lists where they are narrowed alike. The app has no Korean stones, say, so there each list speaks for itself.
    const sameFilter = mineCharms === mineStones
    const charmsNote = (onAll: () => void) => <LensNote options={charmOrigins} filter={mineCharms} names={names} onAll={onAll} lang={lang} />
    const withStones = mine.use !== 'travel' && mine.kept !== 'home'
    const forMine = sortWorld<Stone>(STONES, world.stones, mineStones, (l, of) => filterStones(l, mine.use === 'travel' ? null : mine.use, null, of), stonePeople)
    return (
      <div className="shelf-page charms-page">
        <ShelfIntro pose="bracelet" cowAlt={w.cowAlt} title={w.title} notice={w.notice} noticeBelow>
          <p>{w.intro}</p>
        </ShelfIntro>
        <ShelfSearch label={w.search} hint={w.searchHint.charms} value={query} onChange={setQuery} />
        {query.trim() ? (
          <div className="shelf-found">
            {showCharms && showStones && <h3>{w.charms}</h3>}
            {showCharms && finderOf('list', finder, setFinder, everyCharm)}
            {showStones && <h3>{w.stones}</h3>}
            {showStones && stoneResults(stones, rest, 'found', reset, outside)}
          </div>
        ) : (
          <PageTabs
            key={tabKey}
            page="charms"
            label={nw.tabs}
            tabs={[
              {
                id: 'find',
                label: nw.find,
                body: () => (
                  <>
                    <TopicGrid id="charms-find-title" title={nw.findTitle} options={CHARM_USES.map((id) => ({ id, icon: USE_ICON[id], label: w.use[id], count: 1, countLabel: '' }))} value={mine.use} onChange={(use) => setMine({ ...mine, use })} most={mine.use ? 4 : 9} />
                    {mine.use ? (
                      <>
                        <Pills<'worn' | 'home'> label={nw.where} options={(['worn', 'home'] as const).map((id) => ({ id, label: w.kept[id] }))} value={mine.kept} onChange={(kept) => setMine({ ...mine, kept })} />
                        <h3>
                          {w.charms}: {w.use[mine.use]}
                        </h3>
                        {finderOf('list', mine, setMine, { of: mineCharms, onOf: setMineCharms, everything: everyMine })}
                        {!sameFilter && withStones && charmsNote(() => setMineCharms(null))}
                        {withStones && (
                          <>
                            <h3>
                              {w.stones}: {w.use[mine.use]}
                            </h3>
                            {stoneResults(forMine.shown, forMine.rest, `mine-${mine.use}|${mineStones}`, everyMine)}
                            {!sameFilter && <LensNote options={stoneOrigins} filter={mineStones} names={names} onAll={() => setMineStones(null)} lang={lang} />}
                          </>
                        )}
                        {(sameFilter || !withStones) && charmsNote(everyPeople)}
                      </>
                    ) : (
                      <p className="muted">{nw.findNote}</p>
                    )}
                  </>
                ),
              },
              { id: 'charms', label: nw.charms, body: () => finderOf('tab', finder, setFinder) },
              {
                id: 'stones',
                label: nw.stones,
                body: () => (
                  <>
                    <p>{w.stonesIntro}</p>
                    <ShelfAdjust shown={stones.length} total={Math.max(STONES.length, stones.length)} on={[filterLabel(tradition, names, lang), wish && w.wish[wish], colour && w.colours[colour]].filter((x): x is string => !!x)} onClear={clear}>
                      <div className="shelf-filters">
                        <OriginPicker pills label={w.tradition} options={stoneOrigins} names={names} value={tradition} onChange={setTradition} />
                        <Pills label={w.forWhat} options={CHARM_WISHES.map((id) => ({ id, label: w.wish[id] }))} value={wish} onChange={setWish} />
                        <Pills label={w.colour} options={STONE_COLOURS.map((id) => ({ id, label: w.colours[id] }))} value={colour} onChange={setColour} />
                      </div>
                    </ShelfAdjust>
                    {stoneResults(stones, rest, `${tradition}|${wish}|${colour}`, reset)}
                    <LensNote options={stoneOrigins} filter={tradition} names={names} onAll={() => setTradition(null)} lang={lang} />
                  </>
                ),
              },
              { id: 'maker', label: nw.maker, body: () => <BraceletMaker choices={maker} onChoices={setMaker} onOpen={show} /> },
            ]}
          />
        )}
        <ShelfNotice>{w.notice}</ShelfNotice>
      </div>
    )
}
