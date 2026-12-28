// Every art's answer to one day, for the row "What the others say" (prototype).
import { dayWord, type ArtDay, type Grade } from '../../calendar/gooddays/types.ts'
import { artName } from '../../pages/today/dayParts.ts'
import type { Say, Stand } from '../Others.tsx'

const STAND: Record<Grade, Stand> = { Excellent: 'good', Good: 'good', Fair: 'mid', Avoid: 'avoid' }

export const saysOf = (arts: readonly ArtDay[], line: (a: ArtDay) => string): Say[] =>
  arts.map((a) => ({ art: a.art, name: artName(a.art), stand: a.noView ? null : STAND[a.grade], word: dayWord(a), line: line(a) }))
