// @vitest-environment happy-dom
// The other pages, answer first (ROADMAP J20): Readings, Compatibility and Good days each open on the
// answer, with what to choose in the open, and keep the rest in a tab or behind a tap.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { act, type ReactElement } from 'react'
import { box, draw, reset } from '../../testing/page.tsx'
import ReadPage from './ReadPage.tsx'
import MatchPage from '../match/MatchPage.tsx'
import GoodDaysView from '../gooddays/GoodDaysView.tsx'
import { askGoodDays } from '../gooddays/handoff.ts'
import { _resetPeopleCache } from '../../people/people.ts'
import { _resetLensCache } from '../../shared/lens/lens.ts'
import { KEYS } from '../../core/store/keys.ts'

const place = { name: 'Bangkok', country: 'Thailand', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }
const form = (name: string, date: string, time: string, gender: string) => ({ name, date, time, timeUnknown: false, place, manualZone: '', manualLongitude: '', manualLatitude: '', gender, useTrueSolarTime: false, ziHourRule: 'next-day' })

beforeAll(() => {
  window.scrollTo = () => {}
})
afterEach(reset)

function show(el: ReactElement, lang: 'en' | 'th', lens: object) {
  localStorage.setItem('bazi.lang.v1', lang)
  localStorage.setItem('bazi.lens.v1', JSON.stringify(lens))
  localStorage.setItem(
    'bazi.people.v1',
    JSON.stringify({ people: [{ id: 'test', form: form('Test', '1994-04-15', '09:31', 'male'), updated: '2026-12-01T00:00:00.000Z' }, { id: 'qi', form: form('Qi', '1996-08-20', '14:00', 'female'), updated: '2026-12-01T00:00:00.000Z' }], activeId: 'test', meId: 'test' }),
  )
  _resetPeopleCache()
  _resetLensCache()
  draw(el)
}
const button = (text: string) => {
  const b = [...box.querySelectorAll('button')].find((x) => x.textContent?.trim() === text) ?? [...box.querySelectorAll('button')].find((x) => x.textContent?.includes(text))
  if (!b) throw new Error(`no button “${text}”`)
  return b
}
const click = (text: string) => act(() => button(text).click())
const sheet = () => box.querySelector('.sheet')
/** A tab of Readings: they are kept for the visit, so each test opens its own. */
const tab = (name: string) => act(() => [...box.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find((b) => b.textContent === name)!.click())
const openFold = (d: HTMLDetailsElement) =>
  act(() => {
    d.open = true
    d.dispatchEvent(new Event('toggle'))
  })

describe('Readings, answer first', () => {
  it('opens a Thai reader on one card of main results, with each art closed and no choice to make', () => {
    show(<ReadPage onEdit={() => {}} />, 'th', { lens: 'culture:thai', combine: false, chosen: true })
    // Three tabs, as there is no other tradition: the overview, the Thai readings, and life and luck.
    expect([...box.querySelectorAll('[role="tab"]')].map((b) => b.textContent)).toEqual(['ภาพรวม', 'ไทย', 'ช่วงชีวิต สี\u2060มงคล'])
    tab('ไทย')
    expect(box.querySelector('.adjust-btn')).toBeNull()
    expect([...box.querySelectorAll('.together')]).toHaveLength(1)
    expect([...box.querySelectorAll('.together-art')]).toHaveLength(1)
    expect(box.querySelectorAll('.art-section.closed')).toHaveLength(1)
    expect(box.querySelector('.art-body')).toBeNull()
    // The card comes before the art, and numerology (เลขศาสตร์), which Thai books read too, waits in a fold after it.
    const html = box.innerHTML
    expect(html.indexOf('together-thai')).toBeLessThan(html.indexOf('id="art-thai"'))
    expect(html.indexOf('id="art-thai"')).toBeLessThan(html.indexOf('read-extra'))
    const extra = box.querySelector<HTMLDetailsElement>('details.read-extra')!
    expect(extra.open).toBe(false)
    openFold(extra)
    expect(extra.querySelectorAll('.together-art')).toHaveLength(1)
    expect(extra.querySelector('#art-numerology')!.className).toContain('closed')
    // One tap opens an art's full reading.
    act(() => box.querySelector<HTMLButtonElement>('#art-thai .art-toggle')!.click())
    expect(box.querySelector('#art-body-thai')).not.toBeNull()
    expect(box.querySelector('#art-thai .art-toggle')!.textContent).toBe('ซ่อน')
  })

  it('keeps life periods, lucky colours and the element guide in a tab, the last two drawn only when opened', () => {
    show(<ReadPage onEdit={() => {}} />, 'en', { lens: 'art:bazi', combine: false, chosen: true })
    tab('Life & luck')
    expect(box.querySelector('.life-periods h2')!.textContent).toContain('Life periods')
    const lucky = box.querySelector<HTMLDetailsElement>('details.read-lucky')!
    expect(lucky.open).toBe(false)
    expect(lucky.querySelector('.lucky-page')).toBeNull()
    openFold(lucky)
    expect(lucky.querySelector('.lucky-page')).not.toBeNull()
    const elements = box.querySelector<HTMLDetailsElement>('details.read-elements')!
    expect(elements.open).toBe(false)
    expect(elements.querySelector('.fold-body')).toBeNull()
    openFold(elements)
    expect(elements.querySelector('.fold-body')!.textContent!.length).toBeGreaterThan(100)
  })

  it('has a line for each culture beside the main one, and leads from the card that names the elements to the element guide (J47)', () => {
    show(<ReadPage onEdit={() => {}} />, 'en', { lens: 'all', combine: true, chosen: true })
    tab('Chinese')
    expect(box.querySelector('#together-chinese')).not.toBeNull()
    const link = box.querySelector('#together-chinese')!.nextElementSibling!
    expect(link.textContent).toBe('How to use your elements')
    act(() => link.querySelector('button')!.click())
    expect(box.querySelector('[role="tab"][aria-selected="true"]')!.textContent).toBe('Life & luck')
    expect(box.querySelectorAll('.read-elements')).toHaveLength(1)
    tab('Others')
    const lines = [...box.querySelectorAll<HTMLDetailsElement>('.mp-other')]
    expect(lines.map((d) => d.querySelector('.fold-title')!.textContent)).toEqual(['Korean', 'Japanese', 'Indian', 'Thai', 'Western'].map((c) => `Read it the ${c} way`))
    openFold(lines[2])
    expect(lines[2].querySelector('#together-indian')).not.toBeNull()
    expect(box.querySelectorAll('.together')).toHaveLength(1)
  })

  it('has no tab for others with one culture, and puts the reading before the chart (J47)', () => {
    show(<ReadPage onEdit={() => {}} />, 'en', { lens: 'art:bazi', combine: false, chosen: true })
    expect([...box.querySelectorAll('[role="tab"]')].map((b) => b.textContent)).toEqual(['Overview', 'Chinese', 'Life & luck'])
    tab('Chinese')
    act(() => box.querySelector<HTMLButtonElement>('#art-bazi .art-toggle')!.click())
    const html = box.querySelector('#art-body-bazi')!.innerHTML
    expect(html.indexOf('reading-head')).toBeLessThan(html.indexOf('id="chart-bazi"'))
    expect(html.indexOf('id="chart-bazi"')).toBeLessThan(html.indexOf('Four pillars'))
  })

  it('shows every other culture, and narrows them to a family from the Adjust panel', () => {
    show(<ReadPage onEdit={() => {}} />, 'en', { lens: 'all', combine: true, chosen: true })
    tab('Others')
    const row = () => box.querySelector('.adjust-row')!.textContent
    const cultures = () => [...box.querySelectorAll('.mp-other .fold-title')].map((x) => x.textContent!.replace(/^Read it the | way$/g, ''))
    expect(row()).toContain('Showing: Everything')
    expect(box.querySelectorAll('.mp-family')).toHaveLength(3)
    expect(cultures()).toHaveLength(5)
    // All closed, and nothing in them drawn yet.
    expect(box.querySelectorAll('.mp-other[open], .together, .art-body')).toHaveLength(0)
    // The catalogue of the arts sits in a fold at the foot.
    expect(box.querySelector<HTMLDetailsElement>('details.read-systems')!.open).toBe(false)
    click('Adjust')
    expect(sheet()!.textContent).toContain('Which readings to show')
    act(() => [...sheet()!.querySelectorAll('button')].find((b) => b.textContent === 'East Asian')!.click())
    click('Done')
    expect(sheet()).toBeNull()
    expect(row()).toContain('Showing: East Asian')
    expect(box.querySelectorAll('.mp-family')).toHaveLength(1)
    expect(cultures()).toEqual(['Korean', 'Japanese'])
    // One culture is one tap on its line.
    openFold(box.querySelector<HTMLDetailsElement>('.mp-other')!)
    expect(box.querySelectorAll('.group-page')).toHaveLength(1)
    expect(box.querySelector('#art-saju')).not.toBeNull()
  })
})

describe('Compatibility, answer first', () => {
  it('asks who and what for in the open, answers in one card, and keeps the detail under Why?', () => {
    show(<MatchPage />, 'en', { lens: 'all', combine: true, chosen: true })
    const who = box.querySelector('.mp-match-who')!
    expect(who.textContent).toContain('Test')
    const on = () => [...who.querySelectorAll('.person-chip.active')].map((b) => b.textContent)
    expect(on()).toEqual(['Qi', 'Partner or marriage'])
    // With few people there is no list to pull down.
    expect([...box.querySelectorAll('select')]).toEqual([])
    const cards = [...box.querySelectorAll('.match-page > [data-ask] > .card')]
    expect(cards).toHaveLength(1)
    expect(cards[0].querySelector('.mt-bars')).not.toBeNull()
    const why = box.querySelector<HTMLDetailsElement>('details.mt-why')!
    expect(why.open).toBe(false)
    expect(why.querySelectorAll('.mt-art')).toHaveLength(9)
    const words = cards[0].textContent
    click('Business partners')
    expect(JSON.parse(localStorage.getItem(KEYS.match)!).purpose).toBe('business')
    expect(on()).toEqual(['Qi', 'Business partners'])
    expect(box.querySelector('.mt-summary')!.textContent).not.toBe(words)
  })

  it('gives no overall verdict when the arts are not combined: the main art answers, and the rest wait in a row', () => {
    show(<MatchPage />, 'th', { lens: 'culture:chinese', combine: false, chosen: true })
    const lead = box.querySelector('.mt-art')!
    expect(lead.querySelector('h3')!.textContent).toBe('Test กับ Qi')
    expect(lead.querySelector('.mt-looks')!.textContent).toBe('ดวงจีน')
    expect(lead.querySelectorAll('.mt-bar-row')).toHaveLength(1)
    const others = box.querySelector<HTMLDetailsElement>('.mp-others-fold')!
    expect(others.open).toBe(false)
    const card = others.querySelector('.mt-summary')!
    expect(card.querySelector('.mt-tone')).toBeNull()
    expect(card.querySelectorAll('.mt-bar-row').length).toBeGreaterThan(1)
  })
})

describe('Good days, answer first', () => {
  it('opens on the best days, with the search in the open over them and every day folded', async () => {
    askGoodDays({ purpose: 'contract', from: '2026-12-15', days: 30 })
    show(<GoodDaysView />, 'en', { lens: 'art:thai', combine: false, chosen: true })
    for (let k = 0; k < 200 && !box.querySelector('.ap-first'); k++) await act(() => new Promise((r) => setTimeout(r, 20)))
    const pills = [...box.querySelectorAll('.ap-pill')].map((x) => x.textContent)
    expect(pills).toEqual(['What forSigning a contract or deal', 'Who forJust Test', 'When15 Dec 2026 – 13 Jan 2027', 'Hours I can useAny time'])
    expect(box.querySelectorAll('select')).toHaveLength(0)
    const best = box.querySelector('.gd-best')!
    expect(best.textContent).toContain('The best day')
    expect(best.querySelectorAll('.ap-date').length).toBeGreaterThan(0)
    expect(best.querySelectorAll('.ap-date').length).toBeLessThanOrEqual(3)
    const every = box.querySelector<HTMLDetailsElement>('details.gd-every')!
    expect(every.querySelector('.good-day')).toBeNull()
    openFold(every)
    expect(every.querySelectorAll('.good-day').length).toBeGreaterThan(0)
    // The rest of the search is behind Adjust: the order and the town.
    click('Adjust')
    expect(sheet()!.textContent).toContain('What to search for')
    expect([...sheet()!.querySelectorAll('select')].map((x) => x.closest('label')!.firstChild!.textContent)).toEqual(['Sort by', 'Times for'])
  })
})
