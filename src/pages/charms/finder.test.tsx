// @vitest-environment happy-dom
// The charm finder (ROADMAP J34): by wish, by tradition (starting on the choice of what to see) and by
// where a charm is kept; one charm's page; the guide to getting one safely; and what the data must say.
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { box, choose, draw, reset, showAll } from '../../testing/page.tsx'
import CharmsPage from './CharmsPage.tsx'
import { FINDER_START, filterCharms, type FinderFilters } from './finder.ts'
import { CHARMS, CHARM_ORIGINS } from '../../sections/charms/charmList.ts'
import { CHARM_USES } from '../../sections/charms/charmTypes.ts'
import type { OriginId } from '../../systems/regions.ts'
import { BUY_SAFELY, BUY_SOURCES } from '../../sections/charms/buySafely.ts'
import { purposeById } from '../../calendar/purposes.ts'
import { setLens, startFilter, type CultureFilter } from '../../shared/lens/lens.ts'
import { last } from '../../shared/main/tabMemory.ts'
import { STONES } from '../../sections/charms/data.ts'
import { filterStones } from './filters.ts'
import { CHARMS_WORDS } from './words.ts'

beforeAll(() => {
  window.scrollTo = () => {}
})
afterEach(() => {
  reset()
  last.clear() // the page remembers its open tab for the visit
})
function show(lens: string, lang: 'en' | 'th' = 'en', go?: (tab: string) => void) {
  choose(lens, lang)
  draw(<CharmsPage go={go} />)
}
const click = (text: string) => {
  const b = [...box.querySelectorAll('button')].find((x) => x.textContent?.includes(text))
  if (!b) throw new Error(`no button “${text}”`)
  act(() => b.click())
}
const tab = (name: string) => act(() => [...box.querySelectorAll<HTMLButtonElement>('[role=tab]')].find((x) => x.textContent === name)!.click())
/** The button beside "Showing Korean only", and not the list's own "Show all 38". */
const everyTradition = () => act(() => box.querySelector<HTMLButtonElement>('.lens-only button')!.click())
const cards = () => [...box.querySelectorAll('.shelf-card strong')].map((x) => x.textContent)
const byId = (id: string) => CHARMS.find((c) => c.id === id)!

const SIX = ['thai', 'chinese', 'japanese', 'korean', 'indian', 'western'] as const

describe('the charm list', () => {
  it('holds 35 to 40 charms, some for every wish and tradition', () => {
    expect(CHARMS.length).toBeGreaterThanOrEqual(35)
    expect(CHARMS.length).toBeLessThanOrEqual(40)
    for (const t of SIX) expect(filterCharms(CHARMS, FINDER_START, t).length, t).toBeGreaterThanOrEqual(4)
    for (const u of CHARM_USES) expect(CHARMS.filter((c) => c.uses.includes(u)).length, u).toBeGreaterThanOrEqual(2)
  })
  it('gives each charm its meaning, first use, care and an opened source', () => {
    for (const c of CHARMS) {
      expect(c.place.length, c.id).toBeGreaterThan(0)
      expect(c.firstUse.length, c.id).toBeGreaterThan(0)
      expect(c.care.length, c.id).toBeGreaterThan(0)
      expect(new Set(c.uses).size, c.id).toBe(c.uses.length)
      for (const s of c.sources) expect(s.url, c.id).toMatch(/^https:\/\//)
      if (c.goodDay) expect(purposeById(c.goodDay), c.id).toBeTruthy()
    }
  })
  it('never says ซื้อ or ขาย of a Thai temple charm', () => {
    for (const c of CHARMS.filter((x) => x.temple)) for (const l of [c.what, c.meaning, ...c.place, ...c.firstUse, ...c.care, ...(c.buying ?? [])]) expect(l.th.replace(/ค้าขาย/g, ''), c.id).not.toMatch(/ซื้อ|ขาย/)
  })
  it('keeps the safety notes: no human remains, no binding spells, no mercury, no ivory', () => {
    const text = (id: string) => byId(id).safety!.map((x) => x.en).join(' ')
    expect(text('kuman-thong')).toMatch(/person’s body is against the law/)
    expect(text('kuman-thong')).toContain('Children shouldn’t take one in on their own')
    expect(text('sarika')).toMatch(/dead body. Don’t accept one.*make a certain person love you/s)
    expect(byId('bia-kae').uses).not.toContain('health') // it holds mercury
    expect(text('palad-khik')).toContain('No one’s heart should be forced')
    expect(text('bia-kae')).toMatch(/mercury.*poisonous/s)
    expect(text('bujeok')).toMatch(/drink the ash. Don’t/)
    expect(byId('palad-khik').buying![0].en).toContain('ivory')
    expect(BUY_SAFELY.map((p) => p.id)).toEqual(['words', 'fakes', 'scams', 'abroad', 'wildlife', 'remains', 'poison'])
    expect(BUY_SOURCES.length).toBeGreaterThan(4)
  })
  it('has no English word in its Thai lines', () => {
    for (const c of CHARMS) for (const l of [c.names, c.what, c.meaning, ...c.place, ...c.firstUse, ...c.care, ...c.taboos, ...(c.retire ?? []), ...(c.buying ?? []), ...(c.safety ?? [])]) expect(l.th, c.id).not.toMatch(/[A-Za-z]/)
    for (const p of BUY_SAFELY) for (const l of [p.title, ...p.lines]) expect(l.th).not.toMatch(/[A-Za-z]/)
  })
})

describe('the filters', () => {
  it('starts on the traditions of the choice of what to see', () => {
    expect(startFilter(CHARM_ORIGINS, 'all')).toBeNull()
    for (const t of SIX) expect(startFilter(CHARM_ORIGINS, `culture:${t}`)).toBe(t)
    expect(startFilter(CHARM_ORIGINS, 'mix:thai+chinese')).toBe('mine')
  })
  it('matches the wish, the tradition and where it is kept', () => {
    setLens('mix:chinese+korean+japanese')
    const ids = (f: Partial<FinderFilters>, t: CultureFilter<OriginId> = null) => filterCharms(CHARMS, { ...FINDER_START, ...f }, t).map((c) => c.id)
    expect(ids({ use: 'love' }, 'chinese')).toEqual(['yue-lao-thread'])
    expect(ids({}, 'mine')).toEqual(expect.arrayContaining(['omamori', 'bujeok']))
    expect(ids({}, 'mine')).not.toContain('takrut')
    expect(ids({ kept: 'home' })).toContain('pixiu') // worn or kept at home
    expect(ids({ kept: 'home' })).not.toContain('omamori')
    expect(ids({ kept: 'worn' })).not.toContain('ema')
  })
})

describe('the blue eye bead', () => {
  it('is credited to Turks, Greeks and Iranians, and someone who follows the West keeps it', () => {
    expect(byId('nazar').origins).toEqual(['turkish', 'greek', 'iranian'])
    expect(CHARM_ORIGINS).toEqual([...SIX, 'turkish', 'greek', 'iranian'])
    expect(startFilter(CHARM_ORIGINS, 'mix:thai+chinese+japanese+korean+indian+western')).toBeNull()
    show('culture:western')
    tab('Charms')
    showAll()
    expect(cards()).toContain('Blue eye bead (Nazar)')
    click('Blue eye bead (Nazar)')
    expect(box.querySelector('.shelf-detail header')!.textContent).toContain('Turkish, Greek and Iranian')
    expect(box.querySelector('.shelf-detail header')!.textContent).not.toContain('Western')
    for (const t of ['turkish', 'greek', 'iranian', 'western'] as const) expect(filterCharms(CHARMS, FINDER_START, t).map((c) => c.id)).toContain('nazar')
    expect(filterCharms(CHARMS, FINDER_START, 'thai').map((c) => c.id)).not.toContain('nazar')
  })
})

describe('the page', () => {
  it('opens on “Find mine”: a wish gives the charms and the stones for it', () => {
    show('all')
    expect(box.querySelector('[role=tab][aria-selected=true]')!.textContent).toBe('Find mine')
    expect(box.textContent).toContain('What do you want help with?')
    expect(cards()).toEqual([])
    click('Love')
    showAll()
    const love = CHARMS.filter((c) => c.uses.includes('love')).map((c) => c.names.en)
    expect(cards()).toEqual([...love, ...filterStones(STONES, 'love', null).map((x) => x.names.en)])
    // Something to keep at home is no stone to wear.
    click('Kept at home or in a shop')
    showAll()
    expect(cards()).toEqual(filterCharms(CHARMS, { ...FINDER_START, use: 'love', kept: 'home' }, null).map((c) => c.names.en))
    expect(cards().length).toBeGreaterThan(0)
  })
  it('“Find mine” says which tradition it shows, and shows every one on request, the wish still chosen', () => {
    show('culture:thai')
    click('Love')
    showAll()
    const love = (t: CultureFilter<OriginId>) => [...filterCharms(CHARMS, { ...FINDER_START, use: 'love' }, t).map((c) => c.names.en), ...filterStones(STONES, 'love', null, t).map((x) => x.names.en)]
    expect(cards()).toEqual(love('thai'))
    // One line for the charms and the stones under them.
    expect([...box.querySelectorAll('.lens-only')].map((x) => x.textContent)).toEqual([expect.stringContaining('Showing Thai only, as you chose under “What to see”')])
    everyTradition()
    showAll()
    expect(cards()).toEqual(love(null))
    expect(box.querySelector('.lens-only')).toBeNull()
  })
  it('“Find mine” says so of each list where the app has charms of a tradition and no stones', () => {
    show('culture:korean')
    click('Love')
    expect([...box.querySelectorAll('.lens-only')].map((x) => x.textContent)).toEqual([expect.stringContaining('Showing Korean only'), expect.not.stringContaining('Showing Korean only')])
  })
  it('“Find mine” is not narrowed by a tradition picked on the list of charms', () => {
    show('all')
    tab('Charms')
    click('Adjust')
    const whose = box.querySelector<HTMLSelectElement>('.shelf-picker select')!
    act(() => {
      whose.value = 'korean'
      whose.dispatchEvent(new Event('change', { bubbles: true }))
    })
    click('Done')
    tab('Find mine')
    click('Money')
    showAll()
    expect(cards()).toEqual(expect.arrayContaining(filterCharms(CHARMS, { ...FINDER_START, use: 'money' }, null).map((c) => c.names.en)))
  })
  it('“Show everything” in “Find mine” shows every tradition for the same wish', () => {
    // A wish and a place that one tradition has nothing for.
    const [lens, use, kept] = SIX.flatMap((t) => CHARM_USES.flatMap((u) => (['worn', 'home'] as const).map((k) => [t, u, k] as const))).find(([t, u, k]) => !filterCharms(CHARMS, { use: u, kept: k }, t).length)!
    show(`culture:${lens}`)
    click(CHARMS_WORDS.en.use[use])
    click(CHARMS_WORDS.en.kept[kept])
    expect(box.querySelector('.shelf-none')).not.toBeNull()
    act(() => box.querySelector<HTMLButtonElement>('.shelf-none button')!.click())
    showAll()
    expect(box.querySelector('[role=tab][aria-selected=true]')!.textContent).toBe('Find mine')
    expect(cards()).toEqual(expect.arrayContaining(filterCharms(CHARMS, { ...FINDER_START, use }, null).map((c) => c.names.en)))
    expect([...box.querySelectorAll('h3')].map((h) => h.textContent)).toContain(`${CHARMS_WORDS.en.charms}: ${CHARMS_WORDS.en.use[use]}`)
  })
  it('lists the charms of the chosen tradition, says so, and shows every one on request', () => {
    show('culture:korean')
    tab('Charms')
    expect(cards()).toEqual(CHARMS.filter((c) => c.origins.includes('korean')).map((c) => c.names.en))
    expect(box.textContent).toContain('Showing Korean only, as you chose under “What to see” (the 👁️ button at the top).')
    everyTradition()
    showAll()
    expect(cards()).toHaveLength(CHARMS.length)
  })
  it('keeps a mix to its own traditions, and follows a new choice while the page is open', () => {
    show('mix:thai+chinese')
    tab('Charms')
    showAll()
    const of = (...ts: OriginId[]) => CHARMS.filter((c) => c.origins.some((t) => ts.includes(t))).map((c) => c.names.en)
    expect(cards()).toEqual(of('thai', 'chinese'))
    act(() => setLens('culture:japanese'))
    showAll()
    expect(cards()).toEqual(of('japanese'))
  })
  it('keeps "Show all" when a charm is opened and closed, and comes back to its card', () => {
    show('culture:korean')
    tab('Charms')
    everyTradition()
    showAll()
    click('Italian horn (Cornicello)')
    click('Back')
    // The list is short again, but long enough to hold the card somebody comes back to.
    expect(cards()).toContain('Italian horn (Cornicello)')
    showAll()
    expect(cards()).toHaveLength(CHARMS.length)
  })
  it('has one belief notice on every shelf', () => {
    show('all')
    for (const shelf of ['Find mine', 'Charms', 'Stones', 'Bracelet']) {
      tab(shelf)
      expect(box.textContent!.match(/personal belief|own judgement|for fun|proven/gi), shelf).toEqual(['personal belief', 'own judgement'])
    }
  })
  it('keeps the filter when a charm is opened and closed', () => {
    show('all')
    tab('Charms')
    click('Adjust')
    click('Travel')
    click('Done')
    showAll()
    const before = cards()
    expect(before).toContain('Blue eye bead (Nazar)')
    expect(before.length).toBeLessThan(CHARMS.length)
    click('Blue eye bead (Nazar)')
    for (const x of ['What people believe it brings', 'The first time', 'How to look after it', 'Before you buy one', 'Where this comes from']) expect(box.textContent).toContain(x)
    click('Back')
    showAll()
    expect(cards()).toEqual(before)
  })
  it('explains กุมารทอง in Thai with its safety note, and goes to the guide and back to the charm', () => {
    show('culture:thai', 'th')
    tab('เครื่องราง')
    showAll()
    click('กุมารทอง')
    expect(box.querySelector('.shelf-care')!.textContent).toContain('ผิดกฎหมาย')
    expect(box.textContent).toContain('ก่อนเช่าบูชา')
    click('วิธีเลือกให้ปลอดภัย')
    expect(box.querySelector('h2')!.textContent).toBe('เลือกเครื่องรางอย่างไรให้ปลอดภัย')
    expect(box.textContent).toContain('1441')
    click('กลับ')
    expect(box.querySelector('h2')!.textContent).toBe('กุมารทอง')
  })
  it('sends a Buddha amulet to the good days for blessing', () => {
    let to = ''
    show('culture:thai', 'en', (tab) => { to = tab })
    tab('Charms')
    click('Buddha amulet')
    click('Find a good day to have it blessed')
    expect(to).toBe('gooddays')
  })
})
