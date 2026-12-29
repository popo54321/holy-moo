// @vitest-environment happy-dom
// Readings by subject (ROADMAP J37): five subjects, one answer when the arts are combined, the main
// tradition's when they are not, with each other art on its own under it, only the arts chosen under
// "What to see", and every answer with its why.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { TEST_PERSON, box, draw, reset, savePeople } from '../../testing/page.tsx'
import { askTab } from '../../shared/main/tabMemory.ts'
import { keepSubject } from '../../shared/read/readMemory.ts'
import ReadPage from './ReadPage.tsx'
import { clearGoodDaysAsk, peekGoodDaysAsk } from '../gooddays/handoff.ts'
import { _resetPeopleCache } from '../../people/people.ts'
import { _resetLensCache } from '../../shared/lens/lens.ts'

beforeAll(() => {
  window.scrollTo = () => {}
})
afterEach(() => {
  vi.useRealTimers()
  reset()
  clearGoodDaysAsk()
})

function show(lang: 'en' | 'th', lens: object, timeUnknown = false) {
  vi.useFakeTimers({ now: new Date('2026-12-22T05:00:00Z') })
  localStorage.setItem('bazi.lang.v1', lang)
  localStorage.setItem('bazi.lens.v1', JSON.stringify(lens))
  savePeople({ ...TEST_PERSON, timeUnknown })
  // The page keeps its tab and subject for the visit: each test starts on the overview.
  askTab('read', 'all')
  keepSubject('p0', null)
  draw(<ReadPage onEdit={() => {}} />)
}
/** The subjects stand in the open, each with its picture before its name. */
const subject = (name: string) => act(() => [...box.querySelectorAll<HTMLElement>('.mp-subject-chips button')].find((b) => b.textContent!.endsWith(name))!.click())
const others = () => box.querySelector<HTMLDetailsElement>('.mp-others-fold')
const click = (text: string) => act(() => [...box.querySelectorAll<HTMLElement>('button, a')].find((b) => b.textContent?.trim() === text)!.click())
const months = () => act(() => void vi.advanceTimersByTime(50))
const arts = () => [...box.querySelectorAll('.subject-art')].map((a) => a.getAttribute('data-art'))
const answer = () => box.querySelector('.subject-answer')!.textContent!

describe('Readings by subject', () => {
  it('has the five subjects in the open, and leads from each to the main tradition’s full readings and back', () => {
    show('en', { lens: 'culture:korean', combine: false, chosen: true })
    expect(box.querySelector('.subject-view')).toBeNull()
    expect([...box.querySelectorAll('.mp-subject-chips button')].map((b) => b.textContent!.replace(/^\P{L}+/u, ''))).toEqual(['All of it', 'Love', 'Work', 'Money', 'Health', 'Family'])
    subject('Love')
    expect(box.querySelector('.subject-answer h2')!.textContent).toBe('Love')
    expect(box.querySelector('.group-page')).toBeNull()
    click('See the full readings, art by art')
    expect(box.querySelector('.group-page')).not.toBeNull()
    click('Overview')
    expect(box.querySelector('.subject-answer h2')!.textContent).toBe('Love')
    subject('All of it')
    expect(box.querySelector('.subject-view')).toBeNull()
  })

  it('gives one answer, with what to do and when, when the arts are combined', () => {
    show('en', { lens: 'all', combine: true, chosen: true })
    subject('Love')
    expect(answer()).toContain('What to do:')
    expect(answer()).toContain('Working out your months')
    months()
    expect(answer()).toMatch(/Better months|Months to take slowly|No month stands out/)
    expect(box.querySelector('.lens-own')).toBeNull()
    expect(others()).toBeNull()
    expect(arts()).toHaveLength(9)
    expect(box.querySelector('.subject-meet')!.textContent).toMatch(/agree|Who says what/)
    // Every art's answer has its reasons behind one tap.
    expect(box.querySelectorAll('.subject-art details.subject-why')).toHaveLength(9)
  })

  it('answers by the main tradition when they are not combined, and lets each other art answer on its own under it', () => {
    show('en', { lens: 'all', combine: false, chosen: true })
    subject('Love')
    months()
    // One art over the row, with its own headline and months, and nothing said of the arts together.
    const lead = box.querySelectorAll('.subject-view > .subject-art')
    expect([...lead].map((a) => a.getAttribute('data-art'))).toEqual(['bazi'])
    expect(box.querySelectorAll('.subject-head')).toHaveLength(1)
    expect(answer()).not.toMatch(/\barts\b/)
    expect(box.querySelector('.subject-answer .subject-months')).not.toBeNull()
    expect(others()!.open).toBe(false)
    expect(others()!.querySelector('.lens-own')).not.toBeNull()
    expect(others()!.querySelectorAll('.subject-art')).toHaveLength(8)
    expect(others()!.querySelector('.subject-art .subject-months')).not.toBeNull()
  })

  it('shows only the arts chosen, with numerology beside Thai as on the page by art', () => {
    show('th', { lens: 'culture:thai', combine: false, chosen: true })
    subject('ความรัก')
    expect(arts()).toEqual(['thai', 'numerology'])
    // Thai is the one art chosen, so there is nothing to combine and no offer to.
    expect(box.querySelector('.lens-own')).toBeNull()
    subject('ครอบครัว')
    expect(arts()).toEqual(['thai'])
    expect(box.textContent).toContain('เลขศาสตร์ ไม่มีเรื่องนี้')
  })

  it('works with no birth time and says which art needs one', () => {
    show('en', { lens: 'culture:chinese', combine: false, chosen: true }, true)
    subject('Love')
    expect(arts()).not.toContain('ziwei')
    expect(box.textContent).toContain('needs a birth time for this subject')
  })

  it('ends health with one line on seeing a doctor', () => {
    show('en', { lens: 'all', combine: true, chosen: true })
    subject('Love')
    expect(answer()).not.toContain('see a doctor')
    subject('Health')
    expect(answer()).toContain('see a doctor')
  })

  it('says that the good-day search for love is for couples', () => {
    show('en', { lens: 'art:thai', combine: false, chosen: true })
    subject('Love')
    click('For couples: find a good day to get engaged')
    expect(peekGoodDaysAsk()!.purpose).toBe('engagement')
  })

  it('sends Good days the subject’s purpose and leads to Year ahead', () => {
    show('en', { lens: 'art:thai', combine: false, chosen: true })
    subject('Love')
    months()
    // Thai rates every month since J36.
    expect(answer()).toMatch(/Better months: \w+ 20\d\d/)
    subject('Family')
    expect(box.querySelector('.subject-links a')!.getAttribute('href')).toBe('#year')
    click('Find a good day: visiting parents or relatives')
    expect(peekGoodDaysAsk()).toEqual({ purpose: 'visitfamily', from: '2026-12-22', days: 30 })
  })

  it('says so when the chosen art does not rate the months', () => {
    show('en', { lens: 'art:flyingstars', combine: false, chosen: true })
    subject('Love')
    months()
    expect(answer()).toContain('do not rate the months')
  })
})
