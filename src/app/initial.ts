// The letter in the person's avatar in the header (ROADMAP J17).
import { isNew } from '../proto/proto.ts'

/** Thai vowels written before the consonant they follow in speech (เ แ โ ใ ไ). */
const LEADING_VOWEL = /^[\u0E40-\u0E44]$/

/** The letter (or Thai syllable start) shown in the avatar: "Po" gives "P", "เอ" gives "เอ"; empty for no name. */
export function initialOf(name: string): string {
  const text = name.trim()
  if (!text) return ''
  const parts =
    typeof Intl !== 'undefined' && 'Segmenter' in Intl
      ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment)
      : Array.from(text)
  const first = LEADING_VOWEL.test(parts[0]) && parts[1] ? parts[0] + parts[1] : parts[0]
  // The prototype: "ฟ้า" gives "ฟ", as a vowel sign or tone mark alone over the letter reads as a slip.
  return (isNew() ? first.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '') : first).toLocaleUpperCase()
}
