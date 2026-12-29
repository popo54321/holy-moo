// What the page tests share: drawing a page, taking it away again, the choice of what to see, and
// sample people. Importing this file takes the page away after every test; `afterEach(reset)` also
// empties the storage. A test that starts the app's modules anew (vi.resetModules) keeps its own set-up.
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach } from 'vitest'
import { DEFAULT_FORM, type FormState } from '../chart/formState.ts'
import { KEYS, write, writeJson } from '../core/store/index.ts'
import { _resetMainCache } from '../shared/main/main.ts'
import { _resetPeopleCache } from '../people/people.ts'
import { _resetFollowed } from '../shared/lens/customs.ts'
import { _resetLensCache, type Lens } from '../shared/lens/lens.ts'
import type { OriginId } from '../systems/regions.ts'

let root: Root | null = null
/** Holds what `draw` drew. It is in the document. */
export let box: HTMLDivElement

/** Takes away what is drawn. */
export function clear(): void {
  act(() => root?.unmount())
  root = null
  box?.remove()
}
afterEach(clear)

function open(): Root {
  clear()
  box = document.createElement('div')
  document.body.append(box)
  return (root = createRoot(box))
}

/** Draws a page in place of the one before, and gives its box. */
export function draw(page: ReactNode): HTMLDivElement {
  const r = open()
  act(() => r.render(page))
  return box
}

/** Draws in the same place without starting anew, as when a page is given something else to show. The first time it is `draw`. */
export function redraw(page: ReactNode): void {
  const r = root ?? open()
  act(() => r.render(page))
}

/** `draw` for a page that loads a part of itself first. */
export async function drawLoaded(page: ReactNode): Promise<HTMLDivElement> {
  const r = open()
  await act(async () => r.render(page))
  return box
}

const forget = () => {
  _resetLensCache()
  _resetMainCache()
  _resetFollowed()
  _resetPeopleCache()
}

/** Presses "Show 12 more" or "Show all 90" until every list drawn, which starts short, is whole. */
export function showAll(): void {
  for (let i = 0; i < 40; i++) {
    const more = [...box.querySelectorAll<HTMLElement>('.mp-more button')].findLast((b) => /\d/.test(b.textContent!))
    if (!more) return
    act(() => more.click())
  }
  throw new Error('a list never came to its end')
}

/**
 * Presses "Copy to ask an AI", the one button at the foot of a page drawn inside <main>, and gives every part it offers,
 * in the panel's order, with the text it would copy. `people`: with the names and birth details added, which are left
 * out until the reader ticks them. `inside`: the panel over the page whose own button it is.
 */
export function askParts(people = false, inside?: Element): { name: string; text: string }[] {
  const button = [...(inside ?? document).querySelectorAll<HTMLElement>('.ask-foot .ask-ai-btn')].find((b) => inside || !b.closest('[role="dialog"]'))
  if (!button) return []
  act(() => button.click())
  const sheet = [...document.querySelectorAll('.sheet')].find((x) => x.querySelector('.ask-ai-panel'))!
  const read = (name: string) => {
    const who = sheet.querySelector<HTMLInputElement>('.ask-ai-who input')
    if (who && who.checked !== people) act(() => who.click())
    return { name, text: sheet.querySelector('.ask-ai-text')!.textContent! }
  }
  const which = sheet.querySelector<HTMLSelectElement>('.ask-foot-part')
  // With one part there is nothing to choose: its name is the text's own heading.
  const parts = which
    ? [...which.options].map((o) => {
        act(() => {
          which.value = o.value
          which.dispatchEvent(new Event('change', { bubbles: true }))
        })
        return read(o.textContent!)
      })
    : [read('')].map(({ text }) => ({ name: /^# (.*)$/m.exec(text)![1], text }))
  act(() => sheet.querySelector<HTMLElement>('.sheet-done')!.click())
  return parts
}

/** What the app finds saved: the language, what to see, and the peoples followed for their customs. */
export function choose(lens: Lens | string, lang = 'en', combine = false, followed: OriginId[] = []): void {
  write(KEYS.lang, lang)
  writeJson(KEYS.lens, { lens, combine, chosen: true })
  writeJson(KEYS.customs, followed)
  forget()
}

/** Saves people as p0, p1 and on, the first one active and "me". What a form leaves out is the app's own default. */
export function savePeople(...forms: Partial<FormState>[]): void {
  const people = forms.map((form, i) => ({ id: `p${i}`, form: { ...DEFAULT_FORM, ...form }, updated: '2026-12-01T00:00:00.000Z' }))
  writeJson(KEYS.people, { people, activeId: 'p0', meId: 'p0' })
  forget()
}

/** A man born in Bangkok on 15 April 1994 at 09:31, the first of the golden files' people. */
export const TEST_PERSON = { ...DEFAULT_FORM, name: 'Test', date: '1994-04-15', time: '09:31' }

/** Takes the page away and empties the storage, as on a new phone. */
export function reset(): void {
  clear()
  localStorage.clear()
  forget()
}
