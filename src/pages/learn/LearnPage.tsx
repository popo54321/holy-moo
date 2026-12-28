// The About the arts page: one long article per art, with buttons to switch between them.
import { useEffect, useState } from 'react'
import '../../people/people.css'
import './learn.css'
import { articlesFor } from '../../learn/articles/index.ts'
import { useLang, type Lang, pick } from '../../i18n/lang.ts'
import type { Article, ArticleId } from '../../learn/types.ts'
import { ORDER } from '../../arts/base.ts'
import { KEYS, read, write } from '../../core/store/index.ts'
import { LEARN_PAGE_WORDS as W } from './words.ts'
import { mapText } from '../../i18n/thatDay.ts'
import { writtenYears } from '../../i18n/yearText.ts'
import { goTo } from '../../core/ui/goTo.ts'
import { Chips } from '../../shared/answer/Chips.tsx'
import { Native } from '../../shared/Native.tsx'
import { termLang } from '../../i18n/termLang.ts'
import { Fold } from '../../shared/answer/Fold.tsx'
import { useLens } from '../../shared/lens/lens.ts'
import { useMain } from '../../proto/main.ts'
import { Mark } from '../../proto/Mark.tsx'
import { isNew } from '../../proto/proto.ts'
import { SHELF_NEW_WORDS } from '../../proto/shelf/words.ts'

function savedChoice(): ArticleId {
  const v = read(KEYS.learn)
  const all = articlesFor('en')
  return all.find((a) => a.id === v)?.id ?? all[0].id
}

const anchor = (a: Article, k: number) => `learn-${a.id}-${k}`

/** The paragraphs and the list of one part of an article. */
function SectionBody({ s, lang }: { s: Article['sections'][number]; lang: Lang }) {
  return (
    <>
      {s.paras.map((p, j) => (
        <p key={j}>{p}</p>
      ))}
      {s.list && (
        <ul>
          {s.list.map((x, j) =>
            typeof x === 'string' ? (
              <li key={j}>{x}</li>
            ) : (
              <li key={j}>
                <span className="learn-lead">
                  <b>{x.lead}</b>
                  {x.term ? <span className="small muted learn-term" lang={termLang(x.term, lang)}> {x.term}</span> : null}
                </span>
                {x.text}
              </li>
            ),
          )}
        </ul>
      )}
    </>
  )
}

function Terms({ a, lang }: { a: Article; lang: Lang }) {
  return (
    <dl className="learn-terms">
      {a.terms.map((t) => (
        <div key={t.term}>
          <dt>
            {t.plain} <span className="small muted learn-term" lang={termLang(t.term, lang)}>{t.term}</span>
          </dt>
          <dd>{t.meaning}</dd>
        </div>
      ))}
    </dl>
  )
}

const FurtherReading = ({ a }: { a: Article }) => (
  <ul>
    {a.sources.map((s) => (
      <li key={s}>{s}</li>
    ))}
  </ul>
)

/** The new version: every part of the article under its own heading, the first one open. The headings are the contents list. */
function FoldedArticle({ a, lang }: { a: Article; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <article className="learn-article learn-folded">
      <header className="card learn-head">
        <h2>
          {a.name} <Native of={a.native} name={a.name} className="learn-native" />
        </h2>
        <p>{a.summary}</p>
      </header>
      {a.sections.map((s, k) => (
        <Fold key={k} id={anchor(a, k)} title={s.heading} note={s.term && <span lang={termLang(s.term, lang)}>{s.term}</span>} startOpen={k === 0} eager className="learn-section">
          <SectionBody s={s} lang={lang} />
        </Fold>
      ))}
      {a.terms.length > 0 && (
        <Fold id={anchor(a, -1)} title={`${w.wordsToKnow} (${a.terms.length})`} eager className="learn-section">
          <Terms a={a} lang={lang} />
        </Fold>
      )}
      {a.sources.length > 0 && (
        <Fold id={anchor(a, -2)} title={`${w.furtherReading} (${a.sources.length})`} eager className="learn-section">
          <FurtherReading a={a} />
        </Fold>
      )}
    </article>
  )
}

function ArticleView({ a, lang }: { a: Article; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <article className="learn-article">
      <header className="card learn-head">
        <h2>
          {a.name} <Native of={a.native} name={a.name} className="learn-native" />
        </h2>
        <p>{a.summary}</p>
        <nav aria-label={w.sections} className="learn-toc">
          <b className="small">{w.onThisPage}</b>
          <ol>
            {a.sections.map((s, k) => (
              <li key={k}>
                <button className="link" onClick={() => goTo(anchor(a, k))}>
                  {s.heading}
                </button>
              </li>
            ))}
            {a.terms.length > 0 && (
              <li>
                <button className="link" onClick={() => goTo(anchor(a, -1))}>
                  {w.wordsToKnow}
                </button>
              </li>
            )}
            {a.sources.length > 0 && (
              <li>
                <button className="link" onClick={() => goTo(anchor(a, -2))}>
                  {w.furtherReading}
                </button>
              </li>
            )}
          </ol>
        </nav>
      </header>

      {a.sections.map((s, k) => (
        <section key={k} id={anchor(a, k)} className="card learn-section">
          <h3>
            {s.heading}
            {s.term ? <span className="small muted learn-term learn-head-term" lang={termLang(s.term, lang)}>{s.term}</span> : null}
          </h3>
          <SectionBody s={s} lang={lang} />
        </section>
      ))}

      {a.terms.length > 0 && (
        <section id={anchor(a, -1)} className="card learn-section">
          <h3>{w.wordsToKnow}</h3>
          <Terms a={a} lang={lang} />
        </section>
      )}

      {a.sources.length > 0 && (
        <section id={anchor(a, -2)} className="card learn-section">
          <h3>{w.furtherReading}</h3>
          <FurtherReading a={a} />
        </section>
      )}
    </article>
  )
}

/** The article picked in this visit: until one is, the new version opens on the main tradition's. */
let visited: ArticleId | null = null

function LearnNew() {
  const [lang] = useLang()
  const w = pick(W, lang)
  const nw = pick(SHELF_NEW_WORDS, lang)
  const main = useMain()
  const { arts } = useLens()
  const list = mapText(articlesFor(lang), (s) => writtenYears(s, lang))
  const [picked, setPicked] = useState(visited)
  const [every, setEvery] = useState(false)
  const own = main.artOf(ORDER.articles)
  const a = list.find((x) => x.id === (picked ?? own)) ?? list[0]
  useEffect(() => {
    write(KEYS.learn, a.id)
  }, [a.id])
  const choose = (next: ArticleId) => {
    visited = next
    setPicked(next)
    window.scrollTo({ top: 0 })
  }
  // The main one, then the others chosen; the rest behind one button.
  const isMine = (id: ArticleId) => id !== 'combine' && arts.includes(id)
  const mine = list.filter((x) => isMine(x.id) || x.id === a.id).sort((x, y) => Number(y.id === own) - Number(x.id === own))
  const first = mine.length > 6 ? [...new Set([...mine.slice(0, 5), a])] : mine
  const shown = every || list.length - first.length < 2 ? [...first, ...list.filter((x) => !first.includes(x))] : first
  const next = list[(list.indexOf(a) + 1) % list.length]
  return (
    <div className="learn-page">
      <h2 className="learn-title">{w.aboutTheArts}</h2>
      <p className="small muted">{w.whereEachArtComes}</p>
      <div className="system-pills learn-pills" role="group" aria-label={w.arts}>
        <Chips options={shown.map((x) => ({ id: x.id, label: x.name }))} value={a.id} onChange={choose} />
        {list.length > first.length + 1 && (
          <button type="button" className="link learn-more" aria-expanded={every} onClick={() => setEvery(!every)}>
            {every ? nw.fewer : nw.more(list.length - first.length)}
          </button>
        )}
      </div>
      {a.id === own && !picked && (
        <p className="small muted learn-main">
          {nw.learn.main} <Mark kind="new" />
        </p>
      )}
      <FoldedArticle key={a.id} a={a} lang={lang} />
      <div className="learn-next">
        <button className="person-chip" onClick={() => choose(next.id)}>
          {w.next} {next.name} →
        </button>
      </div>
    </div>
  )
}

export default function LearnPage() {
  return isNew() ? <LearnNew /> : <LearnToday />
}

function LearnToday() {
  const [lang] = useLang()
  const w = pick(W, lang)
  const list = mapText(articlesFor(lang), (s) => writtenYears(s, lang))
  const [id, setId] = useState<ArticleId>(savedChoice)
  const a = list.find((x) => x.id === id) ?? list[0]
  useEffect(() => {
    write(KEYS.learn, a.id)
  }, [a.id])
  const choose = (next: ArticleId) => {
    setId(next)
    window.scrollTo({ top: 0 })
  }
  return (
    <div className="learn-page">
      <h2 className="learn-title">{w.aboutTheArts}</h2>
      <p className="muted">
        {w.whereEachArtComes}
      </p>
      <div className="system-pills learn-pills" role="group" aria-label={w.arts}>
        <Chips options={list.map((x) => ({ id: x.id, label: x.name }))} value={a.id} onChange={choose} />
      </div>
      <ArticleView key={a.id} a={a} lang={lang} />
      <div className="learn-next">
        {(() => {
          const k = list.indexOf(a)
          const next = list[(k + 1) % list.length]
          return (
            <button className="person-chip" onClick={() => choose(next.id)}>
              {w.next} {next.name} →
            </button>
          )
        })()}
      </div>
    </div>
  )
}
