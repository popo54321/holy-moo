// The same dream more than once (Somsri dreamt of a snake three times and the app said nothing): how often it is in
// the diary, or a way to start counting. The diary already knows the dream from what was written.
import { useWords } from '../../core/text/t.ts'
import { useLang } from '../../i18n/lang.ts'
import { diaryOf, useDiary } from '../../people/dreamDiary.ts'
import { activePerson, usePeople } from '../../people/people.ts'
import { diaryDate } from '../../pages/dreams/diaryDate.ts'
import { Mark } from '../Mark.tsx'
import { SHELF_NEW_WORDS } from './words.ts'

/** `onWrite` starts an entry with this dream in it; `onOpen` opens the diary. */
export function DreamAgain({ id, onWrite, onOpen }: { id: string; onWrite: () => void; onOpen: () => void }) {
  const [lang] = useLang()
  const w = useWords(SHELF_NEW_WORDS).dreams
  const dates = diaryOf(activePerson(usePeople()).id, useDiary())
    .filter((e) => e.dreams.includes(id))
    .map((e) => e.date)
    .sort()
  const many = dates.length > 1
  return (
    <p className="dream-again card" data-no-ask>
      {many ? <strong>{w.inDiary(dates.length, diaryDate(dates.at(-1)!, lang))}</strong> : <strong>{w.again}</strong>} <Mark kind="new" />
      {!many && <span className="small">{w.againNote}</span>}
      <button type="button" className="link" onClick={many ? onOpen : onWrite}>
        📔 {many ? w.openDiary : w.write}
      </button>
    </p>
  )
}
