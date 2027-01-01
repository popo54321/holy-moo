// @vitest-environment happy-dom
// The question page and Good days in the browser: the questions stand open on the first view, each one is answered
// with days, and what was looked for on Good days is still there on the next visit.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { act } from 'react'
import { PURPOSES } from '../../calendar/purposes.ts'
import { KEYS } from '../../core/store/keys.ts'
import { TEST_PERSON, box, choose, draw, reset, savePeople } from '../../testing/page.tsx'
import GoodDaysView from '../gooddays/GoodDaysView.tsx'
import { askGoodDays, clearGoodDaysAsk } from '../gooddays/handoff.ts'
import { setMain } from '../../shared/main/main.ts'
import AskPage from './AskPage.tsx'
import { askPlanning, askQuestion, clearPlan } from './handoff.ts'
import { QUESTIONS } from './questions.ts'
import { ASK, type SubId } from './words.ts'

vi.mock('../../core/ui/useInSteps.ts', () => import('../../core/ui/atOnce.ts'))

const go = vi.fn<(tab: string) => void>()
beforeEach(() => {
  go.mockClear()
  // One art of one tradition, so each page is quick to draw.
  choose('art:thai')
  savePeople(TEST_PERSON)
})
afterEach(() => {
  clearGoodDaysAsk()
  clearPlan()
  reset()
})

const w = ASK.en
const text = () => box.textContent!
const button = (words: string) => [...box.querySelectorAll('button')].find((b) => b.textContent!.trim() === words)!
const press = (words: string) => act(() => button(words).click())
/** One of the four buttons that say the search: its label and what it is set to. */
const pill = (label: string) => [...box.querySelectorAll<HTMLButtonElement>('.ap-pill')].find((b) => b.querySelector('.small')!.textContent === label)
const pillSays = (label: string) => pill(label)?.querySelector('b')!.textContent

describe('the question page', () => {
  const show = () => {
    // The page keeps the question open last; this opens it on all of them.
    askQuestion('any')
    draw(<AskPage go={go} tabs={[]} />)
  }
  const cards = () => [...box.querySelectorAll('.ap-card')]
  const small = () => [...box.querySelectorAll<HTMLButtonElement>('.ap-card-subs button')]

  it('opens on seven question cards and the 26 smaller ones under them', () => {
    show()
    expect(cards()).toHaveLength(7)
    expect(cards().map((c) => c.querySelector('strong')!.textContent)).toEqual(QUESTIONS.map((q) => w.ask.q[q.id]))
    expect(small()).toHaveLength(26)
    expect(cards().map((c) => [...c.querySelectorAll('.ap-card-subs button')].map((b) => b.textContent))).toEqual(QUESTIONS.map((q) => q.subs.map((s) => w.ask.sub[s])))
    // Each card says how that side of life stands for the person, and from whose word.
    for (const c of cards()) expect(c.querySelector('.ap-mark')!.textContent).toMatch(/, for Test: \S/)
    expect(text()).toContain('what the Thai tradition says')
  })

  it('answers a smaller question with days for that very matter', () => {
    show()
    press('Resign')
    expect(cards()).toHaveLength(0)
    expect(box.querySelector('h2')!.textContent).toContain('Change jobs or resign')
    expect(box.querySelector('.ap-subs [aria-pressed="true"]')!.textContent).toBe('Resign')
    expect(box.querySelector('.ap-lead')!.textContent).toContain('Work, for you')
    expect(box.querySelector('.ap-when-head')!.textContent).toBe('When: resigning or leaving a job')
    const best = box.querySelector('.ap-when .gd-best')!
    expect(best.querySelector('h3')!.textContent).toBe('The best day')
    expect(best.querySelector('.ap-first .ap-date')!.textContent).toMatch(/\w+day \d{1,2} \w+ 202[67]/)
    expect(best.querySelectorAll('.ap-next li').length).toBeGreaterThan(0)
    expect(box.querySelector('.ap-when .ap-avoid')!.textContent).toContain('Days to avoid')
    // "Search more days" takes the same matter to Good days.
    press('Search more days')
    expect(go).toHaveBeenCalledWith('gooddays')
    draw(<GoodDaysView />)
    expect(pillSays('What for')).toBe(PURPOSES.find((p) => p.id === 'resign')!.en)
  })

  it('answers every one of the 26 with a day', () => {
    show()
    const said = QUESTIONS.flatMap((q) => q.subs.map((s) => [q.id, s] as const))
    const without: SubId[] = []
    for (const [k, [q, s]] of said.entries()) {
      act(() => small()[k].click())
      expect(box.querySelector('h2')!.textContent, s).toContain(w.ask.q[q])
      expect(box.querySelector('.ap-subs [aria-pressed="true"]')!.textContent).toBe(w.ask.sub[s])
      if (!box.querySelector('.ap-when .ap-first')) without.push(s)
      press('‹ Another question')
    }
    expect(without).toEqual([])
  }, 60_000)

  it('goes back to all the questions, and stays there on the next visit', () => {
    show()
    press('Buy a car')
    // The question open last is still open when the page is drawn again.
    draw(<AskPage go={go} tabs={[]} />)
    expect(box.querySelector('h2')!.textContent).toContain('Money and big buys')
    press('‹ Another question')
    expect(cards()).toHaveLength(7)
    expect(small()).toHaveLength(26)
    draw(<AskPage go={go} tabs={[]} />)
    expect(cards()).toHaveLength(7)
  })

  it('opens Good days on "What are you planning?" for other matters, whatever was looked for last', () => {
    localStorage.setItem(KEYS.goodDaysSearch, JSON.stringify({ purposeId: 'car', picked: true }))
    const leads = [
      () => {
        press('Marry')
        press('Good days for other things ›')
      },
      () => act(() => box.querySelector<HTMLButtonElement>('.day-all')!.click()),
    ]
    for (const lead of leads) {
      go.mockClear()
      show()
      lead()
      expect(go).toHaveBeenCalledWith('gooddays')
      draw(<GoodDaysView />)
      expect(box.querySelector('.ap-chooser h3')!.textContent).toBe('What are you planning?')
      expect(box.querySelectorAll('.ap-common button')).toHaveLength(8)
      expect(button(`See all ${PURPOSES.length}`)).toBeTruthy()
      expect(box.querySelector('.gd-best')).toBeNull()
    }
  })
})

describe('the search on Good days', () => {
  const saved = () => JSON.parse(localStorage.getItem(KEYS.goodDaysSearch)!)
  const show = () => draw(<GoodDaysView />)

  it('asks what the day is for the first time, and answers once a matter is pressed', () => {
    show()
    expect(box.querySelector('.ap-chooser h3')!.textContent).toBe('What are you planning?')
    act(() => [...box.querySelectorAll<HTMLButtonElement>('.ap-common button')].find((b) => b.textContent!.includes('Wedding'))!.click())
    expect(box.querySelector('.ap-chooser')).toBeNull()
    expect(pillSays('What for')).toBe('Wedding')
    expect(box.querySelector('.gd-best .ap-first')).not.toBeNull()
  })

  it('is kept as it changes, and read again when the page is next drawn', () => {
    show()
    act(() => [...box.querySelectorAll<HTMLButtonElement>('.ap-common button')].find((b) => b.textContent!.includes('Buying or collecting a car'))!.click())
    act(() => pill('When')!.click())
    press('60 days')
    press('Weekends only')
    act(() => pill('Hours I can use')!.click())
    press('Morning 05:00–12:00')
    act(() => pill('Who for')!.click())
    press('Nobody’s birth date')
    expect(saved()).toMatchObject({ purposeId: 'car', picked: true, daysText: '60', when: 'weekends', hours: 'morning', useChart: false })
    const before = [...box.querySelectorAll('.ap-pill')].map((p) => p.textContent)
    const best = box.querySelector('.gd-best')!.textContent
    show()
    expect(box.querySelector('.ap-chooser')).toBeNull()
    expect([...box.querySelectorAll('.ap-pill')].map((p) => p.textContent)).toEqual(before)
    expect(before).toEqual([expect.stringMatching(/^What for.*car/i), 'Who forNobody’s birth date', 'When15 Dec 2026 – 12 Feb 2027', 'Hours I can use05:00–12:00'])
    expect(box.querySelector('.gd-best')!.textContent).toBe(best)
    act(() => pill('When')!.click())
    expect(button('Weekends only').getAttribute('aria-pressed')).toBe('true')
  })

  it('remembers what another page asked for, and starts from today once the first day has gone by', () => {
    askGoodDays({ purpose: 'haircut', from: '2027-01-10', days: 90 })
    show()
    expect(saved()).toMatchObject({ purposeId: 'haircut', from: '2027-01-10', daysText: '90', picked: true })
    show()
    expect(pillSays('When')).toBe('10 Jan 2027 – 9 Apr 2027')
    localStorage.setItem(KEYS.goodDaysSearch, JSON.stringify({ ...saved(), from: '2026-11-01', daysText: '30' }))
    show()
    expect(pillSays('When')).toBe('15 Dec 2026 – 13 Jan 2027')
  })

  it('says whose word picks the days: the main tradition, the page a link came from, or an art picked here', () => {
    const by = () => box.querySelector('.ap-by')!.textContent
    for (const [lang, main, link, hand] of [
      ['en', 'Picked by the Chinese tradition', 'Picked by the Thai tradition, as on the page you came from. Go back to Chinese, your main one', 'Picked by Thai, the art you chose on this page. Go back to Chinese, your main one'],
      ['th', 'เลือกวันตามตำราจีน', 'เลือกวันตามตำราไทย เหมือนในหน้าที่แล้ว กลับไปใช้ตำราจีนที่เป็นตำราหลัก', 'เลือกวันตามไทย ที่คุณเลือกไว้ในหน้านี้ กลับไปใช้ตำราจีนที่เป็นตำราหลัก'],
    ] as const) {
      const search = { purpose: 'car', from: '2027-01-10', days: 10 }
      choose('mix:chinese+thai', lang)
      act(() => setMain('chinese'))
      askGoodDays(search)
      show()
      expect(by()).toBe(main)
      askGoodDays({ ...search, art: 'thai' })
      show()
      expect(by()).toBe(link)
      act(() => box.querySelector<HTMLButtonElement>('.ap-by button')!.click())
      expect(by()).toBe(main)
      act(() => box.querySelector<HTMLButtonElement>('.gd-adjust button')!.click())
      act(() => [...document.querySelectorAll<HTMLButtonElement>('.gd-arts button')].find((b) => /^(Thai|ไทย)$/.test(b.textContent!))!.click())
      expect(by()).toBe(hand)
      localStorage.removeItem(KEYS.goodDaysArt)
    }
  })

  it.each([
    ['cut short', '{"purposeId":"car","pick'],
    ['not a search', '[1,2]'],
    ['a word', '"car"'],
    ['nothing', 'null'],
    ['a matter the app doesn’t know', '{"purposeId":"nonsense","picked":true,"daysText":"90"}'],
  ])('starts a fresh search from saved text that is %s', (_, damaged) => {
    localStorage.setItem(KEYS.goodDaysSearch, damaged)
    show()
    expect(box.querySelector('.ap-chooser h3')!.textContent).toBe('What are you planning?')
    expect([...box.querySelectorAll('.ap-pill')].map((p) => p.textContent)).toEqual(['Who forJust Test', 'When15 Dec 2026 – 13 Jan 2027', 'Hours I can useAny time'])
    // It works on from there, and what is saved is whole again.
    act(() => box.querySelector<HTMLButtonElement>('.ap-common button')!.click())
    expect(box.querySelector('.gd-best .ap-first')).not.toBeNull()
    expect(saved()).toMatchObject({ purposeId: 'wedding', picked: true, daysText: '30' })
  })

  it('keeps the matter and puts right only the parts that are damaged', () => {
    localStorage.setItem(KEYS.goodDaysSearch, JSON.stringify({ purposeId: 'car', picked: true, from: 'soon', daysText: 'many', when: 5, hours: 'late', own: 'x', placeChoice: 'town', town: 3, second: {} }))
    show()
    expect([...box.querySelectorAll('.ap-pill')].map((p) => p.textContent)).toEqual([expect.stringMatching(/car/i), 'Who forJust Test', 'When15 Dec 2026 – 13 Jan 2027', 'Hours I can useAny time'])
    expect(box.querySelector('.gd-best .ap-first')).not.toBeNull()
  })

  it('forgets the last matter only when Good days is opened to choose one', () => {
    localStorage.setItem(KEYS.goodDaysSearch, JSON.stringify({ purposeId: 'car', picked: true, daysText: '60' }))
    askPlanning()
    show()
    expect(box.querySelector('.ap-chooser')).not.toBeNull()
    // The rest of the search stays.
    expect(pillSays('When')).toBe('15 Dec 2026 – 12 Feb 2027')
  })
})
