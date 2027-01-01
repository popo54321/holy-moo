// One dream: what each book says it means, its numbers and what to do about it.
import { pick, useLang } from '../../i18n/lang.ts'
import { useBoth, useWords } from '../../core/text/t.ts'
import { THAI_UNDO, SANOOK_UNDO } from '../../sections/dreams/after.ts'
import { DREAM_CHOICES } from '../../sections/dreams/choices/index.ts'
import { COUNTRY_READINGS } from '../../sections/dreams/countries.ts'
import type { Dream, DreamNote } from '../../sections/dreams/types.ts'
import { Part, ShelfDetail, SourceLink, Sources } from '../../shared/entries/Shelf.tsx'
import { allSources, flagged, sortBooks, type DreamBook } from './books.tsx'
import { OwnLines } from './OwnLines.tsx'
import { WhatHappened } from './WhatHappened.tsx'
import { SharePicture } from '../../shared/picture/SharePicture.tsx'
import { DREAMS_WORLD } from '../../sections/world.ts'
import { useFollowed } from '../../shared/lens/customs.ts'
import { isMine, lensCulture, useLens } from '../../shared/lens/lens.ts'
import { useWorld } from '../../shared/lens/useWorld.ts'
import { DREAMS_WORDS } from './words.ts'
import { DreamAgain } from './DreamAgain.tsx'
import { SHELF_NEW_WORDS } from '../../shared/shelf/words.ts'
import { ownBook } from './dreamBits.ts'

export function DreamDetail({ d, back, onBack, onDiary, onOpenDiary, onAfter }: { d: Dream; back?: string; onBack: () => void; onDiary: () => void; onOpenDiary: () => void; onAfter: () => void }) {
  const [lang] = useLang()
  const w = useWords(DREAMS_WORDS)
  const t = useBoth()
  const other = lang === 'th' ? d.names.en : d.names.th
  const nw = useWords(SHELF_NEW_WORDS).dreams
  const only = lensCulture(useLens().lens)
  const mineSays = ownBook(d, only)?.says
  const share = (line: string) => <SharePicture key={d.id} name={`holy-moo-dream-${d.id}`} card={() => ({ over: w.cardOver, title: `${d.icon} ${t(d.names)}`, lines: [line] })} />
  /** Under the one book that answers: what stands under the summary for everybody else. */
  const underOwn = (id: string) => mineSays && id === only && <><p className="small muted">{w.beliefNote}</p>{share(t(mineSays))}</>
  /** Books with nothing on this dream: named in one line, with no card of their own. */
  const missing = (['thai', 'chinese', 'western'] as const).filter((c) => !d[c])
  const local = d.names.local?.map((n) => n.text) ?? []
  const choices = DREAM_CHOICES[d.id]?.choices
  const undo = THAI_UNDO[d.id]
  const books: DreamBook[] = []
  if (d.thai)
    books.push({ id: 'thai', key: 'thai', node: (
      <Part title={flagged('thai', w.thai)}>
        <p>{t(d.thai.says)}</p>
        {d.thai.numbers.length > 0 && (
          <div className="dream-numbers">
            <h4>{w.luckyNumbers}</h4>
            {d.thai.numbers.map((n) => (
              <p key={n.from.en + n.digits.join()} className="dream-number-row">
                <span className="dream-digits">
                  {n.digits.map((x) => (
                    <span key={x} className="dream-digit">
                      {x}
                    </span>
                  ))}
                </span>
                <span className="small muted">
                  {w.from} {t(n.from)}
                </span>
              </p>
            ))}
            <p className="small muted">{w.numbersNote}</p>
          </div>
        )}
        {underOwn('thai')}
      </Part>
    ) })
  if (d.chinese)
    books.push({ id: 'chinese', key: 'chinese', node: (
      <Part title={flagged('chinese', w.chinese)}>
        <p>{t(d.chinese.says)}</p>
        <OwnLines lines={d.chinese.lines} />
        {underOwn('chinese')}
      </Part>
    ) })
  if (d.western) books.push({ id: 'western', key: 'western', node: <Part title={flagged('western', w.western)}><p>{t(d.western.says)}</p>{underOwn('western')}</Part> })
  // What the rest of the world says of it comes once the page has drawn (J100).
  const world = useWorld(DREAMS_WORLD)
  const more = world.readings.filter((r) => r.dream === d.id)
  const own = world.dreams.find((x) => x.id === d.id)?.readings ?? []
  const shared = world.shared.find((x) => x.dream === d.id)
  useFollowed()
  /** The rest of the world's pages stay in the fold with its readings; those of a people chosen or followed join the dream's own. */
  const away = [...new Set([...more.filter((r) => !isMine(r.tradition)), ...(shared ? [shared] : [])].flatMap((r) => r.sources))]
  for (const c of [...(COUNTRY_READINGS[d.id] ?? []), ...own, ...more]) {
    const where = c.where && <span className="small muted">{t(c.where)}</span>
    books.push({
      id: c.tradition,
      key: c.tradition,
      node: <Part title={flagged(c.tradition, w.countries[c.tradition])}>{where}<p>{t(c.says)}</p></Part>,
      line: more.includes(c as (typeof more)[number]) || own.includes(c) ? <><strong>{w.countries[c.tradition]}</strong> {where}<p>{t(c.says)}</p></> : undefined,
    })
  }
  const readings = sortBooks(books, lang, (mineSays || shared) && <>{mineSays && <Part title={nw.allBooks}><p>{t(d.calm)}</p></Part>}{shared && <p className="dream-shared">{t(shared.says)}</p>}</>, away.length > 0 && <Sources sources={away} />)
  return (
    <ShelfDetail stacked title={`${d.icon} ${t(d.names)}`} sub={`${w.themes[d.theme]} · ${[other, ...local].join(' · ')}`} back={back} onBack={onBack} ask>
      {!mineSays && (
        <Part title={w.inPlainWords}>
          <p>{t(d.calm)}</p>
          <p className="small muted">{w.beliefNote}</p>
          {share(t(d.calm))}
        </Part>
      )}
      {mineSays && readings}
      {choices && <WhatHappened key={d.id} choices={choices} />}
      <DreamAgain id={d.id} onWrite={onDiary} onOpen={onOpenDiary} />
      {!mineSays && readings}
      {missing.length > 0 && <p className="small muted">{w.notInBook(missing.map((c) => w[c]).join(' · '))}</p>}
      <Part title={w.nextTitle}>
        {undo && (
          <>
            <p>{w.undo} {t(undo)}</p>
            <p className="small muted">
              {w.from} <SourceLink source={SANOOK_UNDO} />
            </p>
          </>
        )}
        <div className="btn-row">
          <button type="button" className="btn secondary" onClick={onDiary}>📔 {w.after.write}</button>
          <button type="button" className="btn secondary" onClick={onAfter}>🌤️ {w.after.title}</button>
        </div>
      </Part>
      <Sources sources={allSources(d, more.filter((r) => isMine(r.tradition)))} />
    </ShelfDetail>
  )
}

/** A note of the rest of the world, with the pages it comes from. */
export function Note({ note }: { note: DreamNote }) {
  const [lang] = useLang()
  const w = useWords(DREAMS_WORDS)
  return (
    <>
      <p>{note.place === 'timing' && <strong>{pick(note.title, lang)}: </strong>}{pick(note.says, lang)}</p>
      <p className="small muted">
        {w.from}{' '}
        {note.sources.map((s, i) => <span key={s.title}>{i > 0 && ' · '}<SourceLink source={s} /></span>)}
      </p>
    </>
  )
}
