// @vitest-environment happy-dom
// One choice, one answer (ROADMAP J22): with one art chosen, every page gives that art's own answer,
// Home says what Today says, nothing counts "1 of 1 arts", and no other art shows. With several, the main
// tradition answers first on every page, and it says there what it says on its own.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import '../../arts/everyArt.ts'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-22T03:00:00Z'))
})
import { act } from 'react'
import { box, choose, draw, reset, savePeople, showAll } from '../../testing/page.tsx'
import { DEFAULT_FORM } from '../../chart/formState.ts'
import { STONES } from '../../sections/charms/data.ts'
import { STONE_ORIGINS, STONE_TRADITIONS } from '../../sections/charms/traditions.ts'
import { PLACES } from '../../sections/pray/data.ts'
import { ORDER, hasSlot } from '../../arts/registry.ts'
import { _resetPeopleCache, addPerson, confirmPerson, isUnfilled } from '../../people/people.ts'
import { longDate, monthYear, shortDate } from '../../i18n/dates.ts'
import { filterPlaces } from '../../pages/pray/filters.ts'
import { filterStones } from '../../pages/charms/filters.ts'
import CharmsPage from '../../pages/charms/CharmsPage.tsx'
import { CHARMS } from '../../sections/charms/charmList.ts'
import HomePage from '../../pages/home/HomePage.tsx'
import AskPage from '../../pages/ask/AskPage.tsx'
import { askQuestion, type QuestionId } from '../../pages/ask/handoff.ts'
import { PURPOSE, QUESTIONS } from '../../pages/ask/questions.ts'
import { ASK, type SubId } from '../../pages/ask/words.ts'
import MatchPage from '../../pages/match/MatchPage.tsx'
import ReadPage from '../../pages/readings/ReadPage.tsx'
import GoodDaysView from '../../pages/gooddays/GoodDaysView.tsx'
import { askGoodDays, clearGoodDaysAsk } from '../../pages/gooddays/handoff.ts'
import PurposeNote from '../../pages/gooddays/PurposeNote.tsx'
import { PURPOSES } from '../../calendar/purposes.ts'
import TodayPage from '../../pages/today/TodayPage.tsx'
import YearAheadPage from '../../pages/yearahead/YearAheadPage.tsx'
import { YEARAHEAD_PAGE_WORDS } from '../../pages/yearahead/words.ts'
import { yearOnly } from '../../yearahead/yearAhead.ts'
import { GROUPS } from '../../systems/groups.ts'
import { SUBJECT_WORDS } from '../../systems/subjectWords.ts'
import { SUBJECTS, type SubjectId } from '../../systems/subjects.types.ts'
import { mainArtOf, setMain } from '../main/main.ts'
import { askTab } from '../main/tabMemory.ts'
import { askSubject, keepSubject } from '../read/readMemory.ts'
import { _resetLensCache, setLens, type Lens } from './lens.ts'

vi.mock('../../core/ui/useInSteps.ts', () => import('../../core/ui/atOnce.ts'))

beforeAll(() => {
  window.scrollTo = () => {}
})
afterEach(reset)

const A = { ...DEFAULT_FORM, name: 'Ann', date: '1994-04-15', time: '09:31', gender: 'female' as const }
const B = { ...DEFAULT_FORM, name: 'Bob', date: '1987-11-03', time: '22:10' }
function save(lens: Lens, combine = false, people = [A, B]) {
  choose(lens, 'en', combine)
  if (people.length)
    savePeople(...people)
}
function show(el: React.ReactElement) {
  draw(el)
  return box.textContent!
}

const page = { go: () => {}, tabs: [] }
/** "My day", the first tab of the page for today. */
const showHome = () => show(<HomePage {...page} />)
/** Readings on one of its tabs: the overview, the main tradition's, the others' or life and luck. */
function showRead(tab: 'all' | 'main' | 'others' | 'life') {
  keepSubject('p0', null)
  askTab('read', tab)
  return show(<ReadPage onEdit={() => {}} />)
}
const openFolds = (of: string) =>
  act(() => {
    for (const d of box.querySelectorAll<HTMLDetailsElement>(of)) {
      d.open = true
      d.dispatchEvent(new Event('toggle'))
    }
  })
const press = (text: string, of = 'button') => act(() => [...box.querySelectorAll<HTMLElement>(of)].find((b) => b.textContent!.trim() === text)!.click())
const said = (of: string) => box.querySelector(of)?.textContent?.trim()
const everySaid = (of: string) => [...box.querySelectorAll(of)].map((x) => x.textContent!.trim())

describe('any mix of traditions (J49)', () => {
  const MIXED: Lens[] = ['mix:thai+western', 'mix:korean+art.bazi+indian', 'mix:art.numerology+japanese+thai']
  it.each(MIXED.flatMap((lens) => [[lens, false], [lens, true]] as const))('every page opens on %s (combined: %s)', (lens, combine) => {
    save(lens, combine)
    expect(showHome().length).toBeGreaterThan(20)
    askQuestion('job')
    askGoodDays({ purpose: 'job', from: '2026-12-22', days: 5 })
    const pages = { today: <TodayPage />, year: <YearAheadPage />, match: <MatchPage />, read: <ReadPage onEdit={() => {}} />, charms: <CharmsPage />, ask: <AskPage {...page} />, gooddays: <GoodDaysView /> }
    for (const [name, page] of Object.entries(pages)) expect(show(page).length, name).toBeGreaterThan(20)
  })
  it('Readings has a card for each tradition ticked, and numerology once', () => {
    save('mix:thai+western')
    const parts = () => ({ text: box.textContent!, arts: everySaid('.art-section .art-head h2') })
    showRead('main')
    openFolds('.read-extra')
    const main = parts()
    showRead('others')
    openFolds('.mp-other')
    const others = parts()
    expect(main.text).toContain('Thai tradition')
    expect(others.text).toContain('Western tradition')
    expect(main.text + others.text).not.toContain('Zi Wei')
    expect([...main.arts, ...others.arts].filter((x) => x.includes('Numerology'))).toHaveLength(1)
  })
})

describe('Home says what Today says', () => {
  const home = () => said('.yd-head .moo-grade')
  const today = () => said('.agree-head-line .agree-badge')
  it.each(ORDER.culture)('%s on its own: the same grade, and no count of arts', (art) => {
    save(`art:${art}`)
    const mine = showHome()
    const grade = home()
    const text = show(<TodayPage />)
    expect(grade).toBeTruthy()
    expect(today()).toBe(grade)
    for (const t of [mine, text]) expect(t).not.toMatch(/\b\d+ of 1\b|arts together|Only one tradition/)
  })
  it.each([['all', true], ['mix:thai+chinese', true], ['world', true], ['world', false], ['mix:western+thai+chinese', false]] as const)('%s (combined: %s): the same verdict today and tomorrow', (lens, combine) => {
    save(lens, combine)
    for (const day of ['Today', 'Tomorrow']) {
      showHome()
      press(day, '.day-tabs button')
      const grade = home()
      expect(grade, day).toBeTruthy()
      show(<TodayPage />)
      press(day, '.day-tabs button')
      expect(today(), day).toBe(grade)
    }
  })
  it('several arts not combined: the card names whose answer it shows, and lists every other art', () => {
    save('mix:chinese+korean+japanese')
    showHome()
    const others = [...box.querySelectorAll('.mp-others-fold li')]
    const names = others.map((x) => x.querySelector('b')!.textContent!)
    for (const a of ['Japanese', 'Zi Wei', 'Korean', 'Feng shui']) expect(names.join(' ')).toContain(a)
    // One art's answer at a time, never an unlabelled verdict for all of them.
    const pick = box.querySelector<HTMLSelectElement>('.yd-by select')!
    expect(pick.value).toBe('bazi')
    expect(names).not.toContain(pick.selectedOptions[0].textContent)
    const bazi = home()
    const line = others.find((x) => x.querySelector('b')!.textContent!.includes('Japanese'))!
    act(() => {
      pick.value = 'ninestar'
      pick.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(said('.day-looking')).toContain('not your main one')
    const grade = home()
    expect(line.querySelector('.mp-stand')!.textContent).toBe(grade)
    // Only a look: the next visit is back on the main one.
    showHome()
    expect(home()).toBe(bazi)
    for (const [art, was] of [['ninestar', grade], ['bazi', bazi]]) {
      save(`art:${art}` as Lens)
      show(<TodayPage />)
      expect(today(), art).toBe(was)
    }
  })
})

/** What stands on the days' card, on Good days and on the question page. */
const daysSaid = () => ({
  by: said('.ap-by'),
  days: everySaid('.ap-best .ap-date'),
  times: everySaid('.ap-best .ap-time'),
})
/** The question page, on one of its smaller questions. */
function showAsk(id: QuestionId, sub: SubId) {
  askQuestion(id)
  show(<AskPage {...page} />)
  press(ASK.en.ask.sub[sub], '.ap-subs button')
}

describe('one question has one answer, wherever it is asked', () => {
  afterEach(clearGoodDaysAsk)
  const CHOICES: [lens: Lens, combine: boolean][] = [['culture:thai', false], ['culture:western', false], ['mix:western+thai+chinese', false], ['world', false], ['mix:thai+chinese', true], ['world', true]]
  const firstOn = (s: SubjectId) => QUESTIONS.find((q) => q.subject === s)!
  /** How one side of life stands: the words of the answer, what the first art says, and the months. */
  async function onReadings(s: SubjectId) {
    askSubject(s)
    show(<ReadPage onEdit={() => {}} />)
    // The months come just after the answer.
    await act(() => new Promise((r) => setTimeout(r, 60)))
    return { head: said('.subject-answer .subject-head'), first: said('.subject-view > .subject-art'), months: everySaid('.subject-answer .subject-months li').map((x) => x.split(': ')[1]) }
  }
  function onQuestion(s: SubjectId) {
    const q = firstOn(s)
    showAsk(q.id, q.subs[0])
    return { head: said('.ap-lead .subject-head'), first: said('.ap-lead > p:not(.subject-head)'), months: everySaid('.ap-months li').flatMap((x) => x.split(': ')[1] ?? []) }
  }

  it.each(CHOICES)('how each side of life stands: the question page and Readings, on %s (combined: %s)', async (lens, combine) => {
    save(lens, combine)
    askQuestion('any')
    show(<AskPage {...page} />)
    const marks = SUBJECTS.map((s) => said(`[aria-labelledby="ap-${firstOn(s).id}"] .mp-stand`))
    for (const [i, s] of SUBJECTS.entries()) {
      const read = await onReadings(s)
      const asked = onQuestion(s)
      expect(asked.head, s).toBe(read.head)
      // Its card on the first view has the word that the main tradition's own card has on Readings.
      if (!combine && marks[i]) expect(read.first, s).toContain(marks[i])
      if (!combine) expect(read.first, s).toContain(asked.first)
    }
  }, 60_000)
  it.each(CHOICES)('how a side of life stands: the bar in Life at a glance and what a tap on it opens, on %s (combined: %s)', (lens, combine) => {
    save(lens, combine)
    showRead('all')
    const bars = [...box.querySelectorAll('.glance-row')].map((x) => [x.querySelector('.glance-name')!.textContent!, x.querySelector('.glance-word')!.textContent!])
    for (const [name, word] of bars) {
      showRead('all')
      act(() => [...box.querySelectorAll<HTMLElement>('.glance-row')].find((x) => x.querySelector('.glance-name')!.textContent === name)!.click())
      expect(said('.subject-answer h2')).toBe(name)
      const w = SUBJECT_WORDS.en
      const s = SUBJECTS.find((x) => w.name[x] === name)!
      const head = (['easy', 'mixed', 'care', 'split'] as const).find((k) => w.head[s][k] === said('.subject-answer .subject-head'))
      expect(head === 'split' ? 'Split' : head && w.ease[head], name).toBe(word)
    }
  })
  it.each(CHOICES)('which months help: the question page and Readings, on %s (combined: %s)', async (lens, combine) => {
    save(lens, combine)
    for (const s of SUBJECTS) {
      const read = await onReadings(s)
      expect(onQuestion(s).months, s).toEqual(read.months)
    }
  }, 60_000)
  it.each(CHOICES)('which day is best: the question page and Good days, on %s (combined: %s)', (lens, combine) => {
    save(lens, combine)
    for (const [q, sub] of [['job', 'newjob'], ['health', 'surgery'], ['bigday', 'marry']] as const) {
      showAsk(q, sub)
      if (q === 'bigday') press('Bob', '.ap-part button')
      const asked = daysSaid()
      expect(asked.days.length, sub).toBeGreaterThan(0)
      // What "Search more days" on the question page asks Good days for.
      askGoodDays({ purpose: PURPOSE[sub], from: '2026-12-22', days: 60, with: q === 'bigday' ? 'p1' : undefined })
      show(<GoodDaysView />)
      expect(asked, sub).toEqual(daysSaid())
    }
  }, 60_000)
  it.each(CHOICES)('how two people match: the question page and Compatibility, on %s (combined: %s)', (lens, combine) => {
    save(lens, combine)
    showAsk('together', 'register')
    press('Bob', '.ap-part button')
    const asked = everySaid('.ap-part:not(.ap-lead) > p')[0]
    show(<MatchPage />)
    // Combined, Compatibility answers for all the arts together; else the main tradition does, with its own score.
    const answer = combine ? said('.mt-summary > p')! : said('.mt-headline b')!
    expect(asked).toContain(answer.split('.')[0])
    expect(asked).toContain(combine ? /average score is (\d+)/.exec(answer)![1] : `${said('.mt-num')} out of 100`)
  })
})

describe('the main tradition says beside the others what it says alone', () => {
  // The choice of a main one is kept for the visit.
  afterAll(() => setMain('chinese'))
  afterEach(clearGoodDaysAsk)
  /** The same page with everything chosen and this tradition as the main one, then with its first art alone. */
  function both<T>(c: (typeof GROUPS)[number]['id'], el: () => React.ReactElement, read: () => T): [T, T] {
    save('world')
    setMain(c)
    show(el())
    const beside = read()
    save(`art:${mainArtOf(ORDER.culture, c)}` as Lens)
    show(el())
    return [beside, read()]
  }
  const cultures = GROUPS.map((g) => g.id)
  it.each(cultures)('%s, on My day', (c) => {
    // The good hours are the first row; the Thai holy days come after them for anyone with Thai in the choice.
    const [beside, alone] = both(c, () => <HomePage {...page} />, () => [said('.yd-head'), said('.day-ban'), everySaid('.day-wear li'), said('.day-avoid'), said('.day-rows dd')])
    expect(beside[0]).toBeTruthy()
    expect(beside).toEqual(alone)
  })
  it.each(cultures)('%s, on Good days', (c) => {
    const [beside, alone] = both(
      c,
      () => {
        askGoodDays({ purpose: 'contract', from: '2026-12-22', days: 30 })
        return <GoodDaysView />
      },
      daysSaid,
    )
    expect(beside.days.length).toBeGreaterThan(0)
    expect(beside).toEqual(alone)
  })
  const year = () => ({
    stands: [...box.querySelector('.ya-year')!.querySelectorAll('p:not(.ya-next)')].map((x) => x.textContent),
    months: everySaid('.ya-month-head'),
  })
  const mainArt = (c: (typeof cultures)[number]) => mainArtOf(ORDER.culture, c)!
  it.each(cultures.filter((c) => hasSlot(mainArt(c), 'yearAhead') && !yearOnly(mainArt(c))))('%s, on Year ahead', (c) => {
    const [beside, alone] = both(c, () => <YearAheadPage />, year)
    expect(beside.months).toHaveLength(12)
    expect(beside).toEqual(alone)
  })
  it.each(cultures.filter((c) => yearOnly(mainArt(c))))('%s, which names the year and no month, calls no month “nothing special” on Year ahead', (c) => {
    save('world')
    setMain(c)
    show(<YearAheadPage />)
    // The others do mark the months, and on its own it says nothing of them.
    expect(everySaid('.ya-month .mp-stand').length).toBeGreaterThan(0)
    expect(everySaid('.ya-month-line').filter((x) => x === YEARAHEAD_PAGE_WORDS.en.quietMonth)).toEqual([])
  })
  it.each([
    ['mix:javabali+thai+western', 'western', 'Western'],
    ['mix:javabali+thai', 'thai', 'Thai'],
  ] as const)('a main tradition with no months for the year, on %s: the page says whose stand in their place', (lens, art, name) => {
    save(lens)
    setMain('javabali')
    const text = show(<YearAheadPage />)
    const beside = year()
    save(`art:${art}`)
    show(<YearAheadPage />)
    expect(beside).toEqual(year())
    expect(text).toContain(`Java and Bali has no monthly reading for these details, so this is the ${name} one.`)
  })
  it.each(cultures)('%s, on Compatibility', (c) => {
    const [beside, alone] = both(c, () => <MatchPage />, () => ['.mt-headline', '.mp-score', '.mt-points'].map(said))
    expect(beside[0]).toBeTruthy()
    expect(beside).toEqual(alone)
  })
})

describe('Compatibility with one art', () => {
  it.each(ORDER.culture)('%s: the headline is the card’s, with no average of one art', (art) => {
    save(`art:${art}`)
    const text = show(<MatchPage />)
    const card = box.querySelector('.mt-art')!
    const tone = card.querySelector('.mt-tone')
    // Mahabote, the Tibetan art and Java give a sentence and no mark (ArtMatch.noMark): no badge on the answer.
    if (art === 'mahabote' || art === 'tibetan' || art === 'javabali') {
      expect(tone).toBeNull()
      expect(text).toMatch(/names the kind of tie you have and gives no score|in four parts of life and gives no score/)
    } else {
      expect(tone).not.toBeNull()
      // The headline, the badge and the colours are of one mark.
      const [mark] = [...tone!.classList].filter((x) => x !== 'mt-tone')
      expect(card.classList).toContain(`mt-${mark}`)
      expect(card.querySelector('.mt-headline b')!.textContent!.length).toBeGreaterThan(3)
      const bar = card.querySelector('.mt-fill')
      if (bar) expect(bar.classList).toContain(mark)
    }
    expect(box.querySelectorAll('.mt-bar-row')).toHaveLength(1)
    // One art is the whole answer: no second card, and no verdict of several.
    expect(box.querySelectorAll('.mt-art')).toHaveLength(1)
    expect(box.querySelector('.mt-summary')).toBeNull()
    expect(text).not.toMatch(/of 1 arts|the arts are split|average score/i)
  })
})

describe('Year ahead with one art', () => {
  it.each(ORDER.culture)('%s: never "No art is chosen", and no empty best or hardest line', (art) => {
    save(`art:${art}`)
    const text = show(<YearAheadPage />)
    expect(text).not.toMatch(/No art is chosen|switched off|no month stands out/)
    expect(text).not.toMatch(/of 1 (arts|traditions)/)
    // Something useful always shows: months, or the reason there are none (Sukuyō doesn't read the year; Mahabote names the year and leaves the months).
    expect(!!box.querySelector('.ya-month') || !!box.querySelector('.ya-silent') || ((art === 'mahabote' || art === 'tibetan') && !!box.querySelector('.ya-art-years') && /no marks? on single months/.test(text)) || (!hasSlot(art, 'yearAhead') && !!box.querySelector('.no-slot'))).toBe(true)
  })
  it('asks for the birth time when that is what is missing', () => {
    save('art:ziwei', false, [{ ...A, timeUnknown: true }])
    expect(show(<YearAheadPage />)).toContain('needs your birth time')
    expect(box.querySelector('.ya-silent a')!.getAttribute('href')).toBe('#people')
  })
})

describe('other arts stay out', () => {
  it('Today’s colours are only the chosen art’s, and say so when it has none', () => {
    save('art:ziwei')
    const text = show(<TodayPage />)
    expect(text).toContain('Zi Wei has no lucky colours here yet')
    expect(text).not.toContain('ทักษา')
  })
  it.each(ORDER.culture)('%s: Today promises a good time only when it shows one', (art) => {
    save(`art:${art}`)
    const text = show(<TodayPage />)
    const shown = /Right now (Good|Excellent)|Next good stretch|Add today’s/.test(text)
    if (/good times? below/.test(text)) expect(shown).toBe(true)
  })
  it('Readings shows no element guide or other art’s colours for a Hindu choice', () => {
    save('art:vedic')
    expect(showRead('life')).not.toContain('Using your elements')
    openFolds('.read-lucky')
    expect(everySaid('.lucky-page h3')).toEqual(['Indian planet colours'])
    save('art:bazi')
    expect(showRead('life')).toContain('Using your elements')
  })
  it('the Chinese almanac’s words show on Good days only when it is read', () => {
    const purpose = PURPOSES.find((p) => p.terms.length)!
    save('art:thai')
    expect(show(<PurposeNote purpose={purpose} lang="en" arts={['thai']} />)).not.toContain('Chinese almanac')
    expect(show(<PurposeNote purpose={purpose} lang="en" arts={['bazi', 'thai']} />)).toContain('Chinese almanac')
  })
  it('stones follow the choice, with a way to show all, and change with it', () => {
    save('culture:indian')
    show(<CharmsPage />)
    // The charms keep to the choice too (finder.test.tsx).
    press('Charms', '[role="tab"]')
    showAll()
    const charms = CHARMS.filter((c) => c.origins.includes('indian')).length
    expect(box.querySelectorAll('.shelf-card').length).toBe(charms)
    press('Stones', '[role="tab"]')
    showAll()
    const text = box.textContent
    const n = filterStones(STONES, null, null, 'indian').length
    expect(box.querySelectorAll('.shelf-card').length).toBe(n)
    expect(text).toContain('Show all')
    press('Show all')
    showAll()
    expect(box.querySelectorAll('.shelf-card').length).toBe(STONES.length)
    act(() => setLens('culture:chinese'))
    showAll()
    expect(box.querySelectorAll('.shelf-card').length).toBe(filterStones(STONES, null, null, 'chinese').length)
    act(() => setLens('culture:korean'))
    showAll()
    expect(box.querySelectorAll('.shelf-card').length).toBe(STONES.length)
    expect(box.textContent).toContain('nothing here from the Korean tradition yet')
  })
  it('every stone has a tradition, and its own text backs the Indian and Chinese ones', () => {
    expect(Object.keys(STONE_TRADITIONS).sort()).toEqual(STONES.map((s) => s.id).sort())
    for (const s of STONES) {
      const t = STONE_TRADITIONS[s.id]
      expect(t.length, s.id).toBeGreaterThan(0)
      for (const c of t) expect(STONE_ORIGINS as readonly string[]).toContain(c)
      if (t.includes('chinese')) expect(s.saidToHelp.en, s.id).toContain('Chinese')
      if (t.includes('indian')) expect(s.sources.some((x) => /navaratna/i.test(x.title + (x.url ?? ''))), s.id).toBe(true)
      expect(t.includes('thai'), s.id).toBe(/Thai/.test(s.saidToHelp.en))
    }
  })
  it('places follow the tradition, wherever they stand', () => {
    const ids = (c: 'indian' | 'chinese' | 'thai' | 'japanese') => filterPlaces(PLACES, null, null, c).map((p) => p.id)
    expect(ids('indian')).toEqual(expect.arrayContaining(['erawan-shrine', 'wat-khaek-silom', 'wat-saman-rattanaram', 'batu-caves']))
    expect(ids('chinese')).toEqual(expect.arrayContaining(['wat-leng-noei-yi', 'thian-hock-keng', 'wong-tai-sin-temple']))
    expect(ids('chinese')).not.toContain('wat-pho')
    expect(ids('japanese')).toContain('sriracha-shinto-shrine')
    expect(ids('thai')).toContain('erawan-shrine')
    expect(ids('thai')).not.toContain('sriracha-shinto-shrine')
  })
})

describe('before any birth details', () => {
  it('no page reads the example person as real', () => {
    save('art:bazi', false, [])
    expect(show(<ReadPage onEdit={() => {}} />)).toContain('Add them first')
    expect(box.querySelector('.life-periods')).toBeNull()
    expect(show(<YearAheadPage />)).toContain('needs your birth details first')
    expect(show(<TodayPage />)).toContain('a general reading')
  })
  it('someone born on the example day can say so', () => {
    const id = addPerson()
    const p = { id, form: { ...DEFAULT_FORM, name: '' }, updated: '' }
    expect(isUnfilled(p)).toBe(true)
    expect(isUnfilled({ ...p, confirmed: true })).toBe(false)
    expect(isUnfilled({ ...p, form: { ...p.form, date: '1990-01-02' } })).toBe(false)
    confirmPerson(id)
    _resetPeopleCache()
    expect(JSON.parse(localStorage.getItem('bazi.people.v1')!).people.find((x: { id: string }) => x.id === id).confirmed).toBe(true)
  })
})

describe('dates, one way in each language', () => {
  it('Thai is always พ.ศ.', () => {
    expect(longDate('2026-12-22', 'th')).toBe('วันอังคารที่ 22 ธันวาคม 2569')
    expect(shortDate('2026-12-22', 'th')).toBe('22 ธ.ค. 2569')
    expect(monthYear(2026, 12, 'th')).toBe('ธันวาคม 2569')
    expect(longDate('2026-12-22', 'en')).toBe('Tuesday 22 December 2026')
    expect(shortDate('', 'th')).toBe('')
  })
})
