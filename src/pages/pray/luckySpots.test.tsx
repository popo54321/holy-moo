// @vitest-environment happy-dom
// Lucky spots in Places to pray (J102): in a tab of their own, and their pages never speak of praying.
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { box, choose, draw, reset, showAll } from '../../testing/page.tsx'
import { PRAY_WORLD } from '../../sections/world.ts'
import { last } from '../../shared/main/tabMemory.ts'
import PrayPage from './PrayPage.tsx'

beforeAll(async () => {
  await PRAY_WORLD.load()
}, 60_000)
afterEach(() => {
  reset()
  last.clear()
})
function show(lens: string) {
  choose(lens)
  draw(<PrayPage />)
}
const press = (text: string) => act(() => [...box.querySelectorAll('button')].find((b) => b.textContent!.includes(text))!.click())
const inList = (el: Element) => !el.closest('.world-fold')
const cards = () => [...box.querySelectorAll('.shelf-card')].filter(inList)
/** The page on the tab of the lucky spots, all of them on show. */
function showSpots(lens: string) {
  show(lens)
  act(() => [...box.querySelectorAll<HTMLElement>('[role="tab"]')].find((b) => b.textContent === 'Lucky spots')!.click())
  showAll()
}

describe('lucky spots', () => {
  it('stand in their own tab for someone who follows the West, and hold every statue and stone', () => {
    showSpots('culture:western')
    expect(cards().map((c) => c.querySelector('strong')!.textContent).join()).toContain('Trevi Fountain')
    expect(cards().filter((c) => !c.textContent!.includes('Lucky spot'))).toEqual([])
    expect(box.querySelector('.shelf-adjust')!.textContent).toContain(`Showing all ${cards().length} · Western`)
  })
  it('are a tap from the first tab for someone who follows the West, who has no temples in the list, and the rest of the world’s temples stay in the fold', () => {
    show('culture:western')
    expect(cards()).toEqual([])
    expect([...box.querySelectorAll('.mp-panel button')].map((b) => b.textContent).join('|')).toMatch(/Lucky spots that fit: \d+/)
    expect(box.querySelector('.world-fold')).not.toBeNull()
  })
  it('stay in the closed fold for a Thai reader', () => {
    showSpots('culture:thai')
    expect(cards()).toEqual([])
    const fold = box.querySelector<HTMLDetailsElement>('.world-fold')!
    expect(fold.open).toBe(false)
    expect(fold.textContent).toMatch(/^From the rest of the world \(\d+\)$/)
    expect(box.textContent).not.toContain('Trevi Fountain')
    // Nor do they stand among the temples.
    act(() => [...box.querySelectorAll<HTMLElement>('[role="tab"]')].find((b) => b.textContent === 'By wish')!.click())
    showAll()
    expect(cards().length).toBeGreaterThan(50)
    expect(cards().filter((c) => c.textContent!.includes('Lucky spot'))).toEqual([])
  })
  it('have a page with the story and what to do, and no word of praying or of temples', () => {
    showSpots('culture:western')
    press('The Charging Bull')
    const heads = [...box.querySelectorAll('h3, h4')].map((h) => h.textContent)
    expect(heads).toEqual(expect.arrayContaining(['The story', 'What to do there']))
    expect(box.textContent).not.toMatch(/pray|worship|temple/i)
  })
  it('give the ask-for-anything topic something for a Thai reader', () => {
    show('culture:thai')
    // On a phone the topics start with the ones used most.
    act(() => box.querySelector<HTMLElement>('.topic-more')!.click())
    press('Ask for anything')
    expect(cards().map((c) => c.querySelector('strong')!.textContent)).toEqual(['Wat Phothi Somphon'])
  })
})
