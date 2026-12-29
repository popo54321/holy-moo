// The questions of the question page: the smaller ones under each, what each is about, and the day it needs.
// A subject is what Readings answers (src/systems/subjects.ts); a purpose is a matter of Good days (src/calendar/purposes.ts).
import type { SubjectId } from '../../systems/subjects.types.ts'
import type { QuestionId } from './handoff.ts'
import { searchPurposes } from './purposes.ts'
import type { Purpose } from '../../calendar/purposes.ts'
import type { SubId } from './words.ts'

export interface Question {
  id: QuestionId
  icon: string
  /** What its card on the first view speaks of. */
  subject: SubjectId
  subs: readonly SubId[]
}
export const QUESTIONS: readonly Question[] = [
  { id: 'job', icon: '💼', subject: 'work', subs: ['newjob', 'resign', 'interview', 'raise'] },
  { id: 'business', icon: '🏪', subject: 'money', subs: ['alone', 'partner', 'sidejob'] },
  { id: 'money', icon: '💰', subject: 'money', subs: ['invest', 'car', 'loan', 'gold'] },
  { id: 'home', icon: '📦', subject: 'family', subs: ['movehome', 'choose', 'buyhome', 'renovate'] },
  { id: 'together', icon: '🔑', subject: 'love', subs: ['livein', 'register', 'date'] },
  { id: 'bigday', icon: '💍', subject: 'love', subs: ['marry', 'engage', 'propose', 'housewarm', 'ordain'] },
  { id: 'health', icon: '🌿', subject: 'health', subs: ['checkup', 'surgery', 'beauty'] },
]

/** The Good days purpose of each smaller question. */
export const PURPOSE: Record<SubId, string> = {
  newjob: 'job', resign: 'resign', interview: 'interview', raise: 'money',
  alone: 'business', partner: 'business', sidejob: 'sidehustle',
  invest: 'invest', car: 'car', loan: 'loan', gold: 'gold',
  movehome: 'move', choose: 'move', buyhome: 'property', renovate: 'renovation',
  livein: 'move', register: 'marriagereg', date: 'firstdate',
  marry: 'wedding', engage: 'engagement', propose: 'proposal', housewarm: 'housewarming', ordain: 'ordination',
  checkup: 'checkup', surgery: 'surgery', beauty: 'cosmetic',
}
/** The ones about something else than the rest of their question. */
const SUBJECT_OF: Partial<Record<SubId, SubjectId>> = { housewarm: 'family', ordain: 'family' }
export const subjectOf = (q: Question, sub: SubId): SubjectId => SUBJECT_OF[sub] ?? q.subject

/** The ones about two people, and the bond between them. */
const BOND: Partial<Record<SubId, 'love' | 'business'>> = { partner: 'business', livein: 'love', register: 'love', date: 'love', marry: 'love', engage: 'love', propose: 'love' }
export const bondOfSub = (sub: SubId): 'love' | 'business' | null => BOND[sub] ?? null

export type Found = { q: Question; sub: SubId } | { purpose: Purpose }
/** What is typed, among the questions here first; every other matter Good days knows comes after. */
export function findQuestions(typed: string): Found[] {
  const seen = new Set<SubId>()
  const here: Found[] = []
  const rest: Found[] = []
  for (const purpose of searchPurposes(typed)) {
    const hits = QUESTIONS.flatMap((q) => q.subs.filter((s) => PURPOSE[s] === purpose.id && !seen.has(s)).map((sub) => ({ q, sub })))
    if (!hits.length) rest.push({ purpose })
    for (const h of hits) {
      seen.add(h.sub)
      here.push(h)
    }
  }
  return [...here, ...rest].slice(0, 10)
}
