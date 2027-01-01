// The layers of src/, lowest first. A file may use its own layer and the ones below it, never one above:
//
//   1 ground     core, i18n, astro        rules, dates, words, storage and plain controls; knows no art and no page
//   2 knowledge  arts, sections, engines  the arts, what the sections hold, people, and what puts them together
//   3 pages      pages                    one folder for each tab's page
//   4 shell      app, App.tsx, main.tsx   the frame, the menus, and which page each tab opens
//
// And the doors: everything that isn't an engine reaches an art only through the files at the top of
// src/arts/ (registry.ts, views.ts, homes.ts and the rest), never a file inside an art's own folder.
// A new folder in src/ must be given its layer here. Tests are left out: they may look anywhere.
// Import loops are caught by oxlint's import/no-cycle rule (.oxlintrc.json).
import { describe, expect, it } from 'vitest'

const LAYERS: readonly (readonly string[])[] = [
  ['core', 'i18n', 'astro'],
  ['arts', 'calendar', 'chart', 'export', 'install', 'learn', 'lifeperiods', 'lucky', 'mascot', 'match', 'people', 'planner', 'reading', 'reminders', 'sections', 'shared', 'systems', 'yearahead'],
  ['pages'],
  ['app', 'App.tsx', 'main.tsx', 'styles.ts'],
]
/** What only the tests use, and the fonts, which hold no code. */
const OUTSIDE = ['golden', 'testing', 'testSetup.ts', 'fonts']
/** The engines the arts plug into, and the sections built on an art's own sums: they may open an art's folder. */
const INTO_ARTS = ['arts', 'calendar', 'export', 'lifeperiods', 'lucky', 'match', 'people', 'planner', 'sections', 'systems', 'yearahead', 'chart', 'styles.ts']

/** The arts that share rules with another: 'a > b' means a opens b's folder. A rule two arts need goes in core/ (core/fourpillars holds what Bazi and Saju share), so don't add to this list. */
const ART_TO_ART = ['bazi > saju', 'bazi > thai', 'mahabote > thai', 'ninestar > flyingstars', 'saju > bazi', 'thai > vedic', 'ziwei > bazi']

const FILES = Object.entries(import.meta.glob<string>('./**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }))
  .map(([file, text]) => ({ parts: file.split('/').slice(1), text }))
  .filter(({ parts }) => !/\.test\.tsx?$/.test(parts[parts.length - 1]) && !OUTSIDE.includes(parts[0]))

const IMPORT = /(?:\bfrom|\bimport|\bimport\s*\(|\bnew URL\()\s*['"](\.{1,2}\/[^'"]+)['"]/g

/** A relative import from `file`, as the folders and the file under src/ it points to. */
function target(file: readonly string[], spec: string): string[] {
  const parts = file.slice(0, -1)
  for (const s of spec.split('/')) {
    if (s === '..') parts.pop()
    else if (s !== '.') parts.push(s)
  }
  return parts
}

const layerOf = (top: string) => LAYERS.findIndex((l) => l.includes(top))
const breaks = (bad: (from: string, to: string[]) => boolean) =>
  FILES.flatMap(({ parts, text }) => [...text.matchAll(IMPORT)].filter((m) => bad(parts[0], target(parts, m[1]))).map((m) => `${parts.join('/')} imports ${m[1]}`))

describe('folder layout', () => {
  it('gives every folder in src/ a layer', () => {
    expect(FILES.length).toBeGreaterThan(1000)
    expect([...new Set(FILES.map((f) => f.parts[0]))].filter((top) => layerOf(top) < 0)).toEqual([])
  })

  it('lets a file use its own layer and the ones below, never one above', () => {
    expect(breaks((from, to) => layerOf(to[0]) > layerOf(from))).toEqual([])
  })

  it('reaches the arts only through the files at the top of src/arts/, but for the engines', () => {
    expect(breaks((from, to) => to[0] === 'arts' && to.length > 2 && !INTO_ARTS.includes(from))).toEqual([])
  })

  it('keeps each art to its own folder, but for the pairs known', () => {
    const pairs = FILES.filter(({ parts }) => parts[0] === 'arts' && parts.length > 2).flatMap(({ parts, text }) =>
      [...text.matchAll(IMPORT)]
        .map((m) => target(parts, m[1]))
        .filter((to) => to[0] === 'arts' && to.length > 2 && to[1] !== parts[1])
        .map((to) => `${parts[1]} > ${to[1]}`),
    )
    expect([...new Set(pairs)].sort()).toEqual(ART_TO_ART)
  })
})
