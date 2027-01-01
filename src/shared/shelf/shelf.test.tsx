// @vitest-environment happy-dom
// The parts of the list pages.
import { act } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { box, draw } from '../../testing/page.tsx'
import { searchPlaces } from '../../pages/pray/search.ts'
import { PLACES } from '../../sections/pray/data.ts'
import { AskAi } from '../askai/AskAi.tsx'
import { setLang } from '../../i18n/lang.ts'
import { DEFAULT_FORM } from '../../chart/formState.ts'
import { addPerson } from '../../people/people.ts'
import { AskPageFoot } from './AskFoot.tsx'
import { partNames } from './askStore.ts'
import { nextHolyDay, nextNewYear } from './holyDay.ts'
import { asRead } from '../../arts/flyingstars/noBalcony.ts'
import { PROVINCES, provinceNamed, provinceOf } from '../../sections/pray/provinces.ts'

afterEach(() => setLang('en'))

const parts = (foot: boolean) =>
  draw(
    <main>
      <div data-ask>
        <section data-ask>
          <h3>Love</h3>
          <p>A good month.</p>
          <AskAi title="Love" />
        </section>
        <section data-ask>
          <h3>Money</h3>
          <p>Save up.</p>
          <AskAi title="Money" />
        </section>
        <AskAi whole="page" title="Today" />
      </div>
      {foot && <AskPageFoot />}
    </main>,
  )
const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('.ask-ai-btn')]

describe('one “Copy to ask an AI” a page', () => {
  it.each([true, false])('stands once, whether or not the frame draws it (%s), with the whole page first', (foot) => {
    addPerson({ ...DEFAULT_FORM, name: 'Tester', date: '1994-04-15', time: '09:31' })
    parts(foot)
    expect(buttons()).toHaveLength(1)
    act(() => buttons()[0].click())
    const sheet = document.querySelector('.sheet')!
    expect([...sheet.querySelectorAll('option')].map((o) => o.textContent)).toEqual(['The whole page: Today', 'Love', 'Money'])
    expect(sheet.querySelector<HTMLInputElement>('.ask-ai-who input')!.checked).toBe(false)
    expect(sheet.querySelector('.ask-ai-text')!.textContent).not.toMatch(/Tester|1994/)
    const pick = sheet.querySelector('select')!
    act(() => {
      pick.value = '2'
      pick.dispatchEvent(new Event('change', { bubbles: true }))
    })
    const text = sheet.querySelector('.ask-ai-text')!.textContent
    expect(text).toContain('Save up.')
    expect(text).not.toContain('A good month.')
    act(() => sheet.querySelector<HTMLButtonElement>('.sheet-done')!.click())
  })
  it('names no two parts alike: by what they belong to, by the part around them, then by number', () => {
    const part = (title: string, within: string[] = [], holder: string | null = null) => ({ title, within, holder })
    expect(partNames([{ ...part('Love'), whole: 'All of this' }, part('Love', ['Bazi']), part('Love', ['Thai']), part('Money', ['Bazi'])])).toEqual(['All of this: Love', 'Bazi: Love', 'Thai: Love', 'Money'])
    expect(partNames([part('Signs', ['Bazi'], 'Reading'), part('Signs', ['Bazi'], 'Chart')])).toEqual(['Bazi › Reading: Signs', 'Bazi › Chart: Signs'])
    expect(partNames([part('Signs'), part('Signs')])).toEqual(['Signs (1)', 'Signs (2)'])
  })
  it('gives a panel over the page one button of its own, for its own parts', () => {
    draw(
      <main>
        <section data-ask>
          <AskAi title="Page" people={[]} />
        </section>
        <div role="dialog">
          <section data-ask>
            <AskAi title="Tuesday" people={[]} />
          </section>
          <section data-ask>
            <AskAi title="Hours" people={[]} />
          </section>
        </div>
        <AskPageFoot />
      </main>,
    )
    expect(buttons()).toHaveLength(2)
    const inPanel = box.querySelectorAll<HTMLButtonElement>('[role="dialog"] .ask-ai-btn')
    expect(inPanel).toHaveLength(1)
    act(() => inPanel[0].click())
    expect([...document.querySelectorAll('.sheet option')].map((o) => o.textContent)).toEqual(['Tuesday', 'Hours'])
  })
})

describe('places to pray by province', () => {
  it('knows the province of every place in Thailand', () => {
    expect(PROVINCES).toHaveLength(77)
    expect(PLACES.filter((p) => p.country === 'thailand' && !provinceOf(p)).map((p) => p.region.en)).toEqual([])
  })
  it('finds a province by what people call it', () => {
    const ids = (q: string) => searchPlaces(PLACES, q).found.map((p) => p.id)
    expect(ids('โคราช')).toEqual(ids('นครราชสีมา'))
    expect(ids('โคราช').length).toBeGreaterThan(1)
    expect(ids('แปดริ้ว')).toEqual(ids('ฉะเชิงเทรา'))
    expect(provinceNamed('จ.อุบล')?.names.en).toBe('Ubon Ratchathani')
  })
})

describe('New Year and the holy days', () => {
  it('says when New Year’s Day is a holy day too', () => {
    const x = nextNewYear({ year: 2026, month: 12, day: 30 })
    expect(x.days).toBe(2)
    expect(x.holy?.moon?.th).toBe('แรม 8 ค่ำ')
    expect(nextNewYear({ year: 2027, month: 12, day: 30 }).holy).toBeNull()
    expect(nextHolyDay({ year: 2027, month: 1, day: 1 })?.days).toBe(0)
  })
})

describe('a condo whose balcony stays shut', () => {
  it('is read from its door, with no balcony direction left in it', () => {
    const home = { id: 'a', name: 'A', facing: 180, period: 9 as const, kind: 'condo' as const, shut: true as const, door: 0 }
    expect(asRead(home)).toMatchObject({ facing: 0 })
    expect(asRead(home).door).toBeUndefined()
    expect(asRead({ ...home, shut: undefined })).toMatchObject({ facing: 180, door: 0 })
  })
})
