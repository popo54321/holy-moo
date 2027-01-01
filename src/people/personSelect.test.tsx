// @vitest-environment happy-dom
// The buttons for the second person on Compatibility: which one is chosen is said, not only coloured.
import { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import MatchPage from '../pages/match/MatchPage.tsx'
import { TEST_PERSON, box, choose, draw, reset, savePeople } from '../testing/page.tsx'

vi.mock('../core/ui/useInSteps.ts', () => import('../core/ui/atOnce.ts'))

beforeEach(() => {
  choose('art:thai')
  savePeople(TEST_PERSON, { ...TEST_PERSON, name: 'Ann', date: '1991-03-04' }, { ...TEST_PERSON, name: 'Ben', date: '1990-09-12' })
})
afterEach(reset)

it('Compatibility says which second person is chosen', () => {
  draw(<MatchPage />)
  const chips = () => [...box.querySelectorAll<HTMLButtonElement>('.mp-match-who .person-chip')].filter((b) => /^(Ann|Ben)/.test(b.textContent!))
  const pressed = () => chips().map((b) => [b.textContent, b.getAttribute('aria-pressed')])
  expect(pressed()).toEqual([['Ann', 'true'], ['Ben', 'false']])
  act(() => chips()[1].click())
  expect(pressed()).toEqual([['Ann', 'false'], ['Ben', 'true']])
})
