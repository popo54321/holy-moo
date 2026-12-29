// The new Good days and the question page: what they add never changes what the arts say of a day.
import { beforeEach, describe, expect, it } from 'vitest'
import { findDays, rankDays } from '../../calendar/gooddays/finder.ts'
import { gdPerson } from '../../calendar/gooddays/person.ts'
import { pairDays, rankPairs } from '../../calendar/gooddays/pair.ts'
import { purposeById, PURPOSES } from '../../calendar/purposes.ts'
import { BANGKOK } from '../../core/time/index.ts'
import { chartFor } from '../../people/personChart.ts'
import { NEW_FORM } from '../../chart/formState.ts'
import { avoidGroups, onePick, pairPick, withTimeFirst, type Reading } from './dayFacts.ts'
import { monthClash } from './monthClash.ts'
import { findQuestions, PURPOSE, QUESTIONS } from './questions.ts'
import { COMMON, searchPurposes } from './purposes.ts'
import { clashOn, clashSoon, dayReminders } from './reminders.ts'
import { sideOf } from './sides.ts'
import { ASK } from './words.ts'

const born = (date: string, time: string, gender: 'male' | 'female') =>
  gdPerson(chartFor({ ...NEW_FORM, date, time, timeUnknown: false, gender, place: { name: 'Bangkok', country: 'Thailand', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' } }).chart!)
const mali = born('1994-06-17', '10:25', 'female')
const ton = born('1992-02-04', '07:40', 'male')
const purpose = purposeById('business')!
const read = (art: 'thai' | 'bazi' | 'numerology', person = mali) => findDays([art], { purpose, from: { year: 2027, month: 1, day: 1 }, days: 45, person, place: BANGKOK, lang: 'th', plain: true })
const reading = (part: Partial<Reading> = {}): Reading => ({ purpose, own: null, hours: null, a: mali, b: null, names: { a: 'มะลิ', b: 'ต้น' }, lang: 'th', ...part })
const spans = (s = '') => [...s.matchAll(/(\d\d):(\d\d)–(\d\d):(\d\d)/g)].map((m) => [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])])

beforeEach(() => localStorage.clear())

describe('the time shown', () => {
  it('is always inside the hours asked for, or says there is none', () => {
    for (const art of ['thai', 'bazi'] as const)
      for (const hours of [{ from: 300, to: 720 }, { from: 420, to: 1020 }, { from: 1020, to: 1260 }])
        for (const d of rankDays(read(art))) {
          const { time } = onePick(d, reading({ hours }))
          if (time.kind === 'none') continue
          const found = spans(time.text)
          expect(found.length).toBeGreaterThan(0)
          for (const [from, to] of found) expect(from >= hours.from && to <= hours.to).toBe(true)
        }
  })
  it('leaves the grade alone and keeps the ranking between grades', () => {
    const ranked = rankDays(read('thai')).map((d) => onePick(d, reading({ hours: { from: 1020, to: 1260 } })))
    const order = ['Excellent', 'Good', 'Fair']
    const sorted = withTimeFirst(ranked).map((d) => order.indexOf(d.grade))
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b))
    expect(ranked.map((d) => d.grade)).toEqual(rankDays(read('thai')).map((d) => d.grade))
  })
  it('says nothing for an art with no hours', () => {
    expect(onePick(read('numerology')[0], reading()).time.kind).toBe('silent')
  })
})

describe('warnings and days to avoid', () => {
  it('shows every warning of a day', () => {
    for (const d of rankDays(read('thai'))) expect(onePick(d, reading()).warnings).toHaveLength(d.arts[0].warnings.length)
  })
  it('names every day to avoid once, with a reason', () => {
    const days = read('thai')
    const groups = avoidGroups(days, reading())
    expect(groups.flatMap((g) => g.isos).sort()).toEqual(days.filter((d) => d.grade === 'Avoid').map((d) => d.iso))
    for (const g of groups) expect(g.why.text).toBeTruthy()
  })
  it('does the same for two people, and never offers such a day', () => {
    const days = pairDays(read('thai'), read('thai', ton))
    const r = reading({ b: ton })
    expect(avoidGroups(days, r).flatMap((g) => g.isos).sort()).toEqual(days.filter((d) => d.grade === 'Avoid').map((d) => d.iso))
    for (const d of rankPairs(days).map((x) => pairPick(x, r))) expect(d.grade).not.toBe('Avoid')
  })
})

describe('reminders', () => {
  const dog = { year: 1994, month: 6, day: 17 }
  it('tells the clash year from the animal’s own start', () => {
    // 2027 is a Goat year from 6 February: the Ox is straight across, the Dog a quarter turn away.
    expect(clashSoon({ year: 1985, month: 9, day: 1 }, { year: 2027, month: 2, day: 4 })?.kind).toBe('direct')
    expect(clashOn(dog, { year: 2027, month: 2, day: 4 })).toBeNull()
    expect(clashOn(dog, { year: 2027, month: 2, day: 6 })?.kind).toBe('part')
  })
  it('knows Chinese New Year two days on, and says วันพระ once', () => {
    const texts = dayReminders('2027-02-04', [], 'culture:thai', 'th').map((r) => r.text)
    expect(texts.some((t) => t.includes('ตรุษจีน') && t.includes('2 วัน'))).toBe(true)
    // 7 January 2027 is แรม 15 ค่ำ.
    expect(dayReminders('2027-01-07', [], 'culture:thai', 'th').some((r) => r.text === ASK.th.remind.holyDay)).toBe(true)
    expect(dayReminders('2027-01-07', [], 'culture:thai', 'th', 'ตรงกับวันพระ จึงไม่เหมาะ').some((r) => r.text === ASK.th.remind.holyDay)).toBe(false)
    expect(dayReminders('2027-01-07', [], 'culture:western', 'th')).toEqual([])
  })
})

describe('the month’s list', () => {
  it('warns of a day or time that the person’s own reading rules out', () => {
    const friday = findDays(['thai'], { purpose, from: { year: 2027, month: 2, day: 1 }, days: 28, person: null, place: BANGKOK, lang: 'th', plain: true })
    const wed = born('1985-09-15', '08:00', 'female')
    for (const d of rankDays(friday)) {
      const mine = findDays(['thai'], { purpose, from: d.date, days: 1, person: wed, place: BANGKOK, lang: 'th', plain: true })[0]
      const c = monthClash(d, wed, purpose, 'th')
      if (mine.grade === 'Avoid') expect(c && 'day' in c).toBe(true)
      else expect(c?.day).toBeUndefined()
    }
  })
})

describe('finding a matter', () => {
  it('has eight real ones on the buttons', () => {
    expect(COMMON).toHaveLength(8)
    for (const c of COMMON) expect(PURPOSES.some((p) => p.id === c.id)).toBe(true)
  })
  it.each([['เช่า', 'lease'], ['ลาออก', 'resign'], ['quit', 'resign'], ['ผ่าคลอด', 'surgery'], ['ออกรถ', 'car'], ['visa', 'paperwork'], ['ย้ายคอนโด', 'move'], ['wedding', 'wedding']])('finds %s', (typed, id) => {
    expect(searchPurposes(typed).slice(0, 4).map((p) => p.id)).toContain(id)
  })
  it('finds nothing for nonsense', () => expect(searchPurposes('zzzz')).toEqual([]))
})

it('turns a compass reading into a side', () => {
  expect([0, 22, 23, 90, 135, 270, 337, 338, 360].map(sideOf)).toEqual(['N', 'N', 'NE', 'E', 'SE', 'W', 'NW', 'N', 'N'])
})

describe('the questions', () => {
  const subs = QUESTIONS.flatMap((q) => q.subs)
  it('each smaller one stands once and has a real day to find', () => {
    expect(new Set(subs).size).toBe(subs.length)
    for (const s of subs) expect(purposeById(PURPOSE[s])?.id).toBe(PURPOSE[s])
    expect(Object.keys(PURPOSE).sort()).toEqual([...subs].sort())
  })
  it.each([['หมั้น', 'engage'], ['ขึ้นบ้านใหม่', 'housewarm'], ['ผ่าตัด', 'surgery'], ['ลาออก', 'resign'], ['raise', 'raise']])('finds %s here first', (typed, sub) => {
    expect(findQuestions(typed).slice(0, 3)).toContainEqual(expect.objectContaining({ sub }))
  })
  it('sends what it has no question for to Good days', () => {
    expect(findQuestions('ตัดผม')).toContainEqual({ purpose: purposeById('haircut') })
  })
})
