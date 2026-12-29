// @vitest-environment happy-dom
// Good days for two people in the browser (ROADMAP J38): the days are read a few at a time so the
// page stays free, the answer comes when all are in, and each person's reasons name them.
import { afterEach, describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-22T05:00:00Z'))
})
import { act } from 'react'
import { box, draw, reset } from '../../testing/page.tsx'
import { _resetPeopleCache } from '../../people/people.ts'
import { _resetLensCache, type Lens } from '../../shared/lens/lens.ts'
import { setLang } from '../../i18n/lang.ts'
import GoodDaysView from './GoodDaysView.tsx'
import { askGoodDays, clearGoodDaysAsk } from './handoff.ts'

const place = { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }
const who = (id: string, name: string, date: string, gender: string) => ({ id, form: { name, date, time: '09:00', timeUnknown: false, place, manualZone: '', manualLongitude: '', manualLatitude: '', gender, useTrueSolarTime: false, ziHourRule: 'next-day' }, updated: '2026-12-01T00:00:00.000Z' })

afterEach(() => {
  reset()
  clearGoodDaysAsk()
  setLang('en')
})

function show(lang: 'en' | 'th', lens: Lens, days: number, second = 'p2') {
  localStorage.setItem('bazi.people.v1', JSON.stringify({ people: [who('p1', 'Ann', '1991-03-04', 'female'), who('p2', 'Ben', '1990-09-12', 'male')], activeId: 'p1', meId: 'p1' }))
  localStorage.setItem('bazi.lens.v1', JSON.stringify({ lens, combine: false, chosen: true }))
  _resetPeopleCache()
  _resetLensCache()
  setLang(lang)
  askGoodDays({ purpose: 'wedding', from: '2027-01-01', days, with: second })
  draw(<GoodDaysView />)
}
const finish = async () => {
  for (let i = 0; i < 400 && box.querySelector('progress'); i++) await act(() => new Promise((r) => setTimeout(r, 5)))
  expect(box.querySelector('progress')).toBeNull()
}
const click = (text: string) => act(() => [...box.querySelectorAll<HTMLElement>('button, summary')].find((b) => b.textContent?.includes(text))!.click())

describe('Good days for two', () => {
  it('says it is working, then gives the best days for both', async () => {
    show('en', 'art:bazi', 60)
    expect(box.querySelector('[role=status]')?.textContent).toContain('Checking 60 days for both of you')
    expect(box.textContent).not.toContain('No day in these')
    await finish()
    const best = box.querySelector('.gd-best')!.textContent!
    for (const w of ['The best days for Ann and Ben', 'Good for both of you.']) expect(best).toContain(w)
    expect(best).toMatch(/Good time \d\d:\d\d–\d\d:\d\d|No daytime hours are good for both/)
    // The days that suit one of them only stand in the full list, with whom they suit and what they are for the other.
    click('Every day, with the reasons')
    click('Show all 60')
    const days = [...box.querySelectorAll('.good-list .good-day')].map((d) => d.textContent!)
    expect(days).toHaveLength(60)
    for (const [good, other] of [['Ann', 'Ben'], ['Ben', 'Ann']]) expect(days.join(' ')).toMatch(new RegExp(`Good for ${good}, (only mixed|but needs care) for ${other}\\.`))
    expect(days.join(' ')).toMatch(/Best hours for both: \d\d:\d\d–\d\d:\d\d/)
  })

  it('folds the days good for only one of the two under the best days, with each person’s reason', async () => {
    for (const [lang, title, fits] of [
      ['en', 'Good for one of you only', /Good for (Ann|Ben), (only mixed|but needs care) for (Ann|Ben)\./],
      ['th', 'วันที่ดีกับคนเดียว', /ดีกับ (Ann|Ben) (แต่ (Ann|Ben) ต้องระวังวันนี้|ส่วน (Ann|Ben) กลางๆ)/],
    ] as const) {
      show(lang, 'art:bazi', 60)
      await finish()
      const fold = box.querySelector<HTMLDetailsElement>('.gd-best .gd-one-only')!
      expect(fold.open).toBe(false)
      expect(fold.querySelector('summary')!.textContent).toBe(title)
      const days = [...fold.querySelectorAll('li')]
      expect(days.length).toBeGreaterThan(0)
      expect(days.length).toBeLessThanOrEqual(3)
      const best = [...box.querySelectorAll('.ap-date b')].map((b) => b.textContent)
      for (const d of days) {
        expect(d.textContent).toMatch(fits)
        expect([...d.querySelectorAll('.gd-pair-side b')].map((b) => b.textContent)).toEqual(['Ann', 'Ben'])
        expect(best).not.toContain(d.querySelector('b')!.textContent)
      }
    }
  })
  it('has no such fold for one person', async () => {
    show('en', 'art:bazi', 30, '')
    await finish()
    expect(box.querySelector('.gd-one-only')).toBeNull()
  })

  it('offers the second person under "Who for", and reads the days for both once chosen', async () => {
    show('en', 'art:bazi', 30, '')
    await finish()
    expect(box.querySelector('.gd-best')!.textContent).not.toContain('Good for both of you.')
    click('Who for')
    const choices = () => [...box.querySelectorAll<HTMLButtonElement>('.ap-pill-body button[aria-pressed]')]
    expect(choices().map((b) => b.textContent)).toEqual([expect.stringMatching(/^Just Ann/), expect.stringMatching(/^Ann and Ben/), 'Nobody’s birth date'])
    expect(choices().map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false'])
    act(() => choices()[1].click())
    expect(box.querySelector('[role=status]')?.textContent).toContain('Checking 30 days for both of you')
    await finish()
    expect(box.querySelector('.gd-best')!.textContent).toContain('The best days for Ann and Ben')
  })

  it('names the person in every reason and hour, in English', async () => {
    show('en', 'art:bazi', 60)
    await finish()
    click('Every day, with the reasons')
    click('Show each person’s reasons')
    const said = [...box.querySelectorAll('.gd-pair-side, .gd-culture, .ap-why, .ap-warn, .ap-avoid-why')].map((x) => x.textContent!)
    expect(said.length).toBeGreaterThan(5)
    for (const s of said) expect(s).not.toMatch(/\byou(r|rs)?\b/i)
    expect(said.join(' ')).toMatch(/(Ann|Ben)'s (own )?birth/)
  })

  it('names the person in every reason and hour, in Thai', async () => {
    show('th', 'art:thai', 60)
    await finish()
    expect(box.textContent).toContain('วันที่ดีที่สุดของ Ann และ Ben')
    click('ดูทุกวัน พร้อมเหตุผล')
    click('ดูเหตุผลและเวลาของแต่ละคน')
    const said = [...box.querySelectorAll('.gd-pair-side, .gd-culture, .ap-why, .ap-warn, .ap-avoid-why')].map((x) => x.textContent!)
    expect(said.length).toBeGreaterThan(5)
    for (const s of said) expect(s).not.toMatch(/(?<!ขอบ)คุณ/)
    expect(said.join(' ')).toMatch(/ของ (Ann|Ben)/)
  })
})
