// "What the others say": under the main tradition's answer, one row for every other tradition chosen. It counts
// them, says in the open when one says the opposite and what to do about it, and opens to each one's own words.
import { useState, type ReactNode } from 'react'
import type { ArtId, CultureId } from '../arts/ids.ts'
import { pick, useLang, type Lang } from '../i18n/lang.ts'
import { longDate } from '../i18n/dates.ts'
import { EVERYTHING, isWide, lensCultures, setLens, toggled, useLens } from '../shared/lens/lens.ts'
import { cultureName } from '../shared/lens/lensLabel.ts'
import { LENS_WORDS } from '../shared/lens/words.ts'
import { groupOfArt } from '../systems/groups.ts'
import { mainArtOf, useMain } from './main.ts'
import { Mark } from './Mark.tsx'
import './proto.css'

export type Stand = 'good' | 'mid' | 'avoid'
/** One art's answer to the page's question. `stand` null: it gives no mark. */
export interface Say {
  art: ArtId
  /** The art's own name on this page. */
  name: string
  stand: Stand | null
  /** Its mark in a word: "ดี". */
  word?: string
  /** What it says, in a line. */
  line?: ReactNode
}
/** What the answer is about: it changes the line that says what to do. */
export type About = 'today' | 'day' | 'month' | 'year' | 'match'

const WORDS = {
  en: {
    title: 'What the others say',
    titleArts: 'What its other arts say',
    good: (n: number) => `${n} good`,
    mid: (n: number) => `${n} in between`,
    avoid: (n: number) => `${n} take care`,
    none: 'no mark',
    says: { good: { today: 'calls today good', day: 'calls that day good', month: 'calls this month good', year: 'calls the year good' }, avoid: { today: 'says to take care today', day: 'says to take care that day', month: 'says to take care this month', year: 'says to take care this year' } } as Record<'good' | 'avoid', Record<Exclude<About, 'match'>, string>>,
    one: (c: string, says: string, main: string) => `${c} sees it differently and ${says}. If you’re torn, go with ${main}, your main one.`,
    many: (n: number, main: string) => `${n} others see it differently. If you’re torn, go with ${main}, your main one.`,
    matchOne: (c: string) => `${c} gives a very different score, because each tradition looks at different things. Tap to see why.`,
    matchMany: (n: number) => `${n} others give a very different score, because each tradition looks at different things. Tap to see why.`,
    agree: 'Find a day they agree on',
    agreeOn: (d: string) => `The next day none of them is against is ${d}.`,
    agreeNone: 'There is no such day in the next 60 days.',
    looking: 'Looking…',
    ask: 'See what another tradition says',
    askHow: 'Pick one to add it. Your main one still answers first.',
    close: 'Not now',
  },
  th: {
    title: 'ตำราอื่นว่ายังไง',
    titleArts: 'ศาสตร์อื่นของตำรานี้ว่ายังไง',
    good: (n: number) => `${n} ว่าดี`,
    mid: (n: number) => `${n} กลางๆ`,
    avoid: (n: number) => `${n} ต้องระวัง`,
    none: 'ไม่ได้ให้ผลดีหรือไม่ดี',
    says: { good: { today: 'ว่าวันนี้ดี', day: 'ว่าวันนั้นดี', month: 'ว่าเดือนนี้ดี', year: 'ว่าปีนี้ดี' }, avoid: { today: 'ว่าวันนี้ต้องระวัง', day: 'ว่าวันนั้นต้องระวัง', month: 'ว่าเดือนนี้ต้องระวัง', year: 'ว่าปีนี้ต้องระวัง' } } as Record<'good' | 'avoid', Record<Exclude<About, 'match'>, string>>,
    one: (c: string, says: string, main: string) => `ตำรา${c}เห็นต่าง ${says} ถ้าลังเล ให้ยึดตำรา${main}ที่เป็นตำราหลักของคุณ`,
    many: (n: number, main: string) => `อีก ${n} ตำราเห็นต่าง ถ้าลังเล ให้ยึดตำรา${main}ที่เป็นตำราหลักของคุณ`,
    matchOne: (c: string) => `ตำรา${c}ให้คะแนนต่างไปมาก เพราะแต่ละตำราดูคนละเรื่องกัน กดดูเหตุผลได้`,
    matchMany: (n: number) => `อีก ${n} ตำราให้คะแนนต่างไปมาก เพราะแต่ละตำราดูคนละเรื่องกัน กดดูเหตุผลได้`,
    agree: 'หาวันที่เห็นตรงกัน',
    agreeOn: (d: string) => `วันถัดไปที่ไม่มีตำราไหนค้านคือ${d}`,
    agreeNone: 'ใน 60 วันข้างหน้าไม่มีวันแบบนั้น',
    looking: 'กำลังหา…',
    ask: 'ลองดูว่าตำราอื่นว่ายังไง',
    askHow: 'เลือกตำราที่อยากเพิ่ม ตำราหลักยังตอบก่อนเหมือนเดิม',
    close: 'ไว้ก่อน',
  },
}

/** With one tradition chosen: a way to add another, where it is useful. */
export function AddTradition({ lang }: { lang: Lang }) {
  const w = pick(WORDS, lang)
  const lw = pick(LENS_WORDS, lang)
  const lens = useLens()
  const [open, setOpen] = useState(false)
  if (isWide(lens.lens)) return null
  const mine = lensCultures(lens.lens)
  if (!open)
    return (
      <button type="button" className="link proto-add" data-no-ask onClick={() => setOpen(true)}>
        {w.ask} <Mark kind="new" />
      </button>
    )
  return (
    <div className="proto-add-box" data-no-ask>
      <p className="small">{w.askHow}</p>
      <div className="lens-chips">
        {lensCultures(EVERYTHING)
          .filter((c) => !mine.includes(c))
          .map((c) => (
            <button key={c} type="button" className="person-chip" title={lw.cultureTells[c]} onClick={() => setLens(toggled(lens.lens, `culture:${c}`))}>
              {cultureName(c, lang)}
            </button>
          ))}
        <button type="button" className="link" onClick={() => setOpen(false)}>
          {w.close}
        </button>
      </div>
    </div>
  )
}

/**
 * `says`: every art's answer, the main one's too. `agreeDay` works out the next day no tradition is against
 * (its iso date, or null); leave it out where the question has no day. `children`: today's own list, drawn in the
 * fold in place of the plain one.
 */
export function Others({ says, about, agreeDay, children }: { says: readonly Say[]; about: About; agreeDay?: () => string | null; children?: ReactNode }) {
  const [lang] = useLang()
  const w = pick(WORDS, lang)
  const main = useMain()
  const [found, setFound] = useState<{ iso: string | null } | 'looking' | null>(null)
  const mainArt = mainArtOf(says.map((s) => s.art), main.culture)
  const mainStand = says.find((s) => s.art === mainArt)?.stand ?? null
  const cultures = [...new Set(says.map((s) => groupOfArt(s.art)))].filter((c) => c !== main.culture)
  const rest = says.filter((s) => s.art !== mainArt)
  if (!rest.length) return <AddTradition lang={lang} />
  /** Each tradition once, by its own main art here. */
  const speaks = (c: CultureId) => says.find((s) => s.art === mainArtOf(says.map((x) => x.art), c))
  const counted = cultures.map(speaks).filter((s): s is Say => !!s?.stand)
  const n = (x: Stand) => counted.filter((s) => s.stand === x).length
  const parts = [n('good') && w.good(n('good')), n('mid') && w.mid(n('mid')), n('avoid') && w.avoid(n('avoid'))].filter(Boolean)
  const against = counted.filter((s) => (mainStand === 'good' && s.stand === 'avoid') || (mainStand === 'avoid' && s.stand === 'good'))
  const line = !against.length
    ? null
    : about === 'match'
      ? against.length === 1
        ? w.matchOne(cultureName(groupOfArt(against[0].art), lang))
        : w.matchMany(against.length)
      : against.length === 1
        ? w.one(cultureName(groupOfArt(against[0].art), lang), w.says[against[0].stand as 'good' | 'avoid'][about], main.name)
        : w.many(against.length, main.name)
  const look = () => {
    setFound('looking')
    // After the word is on screen: the search can take a second.
    setTimeout(() => setFound({ iso: agreeDay!() }), 30)
  }
  return (
    <div className="proto-others">
      {line && <p className="proto-differ">{line}</p>}
      {line && agreeDay && (
        <p className="small" data-no-ask role="status">
          {found === null ? (
            <button type="button" className="link" onClick={look}>
              {w.agree}
            </button>
          ) : found === 'looking' ? (
            w.looking
          ) : found.iso ? (
            w.agreeOn(longDate(found.iso, lang))
          ) : (
            w.agreeNone
          )}
        </p>
      )}
      <details className="proto-others-fold" open={main.keepOpen || undefined}>
        <summary>
          <b>{cultures.length ? w.title : w.titleArts}</b> <Mark kind="new" /> {parts.length > 0 && <span className="small muted">{parts.join(' · ')}</span>}
        </summary>
        {children ?? (
          <ul>
            {[...cultures, main.culture].flatMap((c) => rest.filter((s) => groupOfArt(s.art) === c)).map((s) => (
              <li key={s.art}>
                <b>{s.name}</b> {s.word ? <span className={`proto-stand ${s.stand ?? 'none'}`}>{s.word}</span> : !s.stand && <span className="small muted">{w.none}</span>}
                {s.line && <span className="small proto-say">{s.line}</span>}
              </li>
            ))}
          </ul>
        )}
      </details>
    </div>
  )
}
