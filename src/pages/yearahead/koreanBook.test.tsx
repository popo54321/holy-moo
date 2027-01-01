// @vitest-environment happy-dom
// Korea's New Year fortune book on the Year ahead page (ROADMAP J45): who sees it, and that it
// answers in plain words before the old verse.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-22T05:00:00Z'))
})
import { act } from 'react'
import { box, clear, drawLoaded } from '../../testing/page.tsx'
import { DEFAULT_FORM } from '../../chart/formState.ts'
import { addPerson, setActive } from '../../people/people.ts'
import { setLang } from '../../i18n/lang.ts'
import { setLens, type Lens } from '../../shared/lens/lens.ts'
import YearAheadPage from './YearAheadPage.tsx'

vi.mock('../../core/ui/useInSteps.ts', () => import('../../core/ui/atOnce.ts'))

beforeAll(async () => {
  setActive(addPerson({ ...DEFAULT_FORM, name: 'Nid', date: '1990-05-15', time: '09:31' }))
  await import('../small/KoreanYearBook.tsx')
})
afterEach(() => {
  setLang('en')
  setLens('all')
})
async function show(lens: Lens, lang: 'en' | 'th' = 'en') {
  setLang(lang)
  setLens(lens)
  await drawLoaded(<YearAheadPage />)
}
const book = () => box.querySelector<HTMLDetailsElement>('details.ya-korean')
/** Opened as a tap does: the inside is drawn then. */
const open = () =>
  act(async () => {
    book()!.open = true
    book()!.dispatchEvent(new Event('toggle'))
  })

describe('Korea’s New Year fortune book', () => {
  it('waits closed under the months, with everything chosen or Korea alone, and opens on the year’s verse', async () => {
    await show('all')
    expect(book()!.open).toBe(false)
    clear()
    await show('culture:korean')
    expect(book()!.open).toBe(false)
    expect(book()!.querySelector('summary')!.textContent).toContain('Korea')
    expect(book()!.textContent).not.toContain('Your verse for 2027')
    await open()
    // 15 May 1990 in 2027 is verse 163.
    expect(book()!.textContent).toContain('Your verse for 2027')
    expect(book()!.textContent).toContain('the autumn fan is put away')
    expect(book()!.textContent).toContain('What to do with it')
  })
  it('stays away from a choice without Korea', async () => {
    await show('culture:thai')
    expect(book()).toBeNull()
  })
  it('changes year with a tap, and stops a year either side', async () => {
    await show('culture:korean')
    await open()
    const [back, on] = [...book()!.querySelectorAll<HTMLButtonElement>('.year-pick button')]
    act(() => back.click())
    expect(book()!.textContent).toContain('Your verse for 2026')
    expect(back.disabled).toBe(true)
    act(() => on.click())
    act(() => on.click())
    expect(book()!.textContent).toContain('Your verse for 2028')
    expect(on.disabled).toBe(true)
  })
  it('speaks Thai, with Thai years', async () => {
    await show('culture:korean', 'th')
    await open()
    expect(book()!.textContent).toContain('คำทำนายปี 2570')
    expect(book()!.textContent).toContain('ลองทำตามนี้')
  })
})
