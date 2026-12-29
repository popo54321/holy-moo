// What the answer on Good days says about a day, worked out from what the arts already said of it: a time inside the
// hours the person can use, every warning, the days to avoid with their reasons, and the reminders that depend on
// the date alone (วันพระ, a festival close by, the clash year). Nothing here changes a day's grade. No React.
import type { ArtId, CultureId } from '../../arts/ids.ts'
import { isPersonal, nameIn } from '../../calendar/gooddays/named.ts'
import type { DayResult } from '../../calendar/gooddays/finder.ts'
import { sharedHours, type PairDay, type Stretch } from '../../calendar/gooddays/pair.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import { splitTerm, textOf, withTerm } from '../../calendar/gooddays/term.ts'
import { hm, type ArtDay, type DayNote, type Grade, type TimeSlot } from '../../calendar/gooddays/types.ts'
import type { Purpose } from '../../calendar/purposes.ts'
import type { TraditionId } from '../../core/agree/index.ts'
import { todayIso, weekdayOf, ymdOf } from '../../core/time/index.ts'
import { DAYS_EN, DAYS_TH, SHORT_MONTHS_EN, SHORT_MONTHS_TH } from '../../i18n/dates.ts'
import type { Lang } from '../../i18n/lang.ts'
import { thatDay } from '../../i18n/thatDay.ts'
import { combinedSlots } from '../today/today.ts'
import { mainArtOf } from '../../shared/main/main.ts'
import type { Hours } from './goodDaysSearch.ts'

/** Words about "today" turned into words about that day, when it isn't today. */
export const about = <T,>(iso: string, x: T): T => (iso === todayIso() ? x : thatDay(x))

// ---------- The time ----------

/** How the time shown was found: the art's own best; the best inside the hours asked for; hours all alike; none inside; or no hours in this art at all. */
export type TimeKind = 'best' | 'inside' | 'alike' | 'none' | 'silent'
export interface TimeSaid {
  kind: TimeKind
  /** The hours, or the art's own line about them. */
  text?: string
  /** The art's whole sentence for a day with no hour above the rest. */
  line?: string
  /** With a best time in the night: the best by day. */
  byDay?: string
}

const RANGE = /(\d{1,2}):(\d\d)–(\d{1,2}):(\d\d)/
const rangeIn = (s: string): Stretch | null => {
  const m = RANGE.exec(s)
  if (!m) return null
  const from = Number(m[1]) * 60 + Number(m[2])
  const to = Number(m[3]) * 60 + Number(m[4])
  return { from, to: to <= from ? to + 1440 : to }
}
/** From when to when a time by itself counts as the day and not the night. */
const DAYLIGHT: Hours = { from: 300, to: 1260 }
const LEAST = 30

/** The good stretches of a day, neighbours joined, cut to the hours given; the longest two, in time order. */
function goodIn(slots: readonly TimeSlot[], h: Hours): Stretch[] {
  const runs: Stretch[] = []
  for (const s of [...slots].filter((x) => x.rating === 'good').sort((a, b) => a.from - b.from)) {
    const last = runs[runs.length - 1]
    if (last && last.to >= s.from) last.to = Math.max(last.to, s.to)
    else runs.push({ from: s.from, to: s.to })
  }
  return runs
    .map((r) => ({ from: Math.max(r.from, h.from), to: Math.min(r.to, h.to) }))
    .filter((r) => r.to - r.from >= LEAST)
    .sort((a, b) => b.to - b.from - (a.to - a.from) || a.from - b.from)
    .slice(0, 2)
    .sort((a, b) => a.from - b.from)
}
export const spell = (rs: readonly Stretch[], lang: Lang) => rs.map((r) => `${hm(r.from)}–${r.to === 1440 ? '24:00' : hm(r.to)}`).join(lang === 'th' ? ' และ ' : ' and ') + (lang === 'th' ? ' น.' : '')

/** One art's time for a day, inside the hours asked for (null: any). */
function artTime(a: ArtDay, h: Hours | null, lang: Lang): TimeSaid {
  const slots = a.slots ?? []
  const night = (text: string): Partial<TimeSaid> => {
    const r = rangeIn(text)
    if (!r || (r.from < DAYLIGHT.to && r.to > DAYLIGHT.from)) return {}
    const day = goodIn(slots, DAYLIGHT)
    return day.length ? { byDay: spell(day, lang) } : {}
  }
  if (a.best) {
    if (!h) return { kind: 'best', text: a.best, ...night(a.best) }
    // The Chinese art names two times in one line; only the ones inside the hours stay.
    const { text, term } = splitTerm(a.best)
    const parts = text.split(' · ')
    const inside = parts.filter((p) => {
      const r = rangeIn(p)
      return r && r.from >= h.from && r.to <= h.to
    })
    if (inside.length) return { kind: 'best', text: inside.length === parts.length ? withTerm(text, term) : inside.join(' · ') }
  }
  if (h || !a.anyTime) {
    const good = goodIn(slots, h ?? { from: 0, to: 1440 })
    if (good.length) return { kind: 'inside', text: spell(good, lang) }
  }
  if (a.anyTime) {
    if (!h) return { kind: 'alike', line: a.anyTime }
    const r = rangeIn(a.anyTime)
    const cut = r && { from: Math.max(r.from, h.from), to: Math.min(r.to, h.to) }
    if (cut && cut.to - cut.from >= LEAST) return { kind: 'alike', text: spell([cut], lang) }
  }
  return { kind: slots.length || a.best || a.anyTime ? 'none' : 'silent' }
}

/** The time for a day read for one person. */
function timeOf(d: DayResult, h: Hours | null, ctx: { person: GdPerson | null; purpose: Purpose; own: TraditionId | null }, lang: Lang): TimeSaid {
  if (d.arts.length === 1) return artTime(d.arts[0], h, lang)
  const slots = combinedSlots(d.arts, 'en', ctx)
  if (!slots.length) return { kind: 'silent' }
  const good = goodIn(slots, h ?? DAYLIGHT)
  return good.length ? { kind: 'inside', text: spell(good, lang) } : { kind: 'none' }
}

/** The time good for two people, as the page for two counts it: 07:00 to 21:00, cut to the hours asked for. */
function pairTime(d: PairDay, h: Hours | null, a: GdPerson, b: GdPerson, purpose: Purpose, own: TraditionId | null, lang: Lang): TimeSaid {
  const slots = (x: DayResult, person: GdPerson) => (x.arts.length === 1 ? (x.arts[0].slots ?? []) : combinedSlots(x.arts, 'en', { own, person, purpose }))
  const [sa, sb] = [slots(d.a, a), slots(d.b, b)]
  if (!sa.length || !sb.length) return { kind: 'silent' }
  const both = goodIn(
    sharedHours(sa, sb).map((s): TimeSlot => ({ ...s, rating: 'good', label: '' })),
    h ?? { from: 0, to: 1440 },
  )
  return both.length ? { kind: 'inside', text: spell(both, lang) } : { kind: 'none' }
}

// ---------- One day on the card ----------

/** A line about the day, and whose it is when it is true of one of two people. */
export interface Told {
  text: string
  who?: string
}
export interface DayPick {
  iso: string
  grade: Grade
  /** One art's own word for the day, or none: the grade's word stands. */
  art: ArtDay | null
  day: DayResult | PairDay
  why: Told[]
  warnings: Told[]
  notes: DayNote[]
  time: TimeSaid
  score: number
}

export interface Reading {
  purpose: Purpose
  own: TraditionId | null
  hours: Hours | null
  a: GdPerson | null
  b: GdPerson | null
  names: { a: string; b: string }
  lang: Lang
}

/** Indian astrology opens its reasons with the day's sunrise and calendar line, which is no reason. */
const reasonsOf = (a: ArtDay) => (a.art === 'vedic' ? a.reasons.slice(1) : a.reasons)
const warningsOf = (d: DayResult): string[] => {
  // Read together, a ban always shows; the milder warnings stay with each art's own words in the list.
  if (d.arts.length > 1) return [...new Set(d.arts.flatMap((a) => a.bans ?? []))]
  return d.arts[0].warnings
}
/** Lines of two people's days: one line where it is true of both, else with the name. */
function forTwo(a: string[], b: string[], r: Reading): Told[] {
  const name = (s: string, who: string): Told => (isPersonal(s, r.lang) ? { text: nameIn(s, who, r.lang), who } : { text: s, who })
  return [...a.filter((s) => b.includes(s) && !isPersonal(s, r.lang)).map((text) => ({ text })), ...a.filter((s) => !b.includes(s) || isPersonal(s, r.lang)).map((s) => name(s, r.names.a)), ...b.filter((s) => !a.includes(s) || isPersonal(s, r.lang)).map((s) => name(s, r.names.b))]
}

export function onePick(d: DayResult, r: Reading): DayPick {
  const solo = d.arts.length === 1 ? d.arts[0] : null
  const said = about(d.iso, {
    why: solo ? reasonsOf(solo).slice(0, 1).map((text) => ({ text })) : [],
    warnings: warningsOf(d).map((text) => ({ text })),
    notes: d.arts.flatMap((a) => a.notes ?? []),
    time: timeOf(d, r.hours, { person: r.a, purpose: r.purpose, own: r.own }, r.lang),
  })
  return { ...said, iso: d.iso, grade: d.grade, art: solo, day: d, score: d.score }
}
export function pairPick(d: PairDay, r: Reading): DayPick {
  const solo = d.a.arts.length === 1
  const why = solo ? forTwo(reasonsOf(d.a.arts[0]), reasonsOf(d.b.arts[0]), r) : []
  const shared = why.find((x) => !x.who)
  const said = about(d.iso, {
    why: shared ? [shared] : why.filter((x, i) => why.findIndex((y) => y.who === x.who) === i),
    warnings: forTwo(warningsOf(d.a), warningsOf(d.b), r),
    // About the day and not about either person, so without the sentence that depends on whose hours are read.
    notes: (d.a.grade === 'Avoid' ? d.a : d.b).arts.flatMap((a) => a.notes ?? []).map((n) => ({ ...n, own: undefined })),
    time: pairTime(d, r.hours, r.a!, r.b!, r.purpose, r.own, r.lang),
  })
  return { ...said, iso: d.iso, grade: d.grade, art: null, day: d, score: Math.min(d.a.score, d.b.score) }
}

const HAS_TIME: Record<TimeKind, number> = { best: 0, inside: 0, alike: 0, silent: 0, none: 1 }
/** Of days with the same grade, one with a time to use (inside the hours asked for, or good for both of two people) comes before one with none. Everything else keeps the ranking. */
export function withTimeFirst(days: DayPick[]): DayPick[] {
  const rank: Grade[] = ['Excellent', 'Good', 'Fair', 'Avoid']
  return days.map((d, i) => ({ d, i })).sort((x, y) => rank.indexOf(x.d.grade) - rank.indexOf(y.d.grade) || HAS_TIME[x.d.time.kind] - HAS_TIME[y.d.time.kind] || x.i - y.i).map((x) => x.d)
}

// ---------- Days to avoid ----------

export interface AvoidGroup {
  why: Told
  isos: string[]
  /** A ban, which rules the day out whatever else it has. */
  ban: boolean
}

/** The reason a day is one to avoid, in the art's own words. */
function avoidWhy(d: DayResult): { text: string; ban: boolean } | null {
  const a = d.arts.find((x) => x.bans?.length) ?? d.arts.find((x) => x.grade === 'Avoid' && x.warnings.length)
  const text = a && (a.bans?.[0] ?? a.warnings[0])
  return text ? { text, ban: !!a.bans?.length } : null
}

/** Every day to avoid, days with the same reason together, bans first and then the soonest. */
export function avoidGroups(days: readonly (DayResult | PairDay)[], r: Reading): AvoidGroup[] {
  const groups = new Map<string, AvoidGroup>()
  for (const d of days) {
    if (d.grade !== 'Avoid') continue
    const pair = 'fit' in d
    const [wa, wb] = pair ? [d.a.grade === 'Avoid' ? avoidWhy(d.a) : null, d.b.grade === 'Avoid' ? avoidWhy(d.b) : null] : [avoidWhy(d), null]
    const w = wa ?? wb
    if (!w) continue
    const [told] = pair ? (wa && wb && wa.text === wb.text && !isPersonal(wa.text, r.lang) ? [{ text: wa.text } as Told] : forTwo(wa ? [wa.text] : [], wa ? [] : [wb!.text], r)) : [{ text: w.text } as Told]
    // The dates stand beside the reason, so today's is worded like the rest.
    const said = thatDay(told)
    const key = `${said.who ?? ''}|${textOf(said.text)}`
    const g = groups.get(key)
    if (g) {
      g.isos.push(d.iso)
      g.ban ||= w.ban
// The art's term stands only where it is the same for every day of the group.
      if (splitTerm(g.why.text).term !== splitTerm(said.text).term) g.why = { ...g.why, text: textOf(g.why.text) }
    } else groups.set(key, { why: said, isos: [d.iso], ban: w.ban })
  }
  return [...groups.values()].sort((x, y) => Number(y.ban) - Number(x.ban) || x.isos[0].localeCompare(y.isos[0]))
}

/** "3 · 10 · 17 ม.ค." for each month, at most `most` days in all; `left` counts the rest. */
export function shortDays(isos: readonly string[], lang: Lang, most = Infinity): { months: string[]; left: number; weekday: string | null } {
  const shown = isos.slice(0, most)
  const by = new Map<number, number[]>()
  for (const iso of shown) {
    const { month, day } = ymdOf(iso)
    by.set(month, [...(by.get(month) ?? []), day])
  }
  const names = lang === 'th' ? SHORT_MONTHS_TH : SHORT_MONTHS_EN
  const wds = new Set(isos.map((iso) => weekdayOf(ymdOf(iso))))
  const wd = isos.length > 1 && wds.size === 1 ? [...wds][0] : null
  return { months: [...by].map(([m, ds]) => `${ds.join(' · ')} ${names[m - 1]}`), left: isos.length - shown.length, weekday: wd === null ? null : lang === 'th' ? `วัน${DAYS_TH[wd]}` : `${DAYS_EN[wd]}s` }
}

// ---------- What the others say ----------

export type OthersOf = ReadonlyMap<string, readonly ArtDay[]>
const RANK: Record<Grade, number> = { Avoid: 0, Fair: 1, Good: 2, Excellent: 3 }
/** Of two people's readings by one art, the one that suits its person less. */
export const weaker = (a: ArtDay | null, b: ArtDay | null): ArtDay | null => (!a || !b ? (a ?? b) : RANK[b.grade] < RANK[a.grade] ? b : a)

/** Each other tradition's word on a day, by its main art. An art with no rule for the matter is left out. */
export function byCulture(arts: readonly ArtDay[], cultures: readonly CultureId[]): { culture: CultureId; a: ArtDay }[] {
  return cultures.flatMap((culture) => {
    const own = arts.filter((x) => !x.noView)
    const id: ArtId | null = mainArtOf(own.map((x) => x.art), culture)
    const a = own.find((x) => x.art === id)
    return a ? [{ culture, a }] : []
  })
}
