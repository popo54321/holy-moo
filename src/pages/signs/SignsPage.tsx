// Signs and everyday beliefs (ลางบอกเหตุ, ROADMAP J5): everyday omens and the
// everyday don'ts, what each tradition says, the ways people undo a bad sign, and moles (J44).
// The search box (ROADMAP J31) is the main way in; the topic and the tradition are filters. The data is in
// src/sections/signs/data.ts.
import { useMemo, useState } from 'react'
import { inFilter, type CultureFilter } from '../../shared/lens/lens.ts'
import { filterLabel } from '../../shared/lens/lensLabel.ts'
import { useCultureFilter } from '../../shared/lens/useCultureFilter.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import { SIGNS, UNDO_WAYS } from '../../sections/signs/data.ts'
import { SIGN_TOPICS, type Sign, type SignReading, type SignTopic } from '../../sections/signs/types.ts'
import { OriginPicker, ShelfAdjust, ShelfCard, ShelfIntro, ShelfSearch, Topics, type ShelfTag } from '../../shared/entries/Shelf.tsx'
import { useOpenEntry } from '../../shared/entries/useOpenEntry.ts'
import { filterSigns, orderedReadings, readingShows, searchSigns, signTraditions, topicCounts, withReadings } from './filters.ts'
import { Moles } from './Moles.tsx'
import { SIGNS_WORDS } from './words.ts'
import './signs.css'
import { PageTabs } from '../../shared/main/PageTabs.tsx'
import { ShelfNotice } from '../../shared/shelf/ListParts.tsx'
import { useTabs } from '../../shared/shelf/useTabs.ts'
import { SHELF_NEW_WORDS } from '../../shared/shelf/words.ts'
import { SIGNS_WORLD } from '../../sections/world.ts'
import { CUSTOMS_WORDS } from '../../shared/lens/customsWords.ts'
import { sortWorld, useWorld } from '../../shared/lens/useWorld.ts'
import { useFolds } from '../../shared/entries/useFolds.ts'
import { WorldFold } from '../../shared/entries/WorldFold.tsx'
import { ShelfResults } from '../../shared/entries/ShelfResults.tsx'
import { keepTyped } from '../../shared/entries/keepTyped.ts'
import { originsIn, shownWith, type OriginId } from '../../systems/regions.ts'
import { SignDetail } from './SignDetail.tsx'
import { toneLabel } from './toneLabel.ts'
import { UndoWays } from './UndoWays.tsx'

/** The signs people look up most, offered when a search finds nothing. */
const COMMON_SIGNS = ['eye-twitch', 'lizard-call', 'black-cat', 'itchy-palm', 'broken-mirror', 'owl']

/** An icon per topic, on the topic buttons. */
const TOPIC_ICON: Record<SignTopic, string> = { body: '👁️', animals: '🦎', home: '🪞', taboos: '🚫' }

/** One tag a tradition on a card; one whose own readings differ (Britain says bad, Scotland good) is "good or bad". */
function cardTags(all: SignReading[], topic: SignTopic, first: CultureFilter<OriginId>, w: ReturnType<typeof useWords<typeof SIGNS_WORDS.en>>, more: (n: number) => string): ShelfTag[] {
  const readings = all.filter((r) => readingShows(r.tradition, first))
  // A sign of another people alone, in the fold, still says whose it is.
  if (!readings.length) return cardTags(all, topic, all[0].tradition, w, more)
  const others = new Set(all.filter((r) => !readings.includes(r)).map((r) => r.tradition)).size
  const tags = [...new Set(readings.map((r) => r.tradition))].map((tr) => {
    const own = readings.filter((r) => r.tradition === tr)
    const labels = [...new Set(own.map((r) => toneLabel(r, topic, w)))]
    const label = `${w.traditions[tr]}: ${labels.length === 1 ? labels[0] : w.tone.mixed}`
    const tone = labels.length === 1 ? own[0].tone : 'mixed'
    return tone === 'good' ? label : { label, tone: tone === 'bad' ? ('bad' as const) : ('even' as const) }
  })
  return others ? [...tags, more(others)] : tags
}

export default function SignsPage() {
  const [lang] = useLang()
  const w = useWords(SIGNS_WORDS)
  const t = useBoth()
  const nw = useWords(SHELF_NEW_WORDS).signs
  const [tabKey, openTab] = useTabs('signs')
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<SignTopic | null>(null)
  // Starts on the culture chosen in the header (ROADMAP J16).
  // The rest of the world's come once the page has drawn (J100): new signs, and new readings of the app's own.
  const world = useWorld(SIGNS_WORLD)
  const folds = useFolds()
  const own = useMemo(() => withReadings(SIGNS, world.readings), [world])
  const traditions = signTraditions([...own, ...world.signs])
  const [tradition, setTradition] = useCultureFilter(traditions)
  const [open, show] = useOpenEntry()
  const sign = open ? [...own, ...world.signs].find((s) => s.id === open) : undefined
  if (sign)
    return (
      <div className="shelf-page signs-page">
        <SignDetail s={sign} first={tradition} onBack={() => show(null)} />
      </div>
    )

  const { found: all, meant } = searchSigns(own, query)
  const elsewhere = searchSigns(world.signs, query).found
  const peopleOf = (s: Sign) => originsIn(s.readings.map((r) => r.tradition))
  const { shown: matching, rest } = sortWorld(all, elsewhere, tradition, (l, of) => filterSigns(l, topic, of), peopleOf)
  const { shown: signs, outside } = keepTyped(all, matching, query)
  const reset = () => { setQuery(''); setTopic(null); setTradition(null) }
  const counts = topicCounts(sortWorld(own, world.signs, tradition, (l, of) => filterSigns(l, null, of), peopleOf).shown, null)
  const undo = sortWorld(UNDO_WAYS, world.undo, tradition, (l, of) => l.filter((u) => inFilter(of, shownWith({ origins: [u.tradition] }))), (u) => [u.tradition])
  const picker = <OriginPicker label={w.tradition} options={traditions} names={w.traditions} value={tradition} onChange={setTradition} />
  const card = (s: Sign) => {
    const readings = orderedReadings(s, tradition)
    return (
      <ShelfCard
        key={s.id}
        title={t(s.names)}
        sub={w.topic[s.topic]}
        text={`${w.traditions[readings[0].tradition]}: ${t(readings[0].meaning)}`}
        tags={cardTags(readings, s.topic, tradition, w, pick(CUSTOMS_WORDS, lang).moreTags)}
        onOpen={() => show(s.id)}
      />
    )
  }
  const donts = (l: readonly Sign[]) => l.filter((s) => s.topic === 'taboos')
    const omens = (l: readonly Sign[]) => l.filter((s) => s.topic !== 'taboos')
    const adjust = (n: number, total: number) => (
      <ShelfAdjust shown={n} total={Math.max(total, n)} on={[topic && `${TOPIC_ICON[topic]} ${w.topic[topic]}`, filterLabel(tradition, w.traditions, lang)].filter((x): x is string => !!x)} onClear={() => { setTopic(null); setTradition(null) }}>
        <div className="shelf-filters">{picker}</div>
      </ShelfAdjust>
    )
    const list = (l: readonly Sign[], away: readonly Sign[], foldId?: string) => (
      <ShelfResults
        query={query} meant={meant} outside={outside} shown={l} rest={away} peopleOf={peopleOf} folds={folds} foldId={foldId} listKey={`${topic}|${tradition}`} cards={(x, frame) => frame(x.map(card))}
        offers={COMMON_SIGNS.flatMap((id) => SIGNS.filter((s) => s.id === id)).map((s) => ({ id: s.id, label: t(s.names) }))} onOpen={show} onReset={reset}
      />
    )
    const toMoles = (
      <button type="button" className="card sign-to-moles" onClick={() => {
        setQuery('')
        openTab('moles')
      }}>
        <strong>{w.mole.toMoles}</strong>
        <span className="muted">{w.mole.toMolesNote}</span>
      </button>
    )
    const omenTopics = SIGN_TOPICS.filter((x) => x !== 'taboos')
    // The don'ts have a tab of their own, so there no topic narrows them.
    const taboos = topic ? sortWorld(all, elsewhere, tradition, (l, of) => filterSigns(l, 'taboos', of), peopleOf) : { shown: donts(signs), rest: donts(rest) }
    return (
      <div className="shelf-page signs-page">
        <ShelfIntro pose="lizard" cowAlt={w.cowAlt} title={w.title} notice={w.notice} noticeBelow>
          <p>{w.intro}</p>
        </ShelfIntro>
        <ShelfSearch label={w.search} hint={w.searchHint} value={query} onChange={setQuery} />
        {query.trim() ? (
          <div className="shelf-found">
            {/mole|ไฝ|ขี้แมลงวัน/i.test(query) && toMoles}
            {list(signs, rest)}
            {adjust(signs.length, SIGNS.length)}
          </div>
        ) : (
          <PageTabs
            key={tabKey}
            page="signs"
            label={nw.tabs}
            tabs={[
              {
                id: 'signs',
                label: nw.signs,
                body: () => (
                  <>
                    <Topics
                      id="signs-topics-title"
                      title={w.topicsTitle}
                      options={omenTopics.map((id) => ({ id, icon: TOPIC_ICON[id], label: w.topic[id], count: counts[id], countLabel: w.count(counts[id]) }))}
                      value={topic}
                      onChange={setTopic}
                    />
                    {topic && (
                      <p className="sign-chosen">
                        <strong>
                          {TOPIC_ICON[topic]} {w.topic[topic]}
                        </strong>{' '}
                        <span className="muted">{w.topicNote[topic]}</span>
                      </p>
                    )}
                    {adjust(omens(signs).length, omens(SIGNS).length)}
                    {list(omens(signs), omens(rest))}
                  </>
                ),
              },
              { id: 'moles', label: nw.moles, body: () => <Moles /> },
              {
                id: 'undo',
                label: nw.undo,
                body: () => (
                  <>
                    <p>{w.undoIntro}</p>
                    <ShelfAdjust shown={undo.shown.length} total={Math.max(UNDO_WAYS.length, undo.shown.length)} on={tradition ? [filterLabel(tradition, w.traditions, lang)!] : []} onClear={() => setTradition(null)}>
                      <div className="shelf-filters">{picker}</div>
                    </ShelfAdjust>
                    <UndoWays ways={undo.shown} />
                    <WorldFold id="undo" entries={undo.rest} peopleOf={(u) => [u.tradition]} folds={folds}>
                      {(l) => <UndoWays ways={l} />}
                    </WorldFold>
                  </>
                ),
              },
              {
                id: 'donts',
                label: nw.donts,
                body: () => (
                  <>
                    <p className="sign-chosen">
                      <strong>
                        {TOPIC_ICON.taboos} {w.topic.taboos}
                      </strong>{' '}
                      <span className="muted">{w.topicNote.taboos}</span>
                    </p>
                    {adjust(taboos.shown.length, donts(SIGNS).length)}
                    {list(taboos.shown, taboos.rest, 'donts')}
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
