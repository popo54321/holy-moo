// The months the person's year ahead asks to slow down in, for the matter a day is looked for. Tester Ploy met "February:
// take care" on one page and "4 February: very good" on another with nothing to join them: a good day can fall in a slow month.
import { useMemo } from 'react'
import type { ArtId } from '../../arts/ids.ts'
import { ARTS } from '../../arts/registry.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { Purpose } from '../../calendar/purposes.ts'
import { purposeTopics } from '../../core/agree/index.ts'
import { pad2, ymdOf } from '../../core/time/index.ts'
import type { Lang } from '../../i18n/lang.ts'
import { useInSteps } from '../../core/ui/useInSteps.ts'
import { yearAheadInSteps } from '../../yearahead/yearAhead.ts'

export function useSlow(person: GdPerson | null, art: ArtId | null, purpose: Purpose, from: string, span: number, lang: Lang): ReadonlySet<string> | undefined {
  const work = useMemo(() => {
    const start = ymdOf(from)
    if (!person || !art || !ARTS[art].yearAhead?.month || !start.year || !start.month) return null
    return function* (): Generator<void, ReadonlySet<string>> {
      const ya = yield* yearAheadInSteps(person, { year: start.year, month: start.month }, Math.ceil(span / 28) + 1, lang, null, [art])
      const [topic] = purposeTopics(purpose)
      return new Set(
        ya.months.flatMap((m) => {
          const a = m.arts.find((x) => x.art === art)
          const score = topic && a?.topics?.[topic]
          return (score != null ? score < 0 : a?.tone === 'hard') ? [`${m.year}-${pad2(m.month)}`] : []
        }),
      )
    }
  }, [person, art, purpose, from, span, lang])
  return useInSteps(work)
}
