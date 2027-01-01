// The list of homes, which the feng shui reading and the Lucky home page both show.
import { useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { solarYearMonth } from '../../core/luoshu/index.ts'
import { periodOfYear } from './flyingstars.ts'
import { newHomeId, type Home } from './home.ts'
import { pick } from '../../i18n/lang.ts'
import './flyingstars.css'
import { FLYINGSTARS_VIEW_WORDS as W } from './viewWords.ts'
import { HomeChart } from './HomeChart.tsx'
import { HomeForm } from './HomeForm.tsx'
import { useMyHomes } from './useMyHomes.ts'

/** The list of homes, the form for one and the reading of the one that is open. The Lucky home page shows it too. */
export function HomesSection({ chart: base }: { chart: ChartResult }) {
  const [today] = useState(() => new Date())
  const { kua, others, homes, setHomes } = useMyHomes(base)
  const [editing, setEditing] = useState<Home | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const open = homes.find((h) => h.id === openId) ?? homes[0]
  return (
    <section className="card fs-homes">
      <h3>{pick(W).yourHomes}</h3>
      <p className="small muted">{pick(W).saveThePlacesYou}</p>
      <div className="fs-home-tabs">
        {homes.map((h) => (
          <button key={h.id} className={`person-chip${open?.id === h.id ? ' active' : ''}`} onClick={() => setOpenId(h.id)}>
            {h.name}
          </button>
        ))}
        <button className="person-chip" onClick={() => setEditing({ id: newHomeId(), name: homes.length ? pick(W).office : pick(W).home, facing: 180, period: periodOfYear(solarYearMonth(today.getTime()).year) })}>
          + {pick(W).addAHome}
        </button>
      </div>
      {editing && (
        <HomeForm
          key={editing.id}
          home={editing}
          fresh={!homes.some((x) => x.id === editing.id)}
          onCancel={() => setEditing(null)}
          onSave={(h) => {
            const exists = homes.some((x) => x.id === h.id)
            setHomes(exists ? homes.map((x) => (x.id === h.id ? h : x)) : [...homes, h])
            setOpenId(h.id)
            setEditing(null)
          }}
        />
      )}
      {open && !editing && (
        <HomeChart
          key={open.id}
          home={open}
          kua={kua}
          today={today}
          onEdit={() => setEditing(open)}
          others={others}
          onHome={(h) => setHomes(homes.map((x) => (x.id === h.id ? h : x)))}
          onDelete={() => {
            if (!confirm(pick(W).removeConfirm(open.name))) return
            setHomes(homes.filter((h) => h.id !== open.id))
            setOpenId(null)
          }}
        />
      )}
    </section>
  )
}
