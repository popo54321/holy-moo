// The words of the new Good days and of the question page, English and Thai. Only labels, help and joins: what a day
// or a birth chart says comes from the arts' own functions.
import type { QuestionId } from './handoff.ts'
import type { HoursChoice } from './goodDaysSearch.ts'

/** The questions with their smaller ones: change jobs or resign, alone or with somebody. */
export type SubId =
  | 'newjob' | 'resign' | 'interview' | 'raise'
  | 'alone' | 'partner' | 'sidejob'
  | 'invest' | 'car' | 'loan' | 'gold'
  | 'movehome' | 'choose' | 'buyhome' | 'renovate'
  | 'livein' | 'register' | 'date'
  | 'marry' | 'engage' | 'propose' | 'housewarm' | 'ordain'
  | 'checkup' | 'surgery' | 'beauty'

interface Words {
  best: string
  next: string
  near: (days: number) => string
  noDay: (days: number) => string
  /** Over what is true of every day on the card. */
  everyDay: string
  hoursNote: string
  done: string
  working: (days: number) => string
  more: (order: string, place: string) => string
  showing: (n: number, of: number) => string
  howTitle: string
  fileTitle: string
  order: { score: string; date: string }
  by: { main: (c: string) => string; hand: (art: string) => string; /** The tradition a link brought, which nobody picked by hand. */ link: (c: string) => string; back: (c: string) => string }
  time: { best: string; good: string; none: string; noneAtAll: string; noneForTwo: string; alike: (t: string) => string; byDay: (t: string) => string }
  others: { avoid: (cs: string[]) => string; says: (c: string, word: string) => string }
  agreed: { only: string; found: (n: number) => string; none: string; looking: string }
  avoid: { title: string; none: string; left: (n: number) => string; all: (n: number) => string; note: string }
  remind: {
    holyDay: string
    /** `days` from the day on the card to the festival: 0 the same day, below 0 when it has passed. */
    festival: (name: string, days: number) => string
    clashNow: (kind: string, from: string, to: string, name?: string) => string
    clashSoon: (kind: string, from: string, name?: string) => string
    slow: string
  }
  chooser: { title: string; search: string; example: string; nothing: string; all: (n: number) => string; less: string; back: string }
  pill: { what: string; who: string; when: string; hours: string }
  who: { just: (a: string) => string; two: (a: string, b: string) => string; nobody: string; add: string; note: string; pairHint: string }
  when: { from: string; until: string; days: (n: number) => string; noStart: string }
  hours: Record<HoursChoice, string> & { from: string; to: string }
  month: { top: (who: string | null) => string; badDay: (who: string | null) => string; badTime: (t: string, who: string | null) => string; yours: (t: string) => string; noneOfYours: string }
  ask: {
    title: string
    intro: string
    pick: string
    q: Record<QuestionId, string>
    sub: Record<SubId, string>
    subPick: string
    /** One line on the question's card. */
    note: Record<QuestionId, string>
    find: string
    findExample: string
    findNothing: string
    findDay: (matter: string) => string
    now: (side: string, name: string) => string
    markFrom: (who: string) => string
    otherEvent: string
    more: string
    for: (name: string) => string
    /** Over the main tradition's lines, when the art gives no mark of its own. */
    about: Record<'work' | 'money' | 'love' | 'family' | 'health', string>
    nothing: (tradition: string) => string
    needsTime: string
    fullSubject: string
    year: string
    goodMonths: string
    slowMonths: string
    noMonths: string
    notRated: string
    working: string
    good: string
    care: string
    person: (bond: 'love' | 'business') => string
    pickPerson: string
    addPerson: string
    fullMatch: string
    goes: string
    rubs: string
    when: (purpose: string) => string
    fullDays: string
    moves: string
    lifeNow: (what: string, years: string) => string
    source: (who: string, arts: boolean) => string
    change: string
    othersDiffer: (names: string[], main: string) => string
    do: string
    place: (name: string) => string
    places: string
    chant: (name: string) => string
    noPerson: string
  }
  homes: {
    title: string
    intro: string
    home: (x: 'A' | 'B') => string
    door: string
    unknown: string
    degrees: string
    degreesHint: string
    who: string
    good: string
    bad: string
    noSex: string
    result: { more: (x: string, n: number, of: number, y: string, m: number) => string; tieGood: (n: number, of: number) => string; tieNone: string; one: (x: string, n: number, of: number) => string; pick: string }
    each: string
    west: (xs: string) => string
    rule: string
    seat: string
    fullHouse: string
  }
}

const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const andTh = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(' ')}${xs.length > 2 ? ' ' : ''}และ${xs[xs.length - 1]}`)

const EN: Words = {
  best: 'The best day',
  next: 'Next best',
  near: (days) => `No good day in these ${days} days. These come closest, and are usable if you can’t wait.`,
  noDay: (days) => `No usable day in these ${days} days. Tap “When” above to look further ahead.`,
  hoursNote: 'Your hours only choose which time is shown, and put days that have one first. A day’s mark stays the same.',
  everyDay: 'True of all of these:',
  done: 'Done',
  working: (days) => `Checking ${days} days…`,
  more: (order, place) => `More choices: art, order (${order.toLowerCase()}), times for ${place}`,
  showing: (n, of) => `Showing ${n} of ${of} days, good and bad.`,
  howTitle: 'How the days are chosen',
  fileTitle: 'Add days to your phone calendar',
  order: { score: 'Best first', date: 'By date' },
  by: {
    main: (c) => `Picked by the ${c} tradition`,
    hand: (art) => `Picked by ${art}, the art you chose on this page.`,
    link: (c) => `Picked by the ${c} tradition, as on the page you came from.`,
    back: (c) => `Go back to ${c}, your main one`,
  },
  time: {
    best: 'Best time',
    good: 'Good time',
    none: 'No good time that day in the hours you can use.',
    noneAtAll: 'No hour of that day stands out.',
    noneForTwo: 'No daytime hours are good for both of you.',
    alike: (t) => `${t} is usable. No hour stands out.`,
    byDay: (t) => `By day: ${t}`,
  },
  others: { avoid: (cs) => `${and(cs)} ${cs.length > 1 ? 'say' : 'says'} to avoid that day`, says: (c, word) => `${c}: ${word.toLowerCase()}` },
  agreed: {
    only: 'Only days none of my traditions is against',
    found: (n) => (n ? `${n} good ${n === 1 ? 'day' : 'days'} in this stretch` : 'None in this stretch'),
    none: 'No good day in this stretch passes with every tradition you chose. Untick the box, or tap “When” to look further ahead.',
    looking: 'Checking the others…',
  },
  avoid: {
    title: 'Days to avoid',
    none: 'No day to avoid in this stretch.',
    left: (n) => `and ${n} more`,
    all: (n) => `See all ${n} days to avoid`,
    note: 'Every reason for a day is in the full list below.',
  },
  remind: {
    holyDay: 'It is a Buddhist holy day (วันพระ).',
    festival: (name, days) => (days === 0 ? `The same day as ${name}.` : days > 0 ? `${days} ${days === 1 ? 'day' : 'days'} before ${name}.` : `${-days} ${days === -1 ? 'day' : 'days'} after ${name}.`),
    clashNow: (kind, from, to, name) => `In ${name ? `${name}’s` : 'your'} clash year (ปีชง), ${kind.toLowerCase()}: ${from} to ${to}.`,
    clashSoon: (kind, from, name) => `Before ${name ? `${name}’s` : 'your'} clash year (ปีชง) begins on ${from}: ${kind.toLowerCase()}.`,
    slow: 'It falls in a month your year ahead says to take slowly. A good day can fall in a slow month.',
  },
  chooser: {
    title: 'What are you planning?',
    search: 'Or look for it',
    example: 'rent, surgery, amulet…',
    nothing: 'Nothing by that name. Try a shorter word, or open the full list.',
    all: (n) => `See all ${n}`,
    less: 'Hide the full list',
    back: 'Back to the answer',
  },
  pill: { what: 'What for', who: 'Who for', when: 'When', hours: 'Hours I can use' },
  who: {
    just: (a) => `Just ${a}`,
    two: (a, b) => `${a} and ${b}`,
    nobody: 'Nobody’s birth date',
    add: 'Add a person',
    note: 'For two people, a day only counts as good when it is good for both. “Nobody’s birth date” gives days that are the same for everyone.',
    pairHint: 'This is usually a day for two. Tap “Who for” to check it for somebody else as well.',
  },
  when: { from: 'From', until: 'Until', days: (n) => `${n} days`, noStart: 'Choose a first day' },
  hours: { any: 'Any time', morning: 'Morning 05:00–12:00', day: 'Daytime 07:00–17:00', evening: 'Evening 17:00–21:00', own: 'My own hours', from: 'From', to: 'to' },
  month: {
    top: (who) => `This list hasn’t looked at a birth date. Where a day or its time doesn’t suit ${who ? `${who}’s` : 'yours'}, there is a ⚠ under it.`,
    badDay: (who) => `But it doesn’t suit ${who ? `${who}’s` : 'your'} birth date`,
    badTime: (t, who) => `But ${t} doesn’t suit ${who ? `${who}’s` : 'your'} birth date.`,
    yours: (t) => `The time that does: ${t}`,
    noneOfYours: 'No other time that day stands out for it.',
  },
  ask: {
    title: 'Ask a question',
    intro: 'This page gathers what Holy Moo already says about it, from the pages it links to.',
    pick: 'What is on your mind?',
    q: { job: 'Change jobs or resign', business: 'Start a business', money: 'Money and big buys', home: 'Move or choose a home', together: 'Love and moving in', bigday: 'Wedding and ceremonies', health: 'Health' },
    sub: {
      newjob: 'Start a new job', resign: 'Resign', interview: 'Job interview', raise: 'Ask for a raise',
      alone: 'On my own', partner: 'With somebody', sidejob: 'A side job',
      invest: 'Invest', car: 'Buy a car', loan: 'Take a loan', gold: 'Buy gold',
      movehome: 'Move home', choose: 'Choose between two homes', buyhome: 'Buy a home or land', renovate: 'Renovate',
      livein: 'Move in together', register: 'Register the marriage', date: 'A first date',
      marry: 'Marry', engage: 'Get engaged', propose: 'Propose', housewarm: 'House-warming', ordain: 'Ordain as a monk',
      checkup: 'See a doctor', surgery: 'Surgery', beauty: 'Beauty treatment',
    },
    note: {
      job: 'Which months help, and the day to go in and talk.',
      business: 'How money and trade look for you, and a day to open.',
      money: 'A day to buy, borrow or invest, and months to hold back.',
      home: 'A day to move, and which of two homes suits the family.',
      together: 'How the two of you get on, and a day for you both.',
      bigday: 'A day that suits the two of you, or the family.',
      health: 'What to look after, and a day for the doctor.',
    },
    find: 'Type what you want to ask',
    findExample: 'raise, engagement, surgery…',
    findNothing: 'Nothing by that name. Try a shorter word, or press one below.',
    findDay: (matter) => `Find a day: ${matter}`,
    now: (side, name) => `${side}, for ${name}:`,
    markFrom: (who) => `The mark on each card is what the ${who} tradition says of that side of your life, from your birth date. It isn’t a yes or no to the question.`,
    otherEvent: 'Good days for other things',
    more: 'Or is it one of these?',
    subPick: 'Which one?',
    for: (name) => `For ${name}`,
    about: { work: 'Work, for you', money: 'Money and business, for you', love: 'Love, for you', family: 'Home and family, for you', health: 'Health, for you' },
    nothing: (t) => `The ${t} tradition says nothing about this in the arts you chose.`,
    needsTime: 'It needs a birth time to answer this.',
    fullSubject: 'The full reading',
    year: 'The next 12 months',
    goodMonths: 'Months that help',
    slowMonths: 'Months to take slowly',
    noMonths: 'No month stands out for this.',
    notRated: 'This art doesn’t mark months for this.',
    working: 'Working it out…',
    good: 'On your side',
    care: 'To watch',
    person: (bond) => (bond === 'love' ? 'The two of you' : 'You and your partner in business'),
    pickPerson: 'Who with?',
    addPerson: 'Add a person',
    fullMatch: 'The whole match',
    goes: 'Goes well',
    rubs: 'Where you may rub',
    when: (purpose) => `When: ${purpose.toLowerCase()}`,
    fullDays: 'Search more days',
    moves: 'What else is moving',
    lifeNow: (what, years) => `Your life period now: ${what}, ${years}.`,
    source: (who, arts) => (arts ? `From ${who}` : `From the ${who} tradition`),
    change: 'Another question',
    othersDiffer: (names, main) => `${and(names)} ${names.length > 1 ? 'see' : 'sees'} this differently. If you’re torn, go with ${main}, your main one.`,
    do: 'Something you can do',
    place: (name) => `Pray for it at ${name}`,
    places: 'More places for this wish',
    chant: (name) => `A chant to say at home: ${name}`,
    noPerson: 'Add your birth details to ask about yourself.',
  },
  homes: {
    title: 'Compare two homes',
    intro: 'Choose which way each front door faces, standing inside and looking out. Then choose who will live there.',
    home: (x) => `Home ${x}`,
    door: 'The front door faces',
    unknown: 'Not chosen',
    degrees: 'or in degrees',
    degreesHint: '0 is north, 90 is east.',
    who: 'Who will live there',
    good: 'Good',
    bad: 'Avoid',
    noSex: 'needs a birth date',
    result: {
      more: (x, n, of, y, m) => `${x} suits more of you: ${n} of ${of}. ${y} suits ${m || 'none'}.`,
      tieGood: (n, of) => `It’s a tie: each door suits ${n} of ${of}.`,
      tieNone: 'It’s a tie: neither door suits anyone here.',
      one: (x, n, of) => `${x} suits ${n} of ${of}. Choose the second home to compare.`,
      pick: 'Choose which way the doors face to see who each one suits.',
    },
    each: 'Whichever home it is, each person can still turn their own bed and desk to a direction that is good for them.',
    west: (xs) => `Thai custom doesn’t favour a house that faces west (${xs}).`,
    rule: 'This uses the same rule as the Lucky home page: which way the front door faces, against each person’s good and bad directions in Chinese feng shui.',
    seat: 'The feng shui reading of a house counts from the back of the house instead, so it can call the same home a match when this table says avoid.',
    fullHouse: 'Lucky home',
  },
}

const TH: Words = {
  best: 'วันที่ดีที่สุด',
  next: 'วันรองลงมา',
  near: (days) => `ใน ${days} วันนี้ยังไม่มีวันดี วันข้างล่างนี้ใกล้เคียงที่สุด ถ้ารอไม่ได้ก็พอใช้ได้`,
  noDay: (days) => `ใน ${days} วันนี้ไม่มีวันที่ใช้ได้เลย กด “ช่วงไหน” ด้านบน แล้วเลือกให้ยาวขึ้น`,
  hoursNote: 'เวลาที่สะดวกมีผลแค่ว่าจะแสดงเวลาไหน และวันที่มีเวลาตรงจะขึ้นก่อน วันดีหรือไม่ดียังเหมือนเดิม',
  everyDay: 'เหมือนกันทุกวันข้างบน',
  done: 'เสร็จแล้ว',
  working: (days) => `กำลังดู ${days} วัน…`,
  more: (order, place) => `ตัวเลือกอื่น: ศาสตร์ที่ใช้ ลำดับ (${order}) และเวลาของ${place}`,
  showing: (n, of) => `แสดง ${n} จาก ${of} วัน มีทั้งวันดีและวันที่ควรเลี่ยง`,
  howTitle: 'เลือกวันกันอย่างไร',
  fileTitle: 'เพิ่มวันลงปฏิทินในมือถือ',
  order: { score: 'วันดีที่สุดก่อน', date: 'ตามวันที่' },
  by: {
    main: (c) => `เลือกวันตามตำรา${c}`,
    hand: (art) => `เลือกวันตาม${art} ที่คุณเลือกไว้ในหน้านี้`,
    link: (c) => `เลือกวันตามตำรา${c} เหมือนในหน้าที่แล้ว`,
    back: (c) => `กลับไปใช้ตำรา${c}ที่เป็นตำราหลัก`,
  },
  time: {
    best: 'เวลาดีที่สุด',
    good: 'เวลาที่ดี',
    none: 'วันนั้นไม่มีเวลาดีในช่วงที่คุณสะดวก',
    noneAtAll: 'วันนั้นไม่มีช่วงไหนเด่น',
    noneForTwo: 'ช่วงกลางวันไม่มีเวลาที่ดีตรงกันทั้งคู่',
    alike: (t) => `ใช้ได้ช่วง ${t} ไม่มีช่วงไหนเด่นกว่ากัน`,
    byDay: (t) => `ถ้าจะใช้ช่วงกลางวัน ${t}`,
  },
  others: { avoid: (cs) => `ตำรา${andTh(cs)}ให้เลี่ยงวันนั้น`, says: (c, word) => `${c}ว่า${word}` },
  agreed: {
    only: 'เอาเฉพาะวันที่ทุกตำราที่เลือกไม่ค้าน',
    found: (n) => (n ? `ช่วงนี้มีวันดีแบบนี้ ${n} วัน` : 'ช่วงนี้ไม่มีวันแบบนี้'),
    none: 'ช่วงนี้ไม่มีวันดีที่ทุกตำราเห็นด้วย เอาติ๊กออก หรือกด “ช่วงไหน” แล้วเลือกให้ยาวขึ้น',
    looking: 'กำลังดูตำราอื่น…',
  },
  avoid: {
    title: 'วันที่ควรเลี่ยง',
    none: 'ช่วงนี้ไม่มีวันที่ต้องเลี่ยง',
    left: (n) => `และอีก ${n} วัน`,
    all: (n) => `ดูวันที่ควรเลี่ยงทั้งหมด ${n} วัน`,
    note: 'เหตุผลครบทุกข้อของแต่ละวันอยู่ในรายการด้านล่าง',
  },
  remind: {
    holyDay: 'ตรงกับวันพระ',
    festival: (name, days) => (days === 0 ? `ตรงกับ${name}` : days > 0 ? `ก่อน${name} ${days} วัน` : `หลัง${name} ${-days} วัน`),
    clashNow: (kind, from, to, name) => `อยู่ในปีชงของ${name ? ` ${name}` : 'คุณ'} (${kind}) ตั้งแต่ ${from} ถึง ${to}`,
    clashSoon: (kind, from, name) => `ยังไม่เข้าปีชงของ${name ? ` ${name}` : 'คุณ'} (${kind}) ซึ่งเริ่ม ${from}`,
    slow: 'อยู่ในเดือนที่ดวง 12 เดือนบอกให้ค่อยๆ ไป แต่ในเดือนแบบนี้ก็ยังมีวันดีได้',
  },
  chooser: {
    title: 'มีเรื่องอะไรจะทำ',
    search: 'หรือค้นหา',
    example: 'เช่น เช่าบ้าน ผ่าตัด ตั้งศาล',
    nothing: 'ไม่เจอคำนี้ ลองพิมพ์ให้สั้นลง หรือเปิดดูรายการทั้งหมด',
    all: (n) => `ดูทั้งหมด ${n} เรื่อง`,
    less: 'ซ่อนรายการทั้งหมด',
    back: 'กลับไปดูคำตอบ',
  },
  pill: { what: 'เรื่องอะไร', who: 'ดูให้ใคร', when: 'ช่วงไหน', hours: 'เวลาที่สะดวก' },
  who: {
    just: (a) => `${a} คนเดียว`,
    two: (a, b) => `${a} กับ ${b}`,
    nobody: 'ไม่ดูวันเกิดใคร',
    add: 'เพิ่มคน',
    note: 'ถ้าดูให้สองคน วันจะนับว่าดีก็ต่อเมื่อดีกับทั้งคู่ ส่วน “ไม่ดูวันเกิดใคร” จะได้วันดีทั่วไปที่ใครดูก็เหมือนกัน',
    pairHint: 'เรื่องนี้มักเป็นวันของสองคน กด “ดูให้ใคร” เพื่อดูให้อีกคนด้วย',
  },
  when: { from: 'ตั้งแต่', until: 'ถึง', days: (n) => `${n} วัน`, noStart: 'เลือกวันเริ่มก่อน' },
  hours: { any: 'เวลาไหนก็ได้', morning: 'เช้า 05:00–12:00 น.', day: 'กลางวัน 07:00–17:00 น.', evening: 'เย็นถึงค่ำ 17:00–21:00 น.', own: 'เลือกเวลาเอง', from: 'ตั้งแต่', to: 'ถึง' },
  month: {
    top: (who) => `รายการนี้ยังไม่ได้ดูวันเกิด วันหรือเวลาไหนไม่ถูกกับวันเกิดของ${who ? ` ${who}` : 'คุณ'} จะมี ⚠ บอกไว้ข้างใต้`,
    badDay: (who) => `แต่ไม่ถูกกับวันเกิดของ${who ? ` ${who}` : 'คุณ'}`,
    badTime: (t, who) => `แต่ช่วง ${t} ไม่ถูกกับวันเกิดของ${who ? ` ${who}` : 'คุณ'}`,
    yours: (t) => `เวลาที่เหมาะกว่าคือ ${t}`,
    noneOfYours: 'เวลาอื่นของวันนั้นไม่มีช่วงไหนเด่น',
  },
  ask: {
    title: 'มีเรื่องจะถาม',
    intro: 'หน้านี้รวมสิ่งที่ Holy Moo บอกไว้แล้วในหน้าต่างๆ มาไว้ที่เดียว',
    pick: 'กำลังคิดเรื่องอะไรอยู่',
    q: { job: 'เปลี่ยนงาน ลาออก', business: 'เริ่มทำธุรกิจ', money: 'เงินและของชิ้นใหญ่', home: 'ย้ายบ้าน เลือกบ้าน', together: 'ความรัก ย้ายมาอยู่ด้วยกัน', bigday: 'แต่งงาน งานมงคล', health: 'สุขภาพ' },
    sub: {
      newjob: 'เริ่มงานใหม่', resign: 'ลาออก', interview: 'สัมภาษณ์งาน', raise: 'ขอขึ้นเงินเดือน',
      alone: 'ทำคนเดียว', partner: 'ทำกับอีกคน', sidejob: 'งานเสริม',
      invest: 'ลงทุน', car: 'ซื้อรถ', loan: 'กู้เงิน', gold: 'ซื้อทอง',
      movehome: 'ย้ายบ้าน', choose: 'เลือกระหว่างบ้านสองหลัง', buyhome: 'ซื้อบ้านหรือที่ดิน', renovate: 'ซ่อมหรือต่อเติมบ้าน',
      livein: 'ย้ายมาอยู่ด้วยกัน', register: 'จดทะเบียนสมรส', date: 'เดตแรก',
      marry: 'แต่งงาน', engage: 'หมั้น', propose: 'ขอแต่งงาน', housewarm: 'ขึ้นบ้านใหม่', ordain: 'บวช',
      checkup: 'หาหมอ ตรวจสุขภาพ', surgery: 'ผ่าตัด', beauty: 'เสริมความงาม',
    },
    note: {
      job: 'เดือนไหนหนุน และวันไหนเหมาะจะเข้าไปคุย',
      business: 'ดวงเรื่องค้าขายเป็นยังไง และเปิดวันไหนดี',
      money: 'ซื้อ กู้ หรือลงทุนวันไหนดี เดือนไหนควรรอก่อน',
      home: 'ย้ายวันไหนดี และบ้านหลังไหนเหมาะกับคนในบ้าน',
      together: 'เข้ากันได้แค่ไหน และวันไหนดีกับทั้งสองคน',
      bigday: 'หาวันที่ดีกับทั้งคู่ หรือกับคนในบ้าน',
      health: 'ควรดูแลเรื่องไหน และไปหาหมอวันไหนดี',
    },
    find: 'พิมพ์เรื่องที่อยากถาม',
    findExample: 'เช่น ขอขึ้นเงินเดือน หมั้น ผ่าตัด',
    findNothing: 'ไม่เจอคำนี้ ลองพิมพ์ให้สั้นลง หรือกดเลือกข้างล่าง',
    findDay: (matter) => `หาวันดี: ${matter}`,
    now: (side, name) => `ดวงเรื่อง${side}ของ ${name}:`,
    markFrom: (who) => `ป้ายในแต่ละเรื่องมาจากตำรา${who} ดูจากวันเกิดของคุณ เป็นดวงโดยรวมของเรื่องนั้น ไม่ได้ตอบว่าควรทำหรือไม่ควรทำ`,
    otherEvent: 'หาฤกษ์เรื่องอื่น',
    more: 'หรือเป็นเรื่องพวกนี้',
    subPick: 'แบบไหน',
    for: (name) => `ของ ${name}`,
    about: { work: 'เรื่องงานของคุณ', money: 'เรื่องเงินและค้าขายของคุณ', love: 'เรื่องความรักของคุณ', family: 'เรื่องบ้านและครอบครัวของคุณ', health: 'เรื่องสุขภาพของคุณ' },
    nothing: (t) => `ในศาสตร์ที่เลือกไว้ ตำรา${t}ไม่ได้พูดถึงเรื่องนี้`,
    needsTime: 'เรื่องนี้ต้องใช้เวลาเกิด',
    fullSubject: 'อ่านแบบเต็ม',
    year: '12 เดือนข้างหน้า',
    goodMonths: 'เดือนที่หนุน',
    slowMonths: 'เดือนที่ควรช้าลง',
    noMonths: 'ไม่มีเดือนไหนเด่นสำหรับเรื่องนี้',
    notRated: 'ศาสตร์นี้ไม่ได้บอกว่าเดือนไหนดีหรือไม่ดีสำหรับเรื่องนี้',
    working: 'กำลังดูให้…',
    good: 'ข้อดีที่ช่วยคุณ',
    care: 'ข้อที่ต้องระวัง',
    person: (bond) => (bond === 'love' ? 'คุณสองคน' : 'คุณกับหุ้นส่วน'),
    pickPerson: 'กับใคร',
    addPerson: 'เพิ่มคน',
    fullMatch: 'ดูดวงคู่แบบเต็ม',
    goes: 'ไปด้วยกันได้ดี',
    rubs: 'อาจขัดกันเรื่อง',
    when: (purpose) => `วันไหนดี: ${purpose}`,
    fullDays: 'ค้นวันเพิ่ม',
    moves: 'มีอะไรเปลี่ยนอีก',
    lifeNow: (what, years) => `ช่วงชีวิตตอนนี้: ${what} ${years}`,
    source: (who, arts) => (arts ? `จาก${who}` : `ตามตำรา${who}`),
    change: 'ถามเรื่องอื่น',
    othersDiffer: (names, main) => `ตำรา${andTh(names)}เห็นต่าง ถ้าลังเล ให้ยึดตำรา${main}ที่เป็นตำราหลักของคุณ`,
    do: 'ทำอะไรได้บ้าง',
    place: (name) => `ไปขอพรที่${name}`,
    places: 'ที่อื่นสำหรับเรื่องนี้',
    chant: (name) => `สวดที่บ้านได้: ${name}`,
    noPerson: 'ใส่ข้อมูลวันเกิดก่อน แล้วค่อยถามเรื่องของตัวเอง',
  },
  homes: {
    title: 'เทียบบ้านสองหลัง',
    intro: 'ยืนที่ประตูหน้าบ้าน หันหน้าออกนอกบ้าน แล้วเลือกว่าหันไปทิศไหน จากนั้นเลือกว่าใครจะอยู่บ้าง',
    home: (x) => (x === 'A' ? 'หลังที่ 1' : 'หลังที่ 2'),
    door: 'ประตูหน้าบ้านหันไป',
    unknown: 'ยังไม่ได้เลือก',
    degrees: 'หรือใส่เป็นองศา',
    degreesHint: '0 คือเหนือ 90 คือตะวันออก',
    who: 'ใครจะอยู่บ้าง',
    good: 'ดี',
    bad: 'ควรเลี่ยง',
    noSex: 'ต้องมีวันเกิด',
    result: {
      more: (x, n, of, y, m) => m ? `${x} เหมาะกับคนในบ้านมากกว่า คือ ${n} จาก ${of} คน ส่วน${y} เหมาะกับ ${m} คน` : `${x} เหมาะกับคนในบ้านมากกว่า คือ ${n} จาก ${of} คน ส่วน${y} ไม่ตรงกับทิศดีของใครเลย`,
      tieGood: (n, of) => `เท่ากัน ประตูของแต่ละหลังเหมาะกับ ${n} จาก ${of} คน`,
      tieNone: 'เท่ากัน ประตูทั้งสองหลังไม่ตรงกับทิศดีของใครเลย',
      one: (x, n, of) => `${x} เหมาะกับ ${n} จาก ${of} คน เลือกทิศของอีกหลังเพื่อเทียบกัน`,
      pick: 'เลือกทิศของประตูก่อน แล้วจะเห็นว่าแต่ละหลังเหมาะกับใคร',
    },
    each: 'ไม่ว่าจะเลือกหลังไหน แต่ละคนยังหันเตียงและโต๊ะทำงานของตัวเองไปทางทิศที่ดีได้',
    west: (xs) => `ตำราไทยไม่นิยมบ้านที่หันหน้าไปทางตะวันตก (${xs})`,
    rule: 'ตารางนี้ใช้หลักเดียวกับหน้าบ้านมงคล คือดูว่าประตูหน้าบ้านหันไปทางไหน แล้วเทียบกับทิศดีและทิศที่ควรเลี่ยงของแต่ละคนตามฮวงจุ้ยจีน',
    seat: 'ส่วนผังฮวงจุ้ยของบ้านนับจากทิศหลังบ้าน จึงอาจบอกว่าบ้านหลังเดียวกันเข้ากับคุณ ทั้งที่ตารางนี้ให้เลี่ยง',
    fullHouse: 'ไปหน้าบ้านมงคล',
  },
}

export const ASK: { en: Words; th: Words } = { en: EN, th: TH }
