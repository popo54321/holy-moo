// @vitest-environment happy-dom
// The home page: one page for today, with what people come with, the way to Good days and the season under it.
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
vi.mock('../../core/ui/useInSteps.ts', async () => await import('../../core/ui/atOnce.ts'))
import { TABS } from '../../app/tabs.ts'
import SettingsPage from '../../app/SettingsPage.tsx'
import { KEYS } from '../../core/store/index.ts'
import { mainCulture, setMain } from '../../shared/main/main.ts'
import { TEST_PERSON, box, choose, clear, draw, reset, savePeople } from '../../testing/page.tsx'
import HomePage from './HomePage.tsx'

const went: string[] = []
const page = () => draw(<HomePage go={(t) => void went.push(t)} tabs={TABS} />)
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-22T03:00:00Z'))
  went.length = 0
  savePeople(TEST_PERSON)
})
afterEach(() => {
  reset()
  vi.useRealTimers()
})

describe('Home', () => {
  it('has the cow saying hello, how the day is, colours to wear and the entertainment notice', () => {
    choose('culture:thai')
    page()
    expect(box.innerHTML).toContain('The Holy Moo cow')
    expect(box.querySelector('.yd-head')!.textContent).toBeTruthy()
    expect(box.querySelector('.day-wear')).not.toBeNull()
    expect(box.textContent).toContain('For entertainment only')
  })
  it('shows the hours of the day without a press (Po, 29 December 2026)', () => {
    for (const lens of ['culture:thai', 'mix:thai+chinese+western']) {
      choose(lens)
      page()
      const hours = box.querySelector('.hours-graph')!
      expect(hours, lens).not.toBeNull()
      expect(hours.closest('details'), lens).toBeNull()
      clear()
    }
  })
  it('opens a real page for each thing people come with', () => {
    choose('culture:thai')
    page()
    const tiles = [...box.querySelectorAll<HTMLButtonElement>('.day-minds button')]
    expect(tiles.length).toBeGreaterThanOrEqual(9)
    act(() => tiles.forEach((b) => b.click()))
    expect(went.length).toBe(tiles.length)
    for (const id of went) expect(TABS.some((t) => t.id === id), id).toBe(true)
    expect(new Set(went)).toEqual(new Set(['ask', 'gooddays', 'pray', 'dreams', 'match', 'year', 'chong']))
  })
  it('the way to Good days names every kind of day, not weddings alone (Po, 29 December 2026)', () => {
    for (const [lang, name, not] of [['en', 'Find a good day for anything', 'Wedding'], ['th', 'หาฤกษ์ วันดีทุกเรื่อง', 'แต่งงาน']] as const) {
      choose('culture:thai', lang)
      page()
      const all = box.querySelector<HTMLButtonElement>('.day-all')!
      expect(all.querySelector('b, strong, h3')!.textContent).toContain(name)
      expect(all.querySelector('b, strong, h3')!.textContent).not.toContain(not)
      act(() => all.click())
      expect(went.pop()).toBe('gooddays')
      clear()
    }
  })
})

describe('someone who used the app before it had a main tradition', () => {
  const saved = 'mix:chinese+western+thai'
  it('keeps every tradition ticked, and is told once which one answers first', () => {
    choose(saved)
    const lens = localStorage.getItem(KEYS.lens)
    page()
    const card = box.querySelector('.day-main-now')!
    expect(card).not.toBeNull()
    act(() => card.querySelector('button')!.click())
    expect(box.querySelector('.day-main-now')).toBeNull()
    expect(localStorage.getItem(KEYS.lens)).toBe(lens)
    clear()
    page()
    expect(box.querySelector('.day-main-now')).toBeNull()
  })
  it('gets as main the tradition they said they follow, or the art Home showed, before any guess', () => {
    choose(saved)
    expect(mainCulture(undefined, 'th')).toBe('thai')
    localStorage.setItem(KEYS.homeArt, JSON.stringify('western'))
    expect(mainCulture(undefined, 'th')).toBe('western')
    setMain('chinese')
    expect(mainCulture(undefined, 'th')).toBe('chinese')
  })
  it('brings the main tradition along in a people file, and it counts at once', async () => {
    const { choicesHere, takeChoices } = await import('../../people/fileParts.ts')
    choose(saved)
    setMain('western')
    const file = choicesHere()
    reset()
    choose(saved)
    expect(mainCulture(undefined, 'en')).not.toBe('western')
    expect(takeChoices(JSON.parse(JSON.stringify(file)))).toBe(true)
    expect(mainCulture(undefined, 'en')).toBe('western')
  })
  it('gives a damaged saved choice no weight', () => {
    for (const bad of ['5', '"thai"', '{"c":"atlantis"}', '[]', '{']) {
      localStorage.clear()
      choose(saved, 'th')
      localStorage.setItem(KEYS.main, bad)
      expect(mainCulture(undefined, 'th'), bad).toBe('thai')
    }
  })
  it('with one tradition is told nothing, as nothing changed for them', () => {
    choose('culture:chinese')
    page()
    expect(box.querySelector('.day-main-now')).toBeNull()
  })
})

it('its line about the app opens Settings at the app and updates card, once', async () => {
  choose('culture:thai')
  page()
  act(() => box.querySelector<HTMLButtonElement>('.moo-app .link')!.click())
  expect(went).toEqual(['settings'])
  const settle = () => act(() => new Promise((r) => setTimeout(r, 20)))
  draw(<SettingsPage />)
  await settle()
  expect(box.querySelector('#app-and-updates')!.contains(document.activeElement)).toBe(true)
  draw(<SettingsPage />)
  await settle()
  expect(box.querySelector('#app-and-updates')!.contains(document.activeElement)).toBe(false)
})
