// @vitest-environment happy-dom
// What "Copy to ask an AI" takes from the pages (ROADMAP J55): each part copies itself, says which day or person it
// is about, and keeps out what should not leave the page.
import { act, type ReactNode } from 'react'
import { askParts, box, clear, draw } from '../../testing/page.tsx'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_FORM } from '../../chart/formState.ts'
import { setLang } from '../../i18n/lang.ts'
import { saveEntry } from '../../people/dreamDiary.ts'
import { activePerson, addPerson, getPeople } from '../../people/people.ts'
import { Diary } from '../../pages/dreams/Diary.tsx'
import ChongPage from '../../pages/birth/ChongPage.tsx'
import DaySheet from '../../pages/calendar/DaySheet.tsx'
import NumberChecker from '../numbers/NumberChecker.tsx'
import { longDate } from '../../i18n/dates.ts'

afterEach(() => setLang('en'))
const born = () => addPerson({ ...DEFAULT_FORM, name: 'Tester', date: '1994-04-15', time: '09:31' })
/** The page's one button has its place after the page, inside <main>. */
const onPage = (el: ReactNode) => draw(<main>{el}</main>)

describe('Ask AI on the pages', () => {
  it('names the day in the Calendar’s panel, with the hours and the reasons still folded', () => {
    born()
    const onClose = vi.fn()
    onPage(<DaySheet iso="2027-01-05" culture="thai" cultures={['thai']} fests={[]} onClose={onClose} />)
    const day = longDate('2027-01-05')
    const panel = box.querySelector('[role="dialog"]')!
    // The panel covers the foot of the page, so it has a button of its own, which takes all of it first.
    const [{ name, text }] = askParts(false, panel)
    expect(name).toBe(`All of this: ${day}`)
    expect(text).toContain(`# ${day}`)
    expect(text).toContain('In the old calendars')
    expect(text).toMatch(/- (Good|Needs care): /)
    expect(text).not.toContain('Hide the details')
    // Escape closes the panel on top and leaves the day open.
    act(() => panel.querySelector<HTMLButtonElement>('.ask-ai-btn')!.click())
    expect(document.querySelector('.ask-ai-text')).not.toBeNull()
    act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    expect(onClose).not.toHaveBeenCalled()
    expect(document.querySelector('.ask-ai-text')).toBeNull()
  })
  it('says which year and animal, and leaves the birth date out for an animal picked by hand', () => {
    born()
    onPage(<ChongPage go={() => {}} tabs={[]} />)
    const card = () => askParts(true)[1]
    expect(card().name).toBe(box.querySelector('[data-ask] h3')!.textContent)
    expect(card().text).toMatch(/born \d{4}-/)
    act(() => box.querySelector<HTMLButtonElement>('.adjust-btn')!.click())
    act(() => document.querySelector<HTMLButtonElement>('.sheet .birth-choices button')!.click())
    act(() => document.querySelector<HTMLButtonElement>('.sheet-done')!.click())
    expect(card().name).toBe(box.querySelector('[data-ask] h3')!.textContent)
    expect(card().text).toContain('Part of: ')
    // Even for a reader who asks for the birth details to be added.
    for (const { name, text } of askParts(true)) expect(text, name).not.toMatch(/born \d{4}-/)
  })
  it('gives the number checked, but never a bank account', () => {
    onPage(<NumberChecker kind="phone" value="0814656545" onChange={() => {}} birth={null} />)
    const [phone] = askParts()
    expect(phone.name).toContain('0814656545')
    expect(phone.text).toContain('# Phone')
    clear()
    onPage(<NumberChecker kind="bank" value="9876543210" onChange={() => {}} birth={null} />)
    const bank = askParts()
    expect(bank).toHaveLength(1)
    expect(bank[0].text).not.toMatch(/9876543210|9 \+ 8/)
  })
  it('is on a diary dream, but not on one that shows whom to call', () => {
    born()
    const person = activePerson(getPeople()).id
    saveEntry({ person, date: '2026-12-01', text: 'I saw a snake by the river', dreams: ['snake'] })
    saveEntry({ person, date: '2026-12-02', text: 'I want to kill myself', dreams: [] })
    onPage(<Diary onBack={() => {}} onDream={() => {}} />)
    const dreams = askParts()
    expect(dreams).toHaveLength(1)
    expect(dreams[0].name).toContain('2026')
    expect(dreams[0].text).toContain('I saw a snake by the river')
    expect(dreams[0].text).toContain('🐍')
    expect(dreams[0].text).not.toContain('kill')
  })
})
