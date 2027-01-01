// The short tag for what a sign brings.
import { useWords } from '../../core/text/t.ts'
import type { SignReading, SignTopic } from '../../sections/signs/types.ts'
import { SIGNS_WORDS } from './words.ts'

/** The short tag for a reading's tone; a don't that is bad says "bad luck if you do it". */
export function toneLabel(r: SignReading, topic: SignTopic, w: ReturnType<typeof useWords<typeof SIGNS_WORDS.en>>): string {
  return topic === 'taboos' && r.tone === 'bad' ? w.taboo : w.tone[r.tone]
}
