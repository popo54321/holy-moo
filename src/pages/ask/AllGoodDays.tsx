// The way into Good days, wide and filled, so it reads as the big section it opens and not as one more small question.
// Po, 29 December: "It should not be wedding but finding good day altogether ... just to make it clear this is going to
// lead to bigger section."
import { PURPOSES } from '../../calendar/purposes.ts'
import { useWords } from '../../core/text/t.ts'
import { askPlanning } from './handoff.ts'
import { MIND_WORDS } from './mindWords.ts'
import '../../shared/day.css'

export function AllGoodDays({ go }: { go: (tab: string) => void }) {
  const w = useWords(MIND_WORDS).allDays
  return (
    <button
      type="button"
      className="day-all"
      data-no-ask
      onClick={() => {
        askPlanning()
        go('gooddays')
      }}
    >
      <span className="day-all-icon" aria-hidden="true">
        ⭐
      </span>
      <span className="day-all-words">
        <strong>{w.title}</strong>
        <span className="small">{w.note(PURPOSES.length)}</span>
        <span className="day-all-chips" aria-hidden="true">
          {w.some.map((x) => (
            <span key={x}>{x}</span>
          ))}
        </span>
        <span className="day-all-go">
          {w.open} <span aria-hidden="true">›</span>
        </span>
      </span>
    </button>
  )
}
