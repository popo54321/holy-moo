// "What's on your mind?" (prototype): what people come with, and the page that answers it. Work, a business, a move
// and moving in together open the question page (src/proto/ask/).
import { useWords } from '../../core/text/t.ts'
import { HOME_PAGE_WORDS } from '../../pages/home/words.ts'
import { askQuestion, type QuestionId } from '../ask/handoff.ts'
import { Mark } from '../Mark.tsx'
import { DAY_WORDS } from './words.ts'

type Mind = keyof (typeof DAY_WORDS)['en']['mind']
const TILES: readonly { id: Mind; icon: string; to: { tab: string } | { ask: QuestionId } }[] = [
  { id: 'job', icon: '💼', to: { ask: 'job' } },
  { id: 'business', icon: '🏪', to: { ask: 'business' } },
  { id: 'home', icon: '📦', to: { ask: 'home' } },
  { id: 'together', icon: '🔑', to: { ask: 'together' } },
  { id: 'bigday', icon: '💍', to: { ask: 'bigday' } },
  { id: 'worry', icon: '🕯️', to: { tab: 'pray' } },
  { id: 'dream', icon: '😴', to: { tab: 'dreams' } },
  { id: 'two', icon: '💞', to: { tab: 'match' } },
  { id: 'year', icon: '📈', to: { tab: 'year' } },
  { id: 'clash', icon: '🌧️', to: { tab: 'chong' } },
]

export default function OnYourMind({ go }: { go: (tab: string) => void }) {
  const w = useWords(DAY_WORDS)
  const h = useWords(HOME_PAGE_WORDS)
  return (
    <section className="day-minds">
      <h2 className="moo-h">
        {h.needTitle} <Mark kind="new" />
      </h2>
      <div>
        {TILES.map(({ id, icon, to }) => (
          <button
            key={id}
            type="button"
            className="day-mind"
            onClick={() => {
              if ('ask' in to) askQuestion(to.ask)
              const tab = 'ask' in to ? 'ask' : to.tab
              go(tab)
            }}
          >
            <span className="day-mind-icon" aria-hidden="true">
              {icon}
            </span>
            <strong>{w.mind[id].label}</strong>
            <span className="small muted">{w.mind[id].note}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
