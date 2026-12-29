// "Ask AI": a small button for one part of a page (Po, 22 December 2026: "each specific page will have
// it own export system to export just what it is on that section"). Put it anywhere inside the part and
// mark the part with `data-ask`: the button takes the text of the nearest marked element around it, just
// as it is on the screen, so the two never differ. An element around it with `data-ask-in="Thai astrology"`
// says what the part belongs to. The Export tab still makes the full file.
import { type Person } from '../../people/people.ts'
import { AskNew } from '../shelf/AskNew.tsx'
import './askai.css'

interface Props {
  /** What this part of the page is called, in the reader's language. */
  title: string
  /** Who it is about: the person in the header by default. Pass both for a couple, or none for a text about nobody. */
  people?: readonly Person[]
  /** The button takes parts that have a button of their own too, so it says how much it takes; else two buttons look the same. */
  whole?: 'page' | 'all'
}

/** The part goes into the one button at the foot of the page (src/shared/shelf/). */
export const AskAi = (p: Props) => <AskNew {...p} />

