// @vitest-environment happy-dom
// The feng shui compass page (J9): the phone's compass on iPhone, typing the direction in when the
// device has none, the answer card, "Why?", saving to the Flying Stars homes, the note when the
// choice of what to see leaves out feng shui, Thai, and the way in from Lucky home.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { act, type ReactElement } from 'react'
import { TEST_PERSON, box, choose, clear, draw, reset, savePeople, showAll } from '../../testing/page.tsx'
import { homes } from '../../arts/flyingstars/homes.ts'
import CompassPage from './CompassPage.tsx'
import { COMPASS_WORLD } from '../../sections/compass/handle.ts'
import HousePage from '../house/HousePage.tsx'
import { _resetPeopleCache } from '../../people/people.ts'
import { _resetLensCache } from '../../shared/lens/lens.ts'
import type { CompassWindow } from '../../sections/compass/sensor.ts'


beforeAll(() => {
  window.scrollTo = () => {}
})
afterEach(() => {
  reset()
  homes.forget()
})

function show(el: ReactElement, lang: 'en' | 'th' = 'en', lens = 'culture:chinese') {
  choose(lens, lang)
  savePeople(TEST_PERSON)
  draw(el)
}
const button = (text: string) => {
  const b = [...box.querySelectorAll('button')].find((x) => x.textContent?.trim() === text) ?? [...box.querySelectorAll('button')].find((x) => x.textContent?.includes(text))
  if (!b) throw new Error(`no button “${text}”`)
  return b
}
const click = (text: string) => act(() => button(text).click())
const text = () => box.textContent ?? ''
const until = async (ok: () => boolean) => {
  for (let i = 0; i < 40 && !ok(); i++)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20))
    })
}
const setTo = (s: HTMLSelectElement, name: RegExp) =>
  act(() => {
    s.value = [...s.options].find((o) => name.test(o.textContent!))!.value
    s.dispatchEvent(new Event('change', { bubbles: true }))
  })
/** Picks one of the eight directions by its name. */
const pick = (name: RegExp) => setTo(box.querySelector('.compass-typed .direction-field select')!, name)
/** Picks one of the 24 slices, for someone who knows the exact degrees. */
const pickSlice = (name: RegExp) => {
  const fold = [...box.querySelectorAll<HTMLDetailsElement>('.compass-typed details')].find((d) => d.querySelector('summary')!.textContent!.includes('I know the exact degrees'))!
  if (!fold.open)
    act(() => {
      fold.open = true
      fold.dispatchEvent(new Event('toggle'))
    })
  setTo(fold.querySelector('select')!, name)
}
/** Opens one of the tabs of Lucky home. */
const tab = (name: string) => act(() => [...box.querySelectorAll<HTMLElement>('[role="tab"]')].find((b) => b.textContent === name)!.click())

/** A window with no compass (a computer), or an iPhone that asks first and then sends `webkitCompassHeading`. */
function fakeWindow(kind: 'none' | 'iphone') {
  const fns = new Set<(e: Event) => void>()
  const win: CompassWindow = {
    addEventListener: (_t, fn) => fns.add(fn),
    removeEventListener: (_t, fn) => fns.delete(fn),
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout: (id) => clearTimeout(id as number),
    ...(kind === 'iphone' ? { DeviceOrientationEvent: { requestPermission: () => Promise.resolve('granted') } } : {}),
  }
  const fire = (heading: number) => act(() => fns.forEach((fn) => fn({ alpha: 0, beta: 2, gamma: 1, webkitCompassHeading: heading, webkitCompassAccuracy: 5 } as unknown as Event)))
  return { win, fire, listening: () => fns.size }
}

describe('the feng shui compass page', () => {
  it('falls back to typing on a device with no compass, then answers for a house that sits north', async () => {
    const f = fakeWindow('none')
    show(<CompassPage go={() => {}} tabs={[]} win={f.win} />)
    expect(text()).toContain('Which way does your house face?')
    click('Start the compass')
    expect(text()).toContain('This device has no compass the app can read')
    expect(box.querySelector('.compass-typed')).not.toBeNull()
    // Standing inside with the back to the door, pointing north (子): the front faces south.
    click('The way the back faces')
    pick(/^North$/)
    expect(text()).toContain('The front faces south (180°) and the back faces north.')
    click('Use this direction')
    const card = box.querySelector('.compass-answer')!
    expect(card.querySelector('h3')?.textContent).toContain('Your house faces south (180°)')
    expect(card.textContent).toContain('For the front door, a desk and busy rooms, the best part is the north.')
    expect(card.textContent).toContain('For bedrooms and rest, the best part is the north.')
    expect(card.textContent).toContain('Keep the north-west calm')
    expect(card.textContent).toContain('For Test: this house is in the other group')
    expect(card.textContent).toContain('子山午向')
    // "Why?" holds the art's own star chart and the full reading.
    const why = box.querySelector<HTMLDetailsElement>('details.fold-main')!
    expect(why.querySelector('.fs-grid')).toBeNull()
    act(() => {
      why.open = true
      why.dispatchEvent(new Event('toggle'))
    })
    expect(why.querySelectorAll('.fs-grid .fs-cell')).toHaveLength(9)
    expect(why.querySelector('.reading')).not.toBeNull()
    click('Measure again')
    expect(box.querySelector('.compass-card')).not.toBeNull()
  })

  it('offers the names of the directions at once, with none chosen for the reader', () => {
    show(<CompassPage go={() => {}} tabs={[]} win={fakeWindow('none').win} />)
    expect(box.querySelector<HTMLSelectElement>('.compass-typed .direction-field select')!.value).toBe('')
    expect(text()).not.toContain('The front faces')
    expect(button('Use this direction').disabled).toBe(true)
    pick(/^South-east$/)
    expect(text()).toContain('The front faces south-east (135°) and the back faces north-west.')
    expect(button('Use this direction').disabled).toBe(false)
  })

  it('reads the iPhone compass after asking, and uses the direction it points', async () => {
    const f = fakeWindow('iphone')
    show(<CompassPage go={() => {}} tabs={[]} win={f.win} />)
    click('Start the compass')
    expect(text()).toContain('Choose Allow')
    await until(() => f.listening() > 0)
    f.fire(181)
    await until(() => text().includes('The phone points'))
    expect(text()).toContain('The phone points south 2, 181°')
    expect(text()).toContain('So the front faces south and the back faces north.')
    expect(box.querySelector('.compass-dial svg')).not.toBeNull()
    click('Use this direction')
    expect(box.querySelector('.compass-answer h3')?.textContent).toContain('Your house faces south (181°)')
    expect(f.listening()).toBe(0)
  })

  it('saves the house to the Flying Stars homes', () => {
    show(<CompassPage go={() => {}} tabs={[]} win={fakeWindow('none').win} />)
    pickSlice(/^south 2\b/i)
    click('Use this direction')
    click('Save to my homes')
    expect(text()).toContain('Saved as “Home (compass)”')
    const homes = JSON.parse(localStorage.getItem('bazi.flyingstars.homes.v1')!)
    expect(homes.p0).toEqual([expect.objectContaining({ name: 'Home (compass)', facing: 180, period: 9 })])
  })

  it('says where the saved house is, and the button goes there', async () => {
    for (const [lang, south, use, save, said, chart, heading] of [
      ['en', /^South$/, 'Use this direction', 'Save to my homes', 'You will find it under My homes on the Lucky home page.', 'Open my house chart', 'My homes'],
      ['th', /^ใต้$/, 'ใช้ทิศนี้', 'บันทึกเป็นบ้านของฉัน', 'ดูได้ที่ “บ้านของฉัน” ในหน้าบ้านมงคล', 'เปิดผังบ้านของฉัน', 'บ้านของฉัน'],
    ] as const) {
      const go = vi.fn()
      show(<CompassPage go={go} tabs={[]} win={fakeWindow('none').win} />, lang)
      pick(south)
      click(use)
      click(save)
      expect(text()).toContain(said)
      click(chart)
      expect(go).toHaveBeenCalledWith('house')
      show(<HousePage go={go} tabs={[]} />, lang)
      expect(box.querySelector('[role="tab"][aria-selected="true"]')!.textContent).toBe(heading)
      // The home's name stands in its box or on its button, once the list has loaded.
      const names = () => `${text()} ${[...box.querySelectorAll('input')].map((x) => x.value).join(' ')}`
      await until(() => names().includes(lang === 'th' ? 'บ้าน (เข็มทิศ)' : 'Home (compass)'))
      expect(names()).toContain(lang === 'th' ? 'บ้าน (เข็มทิศ)' : 'Home (compass)')
      reset()
      homes.forget()
    }
  })

  it('tells what other peoples say of the side the front faces, closed, and changes nothing above (J106)', async () => {
    show(<CompassPage go={() => {}} tabs={[]} win={fakeWindow('none').win} />)
    expect(text()).not.toContain('This direction in other traditions')
    pick(/^South$/)
    click('Use this direction')
    const answer = box.querySelector('.compass-answer')!.textContent
    const fold = box.querySelector<HTMLDetailsElement>('details.world-fold')!
    expect(fold.textContent).toBe('This direction in other traditions')
    act(() => fold.querySelector('summary')!.click())
    await act(async () => void (await COMPASS_WORLD.load()))
    const rows = [...fold.querySelectorAll('.custom-fold > summary')].map((s) => s.textContent)
    expect(rows).toHaveLength(8)
    expect(rows.join(' ')).toContain('South: Brahma, red')
    expect(rows.join(' ')).toContain('South: Yama, god of justice')
    act(() => fold.querySelector<HTMLElement>('.custom-fold > summary')!.click())
    expect(fold.querySelector('.compass-sides')).not.toBeNull()
    expect(box.querySelector('.compass-answer')!.textContent).toBe(answer)
  })

  it('says when the choice of what to see leaves out feng shui', () => {
    show(<CompassPage go={() => {}} tabs={[]} />, 'en', 'culture:thai')
    click('About this page')
    expect(text()).toContain('outside what you chose to see (Thai)')
    clear()
    show(<CompassPage go={() => {}} tabs={[]} />, 'en', 'culture:chinese')
    click('About this page')
    expect(text()).not.toContain('outside what you chose to see')
  })

  it('speaks Thai', () => {
    show(<CompassPage go={() => {}} tabs={[]} win={fakeWindow('none').win} />, 'th')
    click('เปิดเข็มทิศ')
    expect(text()).toContain('เครื่องนี้ไม่มีเข็มทิศ')
    pick(/^ใต้$/)
    click('ใช้ทิศนี้')
    expect(box.querySelector('.compass-answer h3')?.textContent).toContain('บ้านของคุณหันไปทางใต้ (180°)')
    expect(box.querySelector('.compass-answer')?.textContent).toContain('เหมาะกับทิศเหนือของบ้านที่สุด')
    expect(text()).not.toMatch(/\b(the|front|back|door)\b/i)
  })

  it('opens from Lucky home', () => {
    const go = vi.fn()
    show(<HousePage go={go} tabs={[]} />)
    expect(text()).not.toContain('coming later')
    click('Use the compass')
    expect(go).toHaveBeenCalledWith('compass')
  })

  it('measures a condo from its balcony and saves it as one (J42)', () => {
    show(<CompassPage tabs={[]} go={() => {}} win={{} as CompassWindow} />)
    click('Adjust')
    click('Condo or flat')
    expect(text()).toContain('Stand at the balcony or the largest window')
    pick(/^South$/)
    click('Use this direction')
    expect(text()).toContain('Your condo faces south')
    click('Save to my homes')
    expect(JSON.parse(localStorage.getItem('bazi.flyingstars.homes.v1')!).p0[0].kind).toBe('condo')
  })

  it('shows Vastu and Japanese tips on Lucky home only when chosen (J42)', () => {
    // Each time with what the page says of itself and the tab with the beliefs open.
    const beliefs = (lens: string) => {
      show(<HousePage tabs={[]} go={() => {}} />, 'en', lens)
      click('About this page')
      tab('Beliefs')
      showAll()
    }
    beliefs('culture:chinese')
    expect(box.querySelectorAll('.shelf-card').length).toBeGreaterThan(5)
    expect(text()).not.toMatch(/Vastu|Japanese home lore/)
    clear()
    beliefs('culture:indian')
    expect(text()).toContain('A kitchen in the south-east')
    expect(text()).not.toContain('Japanese home lore')
  })
})
