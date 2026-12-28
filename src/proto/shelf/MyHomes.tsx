// The homes list on the Lucky home page itself, so that "My homes" is one tap from "Add a home". It is the feng shui
// art's own list (arts/flyingstars), and what is saved is the same in both places.
import { useWords } from '../../core/text/t.ts'
import { HomesSection } from '../../arts/flyingstars/FlyingStarsView.tsx'
import { usePersonChart } from '../../people/usePerson.ts'
import { SHELF_NEW_WORDS } from './words.ts'

export default function MyHomes() {
  const w = useWords(SHELF_NEW_WORDS).house
  const { chart } = usePersonChart()
  if (!chart) return null
  return (
    <>
      <HomesSection chart={chart} />
      <p className="small muted">{w.twoWays}</p>
    </>
  )
}
