// The More page (prototype): a search box, then every page of the app in groups, two to a row. Home's own list of
// everything, with "read your chart the way one culture does", has moved here.
import { useState } from 'react'
import { moreTabs } from '../../app/places.ts'
import { APP_WORDS } from '../../app/words.ts'
import { useWords } from '../../core/text/t.ts'
import { tr, useLang } from '../../i18n/lang.ts'
import { CowFace } from '../../mascot/Cow.tsx'
import { SectionPicture } from '../../pages/home/pictures.tsx'
import { HOME_PAGE_WORDS } from '../../pages/home/words.ts'
import { askReading } from '../../pages/readings/handoff.ts'
import type { TabEntry, TabProps } from '../../sections/types.ts'
import { lensCultures, useLens } from '../../shared/lens/lens.ts'
import { groupInfo, groupText, type GroupId as Culture } from '../../systems/groups.ts'
import { Mark } from '../Mark.tsx'
import { answersTo, BAR_TABS, grouped, ON_TOP } from './moreGroups.ts'
import { DAY_WORDS } from './words.ts'
import '../../pages/home/home.css'
import './day.css'

export default function MoreList({ go, tabs }: TabProps) {
  const [lang] = useLang()
  const w = useWords(DAY_WORDS)
  const h = useWords(HOME_PAGE_WORDS)
  const cultures = lensCultures(useLens().lens)
  const [typed, setTyped] = useState('')
  const ids = moreTabs(tabs.map((t) => t.id))
  const byId = (id: string) => tabs.find((t) => t.id === id)
  const row = (t: TabEntry) => (
    <li key={t.id}>
      <button type="button" className="day-page-row" onClick={() => go(t.id)}>
        <span className="day-page-icon" aria-hidden="true">
          {t.icon}
        </span>
        <b>
          {tr(t.label, lang)} {t.id === ON_TOP && <Mark kind="new" />}
        </b>
        <span className="small muted">{tr(t.note, lang)}</span>
      </button>
    </li>
  )
  const list = (some: readonly string[]) => <ul className="day-pages">{some.flatMap((id) => byId(id) ?? []).map(row)}</ul>
  const all = [ON_TOP, ...grouped(ids).flatMap((g) => g.tabs), ...BAR_TABS].flatMap((id) => byId(id) ?? [])
  const hits = typed.trim() ? all.filter((t) => answersTo(t, typed)) : null
  const openCulture = (c: Culture) => {
    askReading({ culture: c })
    go('read')
  }
  return (
    <div className="more-page day-more-page">
      <h2>{useWords(APP_WORDS).more}</h2>
      <div className="day-search">
        <label>
          <span className="said-only">{w.search}</span>
          <input type="search" value={typed} placeholder={`🔍 ${w.searchEg}`} onChange={(e) => setTyped(e.target.value)} enterKeyHint="search" />
        </label>
        <Mark kind="new" />
      </div>
      <p className="small" role="status">
        {hits && (hits.length ? w.found(hits.length) : w.nothing)}
      </p>
      {hits ? (
        <ul className="day-pages">{hits.map(row)}</ul>
      ) : (
        <>
          {ids.includes(ON_TOP) && <div className="day-top">{list([ON_TOP])}</div>}
          {grouped(ids).map((g) => (
            <section key={g.id} aria-labelledby={`more-${g.id}`}>
              <h3 id={`more-${g.id}`}>
                {g.picture ? <SectionPicture id={g.picture} /> : <span className="moo-tile-picture">{<CowFace />}</span>} {w.groups[g.id]}
              </h3>
              {list(g.tabs)}
            </section>
          ))}
          <details className="day-bar-pages">
            <summary>
              <h3>
                <SectionPicture id="charts" /> {w.groups.bar} <Mark kind="moved">{w.fromHome}</Mark>
              </h3>
              <span className="small muted">{w.barNote}</span>
            </summary>
            {list(BAR_TABS)}
            {cultures.length > 1 && (
              <div className="moo-cultures">
                <p className="small">{h.byCulture}</p>
                <div className="moo-culture-row">
                  {cultures.map((id) => {
                    const { name } = groupText(groupInfo(id), lang)
                    return (
                      <button key={id} type="button" className="moo-culture" aria-label={h.cultureReadings(name)} onClick={() => openCulture(id)}>
                        {name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </details>
        </>
      )}
    </div>
  )
}
