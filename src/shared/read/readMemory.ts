// What Readings was showing, for this visit: Back from another page finds the subject that was being read.
import type { SubjectId } from '../../systems/subjects.types.ts'
import { askTab } from '../main/tabMemory.ts'

let now: { person: string; subject: SubjectId } | null = null
/** The subject this person was reading, or null for the overview. */
export const subjectOf = (person: string): SubjectId | null => (now && (now.person === person || now.person === '') ? now.subject : null)
export const keepSubject = (person: string, subject: SubjectId | null): void => {
  now = subject ? { person, subject } : null
}
/** Opens Readings (#read) on one subject, for whoever is chosen: call it as the link is pressed. */
export function askSubject(subject: SubjectId): void {
  now = { person: '', subject }
  askTab('read', 'all')
}
/** Opens Readings on its life periods. */
export const askLifePeriods = (): void => askTab('read', 'life')
