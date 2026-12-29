// "What's on your mind?" (prototype): what people come with, and the page that answers it. Work, a business, a move
// and moving in together open the question page (src/proto/ask/).
import { useWords } from '../../core/text/t.ts'
import { HOME_PAGE_WORDS } from '../../pages/home/words.ts'
import { askQuestion, type QuestionId } from '../ask/handoff.ts'
import { Mark } from '../Mark.tsx'
import { AllGoodDays } from './AllGoodDays.tsx'
import { DAY_WORDS } from './words.ts'

type Mind = keyof (typeof DAY_WORDS)['en']['mind']
const TILES: readonly { id: Mind; icon: string; to: { tab: string } | { ask: QuestionId } }[] = [
  { id: 'job', icon: '💼', to: { ask: 'job' } },
  { id: 'business', icon: '🏪', to: { ask: 'business' } },
  { id: 'home', icon: '📦', to: { ask: 'home' } },
  { id: 'together', icon: '🔑', to: { ask: 'together' } },
  { id: 'worry', icon: '🕯️', to: { tab: 'pray' } },
  { id: 'dream', icon: '😴', to: { tab: 'dreams' } },
  { id: 'two', icon: '💞', to: { tab: 'match' } },
  { id: 'year', icon: '📈', to: { tab: 'year' } },
  { id: 'clash', icon: '🌧️', to: { tab: 'chong' } },
  { id: 'ask', icon: '🙋', to: { tab: 'ask' } },
]

export function MindTiles({ only, go }: { /** Every tile, or these. */ only?: readonly Mind[]; go: (tab: string) => void }) {
  const w = useWords(DAY_WORDS)
  return (
    <div>
      {TILES.filter((t) => !only || only.includes(t.id)).map(({ id, icon, to }) => (
        <button
          key={id}
          type="button"
          className="day-mind"
          onClick={() => {
            // "Something else" opens the whole list of questions, whatever was open last.
            if (id === 'ask') askQuestion('any')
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
  )
}

export default function OnYourMind({ go }: { go: (tab: string) => void }) {
  const h = useWords(HOME_PAGE_WORDS)
  return (
    <section className="day-minds">
      <h2 className="moo-h">
        {h.needTitle} <Mark kind="new" />
      </h2>
      <MindTiles only={['job', 'business', 'home', 'together']} go={go} />
      <AllGoodDays go={go} />
      <MindTiles only={['worry', 'dream', 'two', 'year', 'clash', 'ask']} go={go} />
    </section>
  )
}
