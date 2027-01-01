// @vitest-environment happy-dom
// Year ahead, answer first (ROADMAP J18): the year in one card, twelve months closed to a line to
// tap open, the start month and the arts behind "Adjust", and Print my year kept.
import { afterEach, describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { act } from 'react'
import { TEST_PERSON, box, draw, reset, savePeople } from '../../testing/page.tsx'
import YearAheadPage from './YearAheadPage.tsx'
import { _resetPeopleCache } from '../../people/people.ts'
import { setTradition } from '../../shared/tradition.ts'
import { _resetLensCache } from '../../shared/lens/lens.ts'

vi.mock('../../core/ui/useInSteps.ts', () => import('../../core/ui/atOnce.ts'))

afterEach(reset)

function show(lang: 'en' | 'th', lens: object) {
  localStorage.setItem('bazi.lang.v1', lang)
  localStorage.setItem('bazi.lens.v1', JSON.stringify(lens))
  savePeople(TEST_PERSON)
  draw(<YearAheadPage />)
}
const button = (text: string) => [...box.querySelectorAll('button')].find((b) => b.textContent?.includes(text))!
const months = () => [...box.querySelectorAll<HTMLDetailsElement>('details.ya-month')]

describe('Year ahead, answer first', () => {
  it('opens on the year in one card, with twelve closed months under it', () => {
    show('en', { lens: 'all', combine: true, chosen: true })
    const year = box.querySelector('.ya-year')!
    expect(year.textContent).toContain('Best months')
    expect(year.textContent).toContain('Months that need the most care')
    expect(year.querySelectorAll('.ya-graph .ya-col')).toHaveLength(12)
    expect(year.textContent).toContain('Next date to note')
    expect(year.querySelector('button.btn')!.textContent).toBe('Print my year')
    // The one main button on the screen.
    expect(box.querySelectorAll('.year-ahead button.btn:not(.secondary)')).toHaveLength(1)
    expect(months()).toHaveLength(12)
    expect(months().every((m) => !m.open)).toBe(true)
    const first = months()[0].querySelector('summary')!
    expect(first.textContent).toContain('December 2026')
    expect(first.querySelector('.ya-tone')).not.toBeNull()
    expect(first.querySelector('.ya-month-line')!.textContent).toMatch(/\w/)
    // Tapped open, a month shows its topics and every art's line.
    expect(months()[0].querySelector('.agree-rows')).not.toBeNull()
    expect(months()[0].querySelectorAll('.ya-arts li').length).toBeGreaterThan(3)
    // The dates and the marks fold up too.
    expect(box.querySelector<HTMLDetailsElement>('details.ya-dates')!.open).toBe(false)
    expect(box.querySelector<HTMLDetailsElement>('details.ya-key')!.open).toBe(false)
  })

  it('moves the start month and the arts into the Adjust panel', () => {
    show('en', { lens: 'all', combine: true, chosen: true })
    expect(box.querySelector('select')).toBeNull()
    expect(box.querySelector('.adjust-row')!.textContent).toContain('12 months for Test, from December 2026')
    act(() => button('Adjust').click())
    const sheet = box.querySelector('.sheet')!
    expect(sheet.textContent).toContain('Adjust the year')
    const start = sheet.querySelector('select')!
    act(() => {
      start.value = start.options[1].value
      start.dispatchEvent(new Event('change', { bubbles: true }))
    })
    act(() => button('Done').click())
    expect(box.querySelector('.sheet')).toBeNull()
    expect(box.querySelector('.adjust-row')!.textContent).toContain('from January 2027')
    expect(months()[0].querySelector('summary')!.textContent).toContain('January 2027')
  })

  it('gives the main art’s year when the arts are not combined, and lets each art speak for itself under it', () => {
    show('en', { lens: 'culture:western', combine: false, chosen: true })
    const top = box.querySelector('.ya-year')!
    expect(top.querySelector('h3')!.textContent).toBe('Western: the next 12 months')
    expect(top.querySelectorAll('.ya-graph')).toHaveLength(1)
    const others = top.nextElementSibling!.querySelector<HTMLDetailsElement>('details.mp-others-fold')!
    expect(others.open).toBe(false)
    expect(others.querySelector('summary')!.textContent).toContain('What its other arts say')
    expect(others.querySelector('.lens-own')).not.toBeNull()
    const year = others.querySelector('.ya-year')!
    expect(year.textContent).toContain('What each art says about the year')
    // Western alone rates the months and its graph stands above, so there is no second one; both arts keep their line.
    expect(year.querySelector('.ya-graph')).toBeNull()
    expect(year.querySelector('.ya-graph-arts')).toBeNull()
    expect(year.querySelectorAll('.ya-art-year li')).toHaveLength(2)
    expect(year.textContent).toContain('Says what each month is about')
    // A month's line carries the main art's mark and words, and opens to its own and then the other's, each by name.
    for (const m of months()) {
      const own = m.querySelector('.ya-arts li')!
      expect(m.querySelector('summary .ya-tone')!.textContent).toBe(own.querySelector('.ya-tone')!.textContent)
      expect(own.querySelector('.ya-art-name')!.textContent).toBe('Western')
      expect(own.textContent).toContain(m.querySelector('.ya-month-line')!.textContent)
      expect([...m.querySelectorAll('.mp-others-fold li b')].map((b) => b.textContent)).toContain('Numerology')
    }
  })

  it('draws the marks the months themselves carry, and opens a month at a tap', () => {
    show('en', { lens: 'all', combine: true, chosen: true })
    const cols = [...box.querySelectorAll<HTMLButtonElement>('.ya-col')]
    const words = months().map((m) => `${m.querySelector('.ya-month-name b')!.textContent}: ${m.querySelector('.ya-tone')!.textContent}`)
    expect(cols.map((c) => c.getAttribute('aria-label'))).toEqual(words)
    expect(cols.every((c, i) => c.querySelector('.ya-point')!.classList.contains(months()[i].className.match(/ya-(good|mixed|hard)/)![1]))).toBe(true)
    act(() => cols[3].click())
    expect(months().map((m) => m.open)).toEqual(months().map((_, i) => i === 3))
    expect(document.activeElement).toBe(months()[3].querySelector('summary'))
  })

  it('shows one art at a time when several rate the months, the reader’s own first', () => {
    act(() => setTradition('thaiIndian'))
    show('en', { lens: 'mix:thai+western+chinese', combine: false, chosen: true })
    const cols = (el: Element) => [...el.querySelectorAll('.ya-col')].map((c) => c.getAttribute('aria-label')).join()
    const [top, under] = box.querySelectorAll('.ya-year')
    expect(top.querySelector('h3')!.textContent).toBe('Thai: the next 12 months')
    // The others' graphs are one tap down, one art at a time, and never the main one's again.
    const chips = () => [...under.querySelectorAll('.ya-graph-arts button')]
    expect(chips().length).toBeGreaterThan(1)
    expect(chips().map((c) => c.textContent)).not.toContain('Thai')
    expect(chips().map((c) => c.textContent)).toContain('Western')
    expect(chips().filter((c) => c.getAttribute('aria-pressed') === 'true')).toHaveLength(1)
    // The list under the graph names every art's months, whichever art the graph shows.
    const list = under.querySelector('.ya-art-year')!.textContent
    expect(list).toMatch(/Western.*(Good|Needs care):.*Thai.*(Good|Needs care):|Thai.*(Good|Needs care):.*Western.*(Good|Needs care):/)
    const main = cols(top)
    const before = cols(under)
    expect(before).not.toBe(main)
    act(() => (chips().find((c) => c.getAttribute('aria-pressed') === 'false') as HTMLButtonElement).click())
    expect(cols(under)).not.toBe(before)
    expect(cols(top)).toBe(main)
    expect(under.querySelector('.ya-art-year')!.textContent).toBe(list)
    act(() => setTradition(null))
  })

  it('draws no graph where no art rates a month', () => {
    show('en', { lens: 'art:numerology', combine: false, chosen: true })
    expect(box.querySelector('.ya-graph')).toBeNull()
    expect(box.querySelector('.ya-year')!.textContent).toContain('without rating it good or bad')
  })

  it('speaks Thai', () => {
    show('th', { lens: 'culture:thai', combine: false, chosen: true })
    expect(button('เปลี่ยนตัวเลือก')).toBeTruthy()
    expect(box.querySelector('.adjust-row')!.textContent).toContain('12 เดือนของ Test')
    expect(button('พิมพ์ทั้งปี')).toBeTruthy()
    expect(box.querySelector('.ya-tap')!.textContent).toBe('กดเดือนเพื่อดูว่าแต่ละศาสตร์ว่าอย่างไร')
  })
})
