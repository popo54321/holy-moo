// The colours of one day (prototype). Clothes go by the day they are worn, so the front line gives the day's
// own colours, without any the person should skip. Their birth-day colours are for things they keep.
import type { ArtId } from '../../arts/ids.ts'
import { tr, type Lang, type Tr } from '../../i18n/lang.ts'
import { dayLuck, personLuck } from '../../lucky/forPerson.ts'
import type { ArtLuck, LuckRow, Swatch } from '../../lucky/lucky.ts'
import type { DayAnswer } from '../../pages/today/dayAnswer.ts'

export interface DayColours {
  art: ArtId
  /** False: the art has no colours for single days, so these are the person's own for life. */
  daily: boolean
  wear: { colour: Swatch; use: Tr | null }[]
  avoid: Swatch[]
  /** Why those are to be skipped. */
  avoidWhy: Tr | null
  /** Everything the art says of the day's colours, for the table. */
  all: ArtLuck
}

/** The matters of the front line, in the table's own words: work, money, and love or family. */
const FRONT = ['Work and authority', 'Money and charm', 'Family and partner']

const shadesOf = (c: Swatch, lang: Lang): string[] => (c.shades ? tr(c.shades, lang).split(lang === 'th' ? ' ' : ', ') : [])
/** "ส้ม ทอง", "orange, gold": the colour with the shades that count as it, but for those in `out`. */
export const colourName = (c: Swatch, lang: Lang, out: readonly Swatch[] = []): string => {
  const gone = out.flatMap((x) => [tr(x.name, lang), ...shadesOf(x, lang)])
  return [tr(c.name, lang), ...shadesOf(c, lang).filter((s) => !gone.includes(s))].join(lang === 'th' ? ' ' : ', ')
}

const lastAvoid = (l: ArtLuck): LuckRow | undefined => l.rows.filter((r) => r.avoid && r.colours.length).at(-1)

/** The colours of the answer's day by the first of `arts` that has any for a day, else for life. */
export function dayColours({ ctx }: Pick<DayAnswer, 'ctx'>, arts: readonly ArtId[]): DayColours | null {
  const { date, weekday, person } = ctx
  for (const life of [false, true])
    for (const art of arts) {
      const all = life ? person && personLuck(person.chart, [art])[0] : dayLuck(date, weekday, person, [art])[0]
      if (!all) continue
      const rows = all.table?.rows.filter((r) => !r.avoid && !r.skipDay && FRONT.includes(r.occasion.en))
      const bad = lastAvoid(all)
      const wear = rows?.length
        ? FRONT.flatMap((f) => rows.filter((r) => r.occasion.en === f)).map((r) => ({ colour: r.day, use: r.occasion }))
        : all.rows.filter((r) => !r.avoid && r.colours.length).slice(0, 1).flatMap((r) => r.colours.map((colour) => ({ colour, use: life ? r.occasion : null })))
      return { art, daily: !life, wear, avoid: bad?.colours ?? [], avoidWhy: bad?.why ?? null, all }
    }
  return null
}

/** The colours and numbers a person keeps for life, by one art: for a wallet, a car or a phone. */
export const keepRows = ({ ctx }: Pick<DayAnswer, 'ctx'>, art: ArtId): LuckRow[] =>
  (ctx.person ? personLuck(ctx.person.chart, [art])[0]?.rows ?? [] : []).filter((r) => !r.avoid && r.colours.length).slice(0, 2)
