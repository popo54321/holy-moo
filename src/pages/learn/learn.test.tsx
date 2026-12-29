// @vitest-environment happy-dom
import { act } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import '../../arts/everyArt.ts'
import { box, choose, draw, reset } from '../../testing/page.tsx'
import LearnPage from './LearnPage.tsx'
import { ARTICLES } from '../../learn/articles/index.ts'
import { SYSTEMS } from '../../systems/systems.ts'
import { itemText } from '../../learn/types.ts'
import { KEYS } from '../../core/store/index.ts'
import { CUT } from '../../core/agree/index.ts'

const words = (s: string) => s.split(/\s+/).filter(Boolean).length
const textOf = (a: (typeof ARTICLES)[number]) =>
  [a.summary, ...a.sections.flatMap((s) => [s.heading, s.term ?? '', ...s.paras, ...(s.list ?? []).map(itemText)]), ...a.terms.flatMap((t) => [t.plain, t.term, t.meaning]), ...a.sources].join(' ')

afterEach(reset)
const names = () => [...box.querySelectorAll('.learn-pills .person-chip')].map((b) => b.textContent)
/** The headings of the article's parts, each one a fold. */
const parts = () => [...box.querySelectorAll('.learn-section > summary .fold-title')].map((x) => x.textContent)

describe('About the arts', () => {
  it('has one article for every art in the app', () => {
    const ids = ARTICLES.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of SYSTEMS) expect(ids).toContain(s.id)
    expect(ids).not.toContain('iching')
  })

  it('gives each art a long article with its history and what the app does', () => {
    for (const a of ARTICLES.filter((x) => x.id !== 'combine')) {
      expect(a.sections.length, a.id).toBeGreaterThanOrEqual(7)
      expect(words(textOf(a)), a.id).toBeGreaterThanOrEqual(1200)
      expect(a.terms.length, a.id).toBeGreaterThanOrEqual(8)
      expect(a.sections.some((s) => /Holy Moo|this app/i.test(s.heading)), a.id).toBe(true)
      for (const s of a.sections) expect(s.paras.length, `${a.id}: ${s.heading}`).toBeGreaterThan(0)
    }
  })

  it('ends with the short article on how the arts are combined, with the numbers the app uses', () => {
    const a = ARTICLES.at(-1)!
    expect(a.id).toBe('combine')
    const text = textOf(a)
    for (const n of [CUT.veryGood, CUT.good, CUT.avoid, -CUT.strong]) expect(text).toContain(String(n).replace('-', '−'))
    expect(text).toContain('count half')
    expect(text).toContain('count double')
    expect(text).toContain('Follow Chinese')
  })

  it('keeps to plain words', () => {
    const banned = /\b(tapestry|testament to|delve|pivotal|vibrant|in conclusion|boasts|nestled)\b/i
    for (const a of ARTICLES) expect(textOf(a), a.id).not.toMatch(banned)
  })

  it('opens on the main tradition’s article, every part under its own heading and the first one open', () => {
    choose('mix:western+thai')
    draw(<LearnPage />)
    const a = ARTICLES.find((x) => x.id === 'western')!
    expect(box.querySelector('.learn-head h2')!.textContent).toContain(a.name)
    expect(box.textContent).toContain('This page opens on your main tradition.')
    expect(parts()).toEqual([...a.sections.map((s) => s.heading), `Words to know (${a.terms.length})`, `Further reading (${a.sources.length})`])
    expect([...box.querySelectorAll<HTMLDetailsElement>('.learn-section')].map((d) => d.open)).toEqual(parts().map((_, i) => i === 0))
    // The closed parts hold their text too, for the browser's own search.
    for (const text of [...a.sections.flatMap((s) => s.paras), ...a.terms.map((t) => t.meaning), ...a.sources]) expect(box.textContent).toContain(text)
  })

  it('opens on the article read last, also after a restart, and on the main tradition’s until one is picked', () => {
    const head = () => box.querySelector('.learn-head h2')!.textContent
    const named = (id: string) => ARTICLES.find((a) => a.id === id)!.name
    choose('mix:western+thai')
    draw(<LearnPage />)
    // Seen and not picked: a new main tradition still changes what opens.
    choose('culture:thai')
    draw(<LearnPage />)
    expect(head()).toContain(named('thai'))
    choose('mix:thai+western')
    draw(<LearnPage />)
    act(() => [...box.querySelectorAll<HTMLButtonElement>('.learn-pills .person-chip')].find((b) => b.textContent === named('western'))!.click())
    expect(localStorage.getItem(KEYS.learn)).toBe('western')
    draw(<LearnPage />)
    expect(head()).toContain(named('western'))
    expect(box.textContent).not.toContain('This page opens on your main tradition.')
    // One that is no longer there counts as none.
    localStorage.setItem(KEYS.learn, 'gone')
    draw(<LearnPage />)
    expect(head()).toContain(named('thai'))
  })

  it('has a button for the arts chosen, and for every other article one tap away', () => {
    choose('mix:western+thai')
    draw(<LearnPage />)
    const few = names()
    expect(few[0]).toBe(ARTICLES.find((a) => a.id === 'western')!.name)
    expect(few).toContain(ARTICLES.find((a) => a.id === 'thai')!.name)
    expect(few.length).toBeLessThan(ARTICLES.length)
    act(() => box.querySelector<HTMLButtonElement>('.learn-more')!.click())
    expect([...names()].sort()).toEqual(ARTICLES.map((a) => a.name).sort())
    const other = ARTICLES.at(-1)!
    act(() => [...box.querySelectorAll<HTMLButtonElement>('.learn-pills .person-chip')].find((b) => b.textContent === other.name)!.click())
    expect(box.querySelector('.learn-head h2')!.textContent).toContain(other.name)
    expect(box.textContent).toContain(other.sections[0].paras[0])
  })
})
