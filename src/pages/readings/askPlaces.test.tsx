// @vitest-environment happy-dom
// What the one "Copy to ask an AI" at the foot of Readings, Year ahead and Compatibility offers: each part
// copies itself, and says what an AI needs to know with it (the art, the two people, the month).
import { act, type ReactElement } from 'react'
import { askParts, box, choose, draw, reset } from '../../testing/page.tsx'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import ReadPage from './ReadPage.tsx'
import MatchPage from '../match/MatchPage.tsx'
import YearAheadPage from '../yearahead/YearAheadPage.tsx'
import { _resetPeopleCache } from '../../people/people.ts'
import { _resetLensCache } from '../../shared/lens/lens.ts'

vi.mock('../../core/ui/useInSteps.ts', () => import('../../core/ui/atOnce.ts'))

const place = { name: 'Bangkok', country: 'Thailand', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }
const form = (name: string, date: string) => ({ name, date, time: '09:31', timeUnknown: false, place, manualZone: '', manualLongitude: '', manualLatitude: '', gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' })

beforeAll(() => {
  window.scrollTo = () => {}
})
afterEach(reset)

function show(el: ReactElement, lens: string, combine = false) {
  choose(lens, 'en', combine)
  const people = [form('Test', '1994-04-15'), form('Qi', '1996-08-20')].map((f, i) => ({ id: `p${i}`, form: f, updated: '2026-12-01T00:00:00.000Z' }))
  localStorage.setItem('bazi.people.v1', JSON.stringify({ people, activeId: 'p0', meId: 'p0' }))
  _resetPeopleCache()
  _resetLensCache()
  // The page's one button has its place after the page, inside <main>.
  draw(<main>{el}</main>)
}
type Parts = ReturnType<typeof askParts>
const find = (all: Parts, name: string) => {
  const one = all.filter((x) => x.name === name)
  expect(one, name).toHaveLength(1)
  return one[0].text
}
/** Readings on the Chinese tradition's own tab. */
function chinese(lens: string) {
  show(<ReadPage onEdit={() => {}} />, lens)
  act(() => [...box.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find((b) => b.textContent === 'Chinese')!.click())
}

describe('Ask AI on the reading pages', () => {
  it('has a part for the main results of a culture, with the names of its arts', () => {
    chinese('culture:chinese')
    expect(find(askParts(), 'Chinese tradition: Read together')).toMatch(/### Bazi[\s\S]*### Zi Wei/)
  })
  it('has a part for the whole chart of an art and for each of its cards', () => {
    chinese('art:bazi')
    act(() => box.querySelector<HTMLButtonElement>('#art-bazi .art-toggle')!.click())
    const all = askParts()
    const pillars = find(all, 'Four pillars')
    expect(pillars).toContain('Part of: Bazi')
    expect(pillars).toMatch(/\|\s+\| Hour/)
    expect(pillars).not.toContain('ten-year')
    // The tappable ten-year cards are part of the reading, though each is a button.
    expect(find(all, 'Your life in ten-year periods (luck pillars 大運)')).toMatch(/2021–2031.*age 27/)
    const whole = find(all, 'The chart behind this reading')
    expect(whole).toContain('Four pillars')
    expect(whole).toMatch(/2021–2031.*age 27/)
    expect(whole).not.toContain('Copy for Claude')
  })
  it('gives no two parts of a reading the same name in the list', () => {
    chinese('art:bazi')
    act(() => box.querySelector<HTMLButtonElement>('#art-bazi .art-toggle')!.click())
    const names = askParts().map((x) => x.name)
    expect(names.filter((x, i) => names.indexOf(x) !== i)).toEqual([])
  })
  it('has a part for the year and one for each month', () => {
    show(<YearAheadPage />, 'culture:chinese')
    const months = [...box.querySelectorAll('.ya-month-name b')].map((x) => x.textContent!)
    expect(months).toHaveLength(12)
    const all = askParts()
    const month = find(all, months[1])
    expect(month).toContain('Part of: Year ahead')
    expect(month).not.toContain(months[2])
    // The whole page is offered first.
    expect(all[0].name).toBe('The whole page: Year ahead')
    for (const m of months) expect(all[0].text).toContain(m)
    expect(all[0].text).not.toContain('Print')
  })
  it('leaves both people’s birth details out until they are ticked, then names both on Compatibility', () => {
    show(<MatchPage />, 'culture:chinese')
    for (const { name, text } of askParts()) expect(text, name).not.toMatch(/born \d{4}/)
    for (const { name, text } of askParts(true)) {
      expect(text, name).toContain('Test: born 1994-04-15')
      expect(text, name).toContain('Qi: born 1996-08-20')
      expect(text, name).toContain('Part of: Test and Qi · Partner or marriage')
    }
  })
  it.each([true, false])('gives the advice in full on each art’s card, and every card in the whole of it (combined: %s)', (combine) => {
    show(<MatchPage />, 'culture:chinese', combine)
    // The main tradition's card is the whole answer on top; each other card has a part of its own.
    const [whole, ...own] = askParts()
    expect(whole.name).toBe('All of this: Compatibility')
    expect(own.map((x) => x.name)).toEqual([...(combine ? ['Bazi'] : []), 'Zi Wei', 'Feng shui'])
    for (const { name, text } of own) expect(text, name).not.toContain('see the advice above')
    const heads = [...box.querySelectorAll('.mt-art .mt-headline b')].map((x) => x.textContent!.trim())
    expect(heads).toHaveLength(3)
    for (const h of heads) expect(whole.text).toContain(h)
    for (const a of ['Bazi', 'Zi Wei', 'Feng shui']) expect(whole.text, a).toMatch(new RegExp(`${a} .*\\d+`))
  })
})
