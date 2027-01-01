// Dream meanings (ทำนายฝัน, ROADMAP J4): type or pick what you dreamt, and read
// what the Thai dream books, the Chinese Duke of Zhou's dream book and Miller's
// Western dream book (1901) say, with the Thai lucky numbers and where each set
// comes from. Inside a dream, "What happened in it?" narrows the answer, and other
// countries add theirs; the diary and "After a bad dream" open from here too (J32). The search (ROADMAP J31) takes a word or a whole sentence; see filters.ts.
// The data is in src/sections/dreams/data.ts.
import { useEffect, useState } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import { useBackCloses } from '../../core/ui/back.ts'
import { COMMON_DREAMS, DREAMS, DREAM_TIMING } from '../../sections/dreams/data.ts'
import { DREAM_THEMES, type Dream, type DreamTheme, type WorldDream } from '../../sections/dreams/types.ts'
import { useFolds } from '../../shared/entries/useFolds.ts'
import { ShelfResults } from '../../shared/entries/ShelfResults.tsx'
import { originsIn } from '../../systems/regions.ts'
import { ShelfCard, ShelfIntro, ShelfSearch, SourceLink } from '../../shared/entries/Shelf.tsx'
import { AfterBadDream } from './AfterBadDream.tsx'
import { Care } from './Care.tsx'
import { Diary, DiaryDoor } from './Diary.tsx'
import { searchDreams } from './filters.ts'
import { DREAMS_WORLD } from '../../sections/world.ts'
import { isMine, lensCulture, useLens } from '../../shared/lens/lens.ts'
import { useWorld } from '../../shared/lens/useWorld.ts'
import { DREAMS_WORDS } from './words.ts'
import './dreams.css'
import { useDraft } from '../../people/dreamDiary.ts'
import { activePerson, usePeople } from '../../people/people.ts'
import { ANSWER_WORDS } from '../../core/ui/answer/words.ts'
import { PageTabs } from '../../shared/main/PageTabs.tsx'
import { ShelfNotice, TopicGrid } from '../../shared/shelf/ListParts.tsx'
import { SHELF_NEW_WORDS } from '../../shared/shelf/words.ts'
import { setLastOpened } from '../../shared/entries/lastOpened.ts'
import { SHELF_WORDS } from '../../shared/entries/words.ts'
import { DreamDetail, Note } from './DreamDetail.tsx'
import { THEME_ICON, ownBook } from './dreamBits.ts'

/** The three books in plain words, and the Thai belief about the time of night, folded away. */
function About() {
  const [lang] = useLang()
  const { notes } = useWorld(DREAMS_WORLD)
  const w = useWords(DREAMS_WORDS)
  return (
    <section className="dream-about card">
      <details>
        <summary>
          <strong>{w.booksTitle}</strong>
        </summary>
        <ul>
          <li>{w.books.thai}</li>
          <li>{w.books.chinese}</li>
          <li>{w.books.western}</li>
          <li>{w.books.others}</li>
        </ul>
      </details>
      <details>
        <summary>
          <strong>{w.timingTitle}</strong>
        </summary>
        <p>{w.timingNote}</p>
        <ul>
          {DREAM_TIMING.watches.map((x) => (
            <li key={x.when.en}>
              <strong>{pick(x.when, lang)}</strong> {pick(x.says, lang)}
            </li>
          ))}
        </ul>
        <p className="small muted">
          {w.from}{' '}
          <SourceLink source={DREAM_TIMING.source} />
          {DREAM_TIMING.source.by && `, ${DREAM_TIMING.source.by}`}
        </p>
        {notes.filter((n) => n.place === 'timing').map((n) => <Note key={n.id} note={n} />)}
      </details>
      {notes.filter((n) => n.place === 'own').map((n) => (
        <details key={n.id}>
          <summary>
            <strong>{pick(n.title, lang)}</strong>
          </summary>
          <Note note={n} />
        </details>
      ))}
    </section>
  )
}

type Screen = { dream: string } | { page: 'diary'; dreams?: string[] } | { page: 'after' }

export default function DreamsPage() {
  const w = useWords(DREAMS_WORDS)
  const nw = useWords(SHELF_NEW_WORDS)
  const aw = useWords(ANSWER_WORDS)
  const sw = useWords(SHELF_WORDS)
  const only = lensCulture(useLens().lens)
  useEffect(() => () => setLastOpened(null), [])
  const draft = useDraft(activePerson(usePeople()).id)
  const t = useBoth()
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState<DreamTheme | null>(null)
  /** The screens opened over the list, the newest last: a dream, the diary, "After a bad dream". */
  const [screens, setScreens] = useState<Screen[]>([])
  const go = (s: Screen) => {
    if ('dream' in s) setLastOpened(s.dream)
    setScreens([...screens, s])
    window.scrollTo({ top: 0 })
  }
  const show = (id: string) => go({ dream: id })
  const back = () => {
    setScreens(screens.slice(0, -1))
    window.scrollTo({ top: 0 })
  }
  useBackCloses(screens.length, back)
  const { dreams: elsewhere } = useWorld(DREAMS_WORLD)
  const folds = useFolds()
  const top = screens.at(-1)
  /** Opened from another of these screens: the button goes back there, not to the list. */
  const deep = screens.length > 1 ? w.back : undefined
  const dream = top && 'dream' in top ? [...DREAMS, ...elsewhere].find((d) => d.id === top.dream) : undefined
  if (top && (dream || !('dream' in top)))
    return (
      <div className="shelf-page dreams-page">
        {dream && <DreamDetail d={dream} back={deep} onBack={back} onDiary={() => go({ page: 'diary', dreams: DREAMS.includes(dream) ? [dream.id] : [] })} onOpenDiary={() => go({ page: 'diary' })} onAfter={() => go({ page: 'after' })} />}
        {'page' in top && top.page === 'diary' && <Diary start={top.dreams && { dreams: top.dreams }} back={deep} onBack={back} onDream={show} />}
        {'page' in top && top.page === 'after' && <AfterBadDream back={deep} onBack={back} onDiary={() => go({ page: 'diary' })} />}
      </div>
    )

  const { found: all, meant, near, care } = searchDreams(DREAMS, query)
  // A dream only other peoples read (J104): in the list when one of them is the person's own, else in the fold, open when a search finds nothing else.
  const others = (care ? [] : searchDreams(elsewhere, query).found).filter((d) => !theme || d.theme === theme)
  const own = (d: WorldDream) => d.readings.some((r) => isMine(r.tradition))
  const away = others.filter((d) => !own(d))
  const inTheme = all.filter((d) => !theme || d.theme === theme)
  // A group left on must not hide the one dream someone typed the name of.
  const outside = !inTheme.length && !others.some(own) && all.length > 0
  const mine = outside ? [] : others.filter(own)
  const found = outside ? all : inTheme
  const shown: (Dream | WorldDream)[] = [...mine, ...found]
  /** On a card: whose it is, for a dream only other peoples read; else the books it is in and its first lucky numbers. */
  const tagsOf = (d: Dream | WorldDream): string[] => {
    const all = allTags(d)
    if (!ownBook(d, only)) return all
    const others = (['thai', 'chinese', 'western'] as const).filter((c) => c !== only && d[c])
    return [...all.filter((x) => !others.some((c) => x === w.short[c])), ...(others.length ? [nw.dreams.moreBooks(others.length)] : [])]
  }
  const allTags = (d: Dream | WorldDream) =>
    'readings' in d
      ? d.readings.map((r) => w.countries[r.tradition])
      : [d.thai && w.short.thai, d.chinese && w.short.chinese, d.western && w.short.western, d.thai?.numbers[0] && `🔢 ${w.luckyNumbers} ${d.thai.numbers[0].digits.slice(0, 3).join(' · ')}`].filter((x): x is string => !!x)
  const card = (d: Dream | WorldDream) => <ShelfCard key={d.id} title={`${d.icon} ${t(d.names)}`} sub={w.themes[d.theme]} text={t(ownBook(d, only)?.says ?? d.calm)} tags={tagsOf(d)} onOpen={() => show(d.id)} />
  const reset = () => { setQuery(''); setTheme(null) }
  const offers = (near.length ? near : COMMON_DREAMS.slice(0, 8).flatMap((id) => DREAMS.filter((d) => d.id === id))).map((d) => ({ id: d.id, label: `${d.icon} ${t(d.names)}` }))
  const list = (
      <ShelfResults
        query={query} meant={meant} outside={outside} shown={shown} rest={away} listKey={theme ?? ''}
        peopleOf={(d) => ('readings' in d ? originsIn(d.readings.map((r) => r.tradition)) : [])} folds={folds} cards={(l, frame) => frame(l.map(card))}
        offers={offers} near={near.length > 0} onOpen={show} onReset={reset} other={care && <Care />}
      />
    )
    const count = (
      <p className="small shelf-count">
        {[shown.length < DREAMS.length ? aw.showingSome(shown.length, DREAMS.length) : aw.showingAll(shown.length), theme && w.themes[theme]].filter(Boolean).join(' · ')}{' '}
        {theme && (
          <button type="button" className="link" onClick={() => setTheme(null)}>
            {sw.showAll}
          </button>
        )}
      </p>
    )
    return (
      <div className="shelf-page dreams-page">
        <ShelfIntro pose="dream" cowAlt={w.cowAlt} title={w.title} notice={w.notice} noticeBelow>
          <p>{w.intro}</p>
        </ShelfIntro>
        <PageTabs
          page="dreams"
          label={nw.dreams.tabs}
          tabs={[
            {
              id: 'find',
              label: nw.dreams.find,
              body: () => (
                <>
                  <ShelfSearch label={w.search} hint={w.searchHint} value={query} onChange={setQuery} />
                  {query.trim() ? (
                    <div className="shelf-found">
                      {list}
                      {count}
                    </div>
                  ) : (
                    <>
                      <TopicGrid
                        id="dreams-topics-title"
                        title={w.theme}
                        all={sw.all}
                        options={DREAM_THEMES.map((id) => {
                          const n = DREAMS.filter((d) => d.theme === id).length
                          return { id, icon: THEME_ICON[id], label: w.themes[id], count: n, countLabel: nw.dreams.count(n) }
                        })}
                        value={theme}
                        onChange={setTheme}
                      />
                      {draft && <DiaryDoor onOpen={() => go({ page: 'diary' })} />}
                      {count}
                      {list}
                    </>
                  )}
                </>
              ),
            },
            { id: 'bad', label: nw.dreams.bad, body: () => <AfterBadDream onDiary={() => go({ page: 'diary' })} /> },
            { id: 'diary', label: nw.dreams.diary, body: () => <Diary onDream={show} /> },
            { id: 'about', label: nw.dreams.about, body: () => <About /> },
          ]}
        />
        <ShelfNotice>{w.notice}</ShelfNotice>
      </div>
    )
}
