// The words the new version adds to the list pages, the house, the compass and About the arts.
import type { Region } from './provinces.ts'

interface Words {
  about: string
  hide: string
  more: (n: number) => string
  fewer: string
  pray: {
    tabs: string
    wish: string
    area: string
    spots: string
    spotsHere: (n: number) => string
    areaTitle: string
    areaNote: string
    region: Record<Region, string>
    province: string
    pickProvince: string
    noneIn: (p: string) => string
    nearIn: (region: string) => string
    placesIn: (name: string, n: number) => string
    openArea: (region: string) => string
  }
  dreams: { tabs: string; find: string; bad: string; diary: string; about: string; allBooks: string; again: string; againNote: string; inDiary: (n: number, last: string) => string; openDiary: string; write: string; count: (n: number) => string; moreBooks: (n: number) => string }
  signs: { tabs: string; signs: string; moles: string; undo: string; donts: string }
  charms: { tabs: string; find: string; charms: string; stones: string; maker: string; findTitle: string; findNote: string; where: string }
  holy: { today: string; next: (day: string, days: number) => string; open: string }
  newYear: { title: (year: string) => string; when: (days: number) => string; holy: (moon: string) => string; openHoly: string; openEve: string; openYear: string; missing: string }
  chants: { sleep: string; missing: string; missingList: string; why: string; sources: string }
  festivals: { tabs: string; soon: string; holy: string; year: string; fromMain: (name: string) => string; fromOthers: string }
  house: { tabs: string; using: string; homes: string; tips: string; moving: string; openHomes: string; twoWays: string }
  sides: { names: readonly string[]; pick: string; unknown: string; degrees: string; note: string; first: string; exact: string; noBalcony: string; pickTitle: string; which: string }
  learn: { main: string }
}

const EN: Words = {
  about: 'About this page',
  hide: 'Hide',
  more: (n) => `${n} more`,
  fewer: 'Fewer',
  pray: {
    tabs: 'Ways to find a place',
    wish: 'By wish',
    area: 'By province',
    spots: 'Lucky spots',
    spotsHere: (n) => `Lucky spots that fit: ${n}`,
    areaTitle: 'Which part of Thailand?',
    areaNote: 'Pick it yourself. The app doesn’t ask where you are.',
    region: { bangkok: 'Bangkok', north: 'North', isan: 'Isan', central: 'Central', east: 'East', west: 'West', south: 'South' },
    province: 'Or pick a province',
    pickProvince: 'Choose a province',
    noneIn: (p) => `The app has no places to pray in ${p} yet.`,
    nearIn: (r) => `These are in the same region (${r}).`,
    placesIn: (name, n) => `${name}: ${n} ${n === 1 ? 'place' : 'places'}`,
    openArea: (r) => `See places in the same region (${r})`,
  },
  dreams: {
    tabs: 'Parts of the dream page',
    find: 'Look up',
    bad: 'Bad dream',
    diary: 'Diary',
    about: 'Books',
    allBooks: 'All the books in short',
    again: 'Dreamt this more than once?',
    againNote: 'Note it in your diary and the app will count how often it comes back.',
    inDiary: (n, last) => `This dream is in your diary ${n} times. The latest is ${last}.`,
    openDiary: 'Open my diary',
    write: 'Write it down',
    count: (n) => `${n} dreams`,
    moreBooks: (n) => `+ ${n} more ${n === 1 ? 'book' : 'books'}`,
  },
  signs: { tabs: 'Parts of the signs page', signs: 'Signs', moles: 'Moles', undo: 'Undo it', donts: 'Don’ts' },
  charms: {
    tabs: 'Parts of the charms page',
    find: 'Find mine',
    charms: 'Charms',
    stones: 'Stones',
    maker: 'Bracelet',
    findTitle: 'What do you want help with?',
    findNote: 'Pick one and see the charms and stones people use for it.',
    where: 'Where will you keep it?',
  },
  holy: {
    today: 'Today is a Buddhist holy day (Wan Phra)',
    next: (day, days) => `Next Buddhist holy day (Wan Phra): ${day}, ${days === 1 ? 'tomorrow' : `in ${days} days`}`,
    open: 'What people do on it',
  },
  newYear: {
    title: (year) => `New Year’s Day ${year}`,
    when: (days) => (days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`),
    holy: (moon) => `It is also a Buddhist holy day (Wan Phra${moon && `, ${moon}`}).`,
    openHoly: 'What to take to the temple on a holy day',
    openEve: 'New Year’s Eve around the world',
    openYear: 'Your next 12 months',
    missing: 'The app has nothing yet on how Thais make merit at New Year. The AI testers asked for it, and it needs a source first.',
  },
  chants: {
    sleep: 'Before sleep or in the morning',
    missing: 'Not in the prototype yet',
    missingList: 'Asking for the precepts (อาราธนาศีล), the words for giving offerings to the monks (คำถวายสังฆทาน), and what to say when you hand them something.',
    why: 'The AI testers asked for these. They need a prayer book we can name as the source first.',
    sources: 'Where these chants come from',
  },
  festivals: { tabs: 'Parts of the festivals page', soon: 'Coming up', holy: 'Holy days', year: 'All year', fromMain: (name) => `${name}, your main tradition`, fromOthers: 'The others you chose' },
  house: {
    tabs: 'More about the home',
    using: 'Using them',
    homes: 'My homes',
    tips: 'Beliefs',
    moving: 'Moving',
    openHomes: 'My homes: add one or open one',
    twoWays: 'Your four good directions go by which way a door or a bed faces. Whether a home “suits your personal directions” goes by the back of the home. These are two ways of looking, so they can give different answers.',
  },
  sides: {
    names: ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'],
    pick: 'Pick a direction',
    unknown: 'I don’t know',
    degrees: 'Degrees',
    note: 'The name is enough. The app then uses the middle of that direction. Add the degrees if you have measured them.',
    first: 'Pick which way it faces first.',
    exact: 'I know the exact degrees',
    pickTitle: 'Pick the direction yourself',
    which: 'I will pick',
    noBalcony: 'You said the balcony stays shut or there isn’t one, so the app reads this home from its own door and leaves the balcony out.',
  },
  learn: { main: 'This page opens on your main tradition.' },
}

const TH: Words = {
  about: 'หน้านี้มีอะไร',
  hide: 'ซ่อน',
  more: (n) => `ดูเพิ่มอีก ${n}`,
  fewer: 'ย่อ',
  pray: {
    tabs: 'วิธีหาที่ขอพร',
    wish: 'ตามเรื่องที่ขอ',
    area: 'ตามจังหวัด',
    spots: 'จุดเสริมดวง',
    spotsHere: (n) => `ดูจุดเสริมดวงที่ตรงกัน ${n} แห่ง`,
    areaTitle: 'อยากไปแถวไหน',
    areaNote: 'เลือกเองได้เลย แอปไม่ขอตำแหน่งของคุณ',
    region: { bangkok: 'กรุงเทพฯ', north: 'ภาคเหนือ', isan: 'ภาคอีสาน', central: 'ภาคกลาง', east: 'ภาคตะวันออก', west: 'ภาคตะวันตก', south: 'ภาคใต้' },
    province: 'หรือเลือกจังหวัด',
    pickProvince: 'เลือกจังหวัด',
    noneIn: (p) => `ยังไม่มีที่ขอพรใน${p}`,
    nearIn: (r) => `ที่เหล่านี้อยู่ใน${r}เหมือนกัน`,
    placesIn: (name, n) => `${name} ${n} แห่ง`,
    openArea: (r) => `ดูที่ขอพรใน${r}`,
  },
  dreams: {
    tabs: 'ส่วนต่างๆ ของหน้าทำนายฝัน',
    find: 'ค้นฝัน',
    bad: 'ฝันร้าย',
    diary: 'ไดอารี่',
    about: 'ที่มา',
    allBooks: 'สรุปรวมทุกตำรา',
    again: 'ฝันแบบนี้ซ้ำหลายครั้งไหม',
    againNote: 'จดลงไดอารี่ไว้ แอปจะนับให้ว่าฝันมากี่ครั้งแล้ว',
    inDiary: (n, last) => `ในไดอารี่มีฝันนี้ ${n} ครั้ง ครั้งล่าสุด ${last}`,
    openDiary: 'เปิดไดอารี่',
    write: 'จดฝันนี้',
    count: (n) => `${n} ฝัน`,
    moreBooks: (n) => `+ อีก ${n} ตำรา`,
  },
  signs: { tabs: 'ส่วนต่างๆ ของหน้าลางบอกเหตุ', signs: 'ลาง', moles: 'ไฝ', undo: 'แก้เคล็ด', donts: 'ข้อห้าม' },
  charms: {
    tabs: 'ส่วนต่างๆ ของหน้าเครื่องราง',
    find: 'ช่วยเลือก',
    charms: 'เครื่องราง',
    stones: 'หินมงคล',
    maker: 'ร้อยกำไล',
    findTitle: 'อยากเสริมเรื่องอะไร',
    findNote: 'เลือกเรื่อง แล้วดูว่าคนนิยมใช้เครื่องรางและหินอะไร',
    where: 'จะพกหรือตั้ง',
  },
  holy: {
    today: 'วันนี้เป็นวันพระ',
    next: (day, days) => `วันพระครั้งถัดไป ${day} ${days === 1 ? 'พรุ่งนี้' : `อีก ${days} วัน`}`,
    open: 'วันพระทำอะไรบ้าง',
  },
  newYear: {
    title: (year) => `วันขึ้นปีใหม่ ${year}`,
    when: (days) => (days === 0 ? 'วันนี้' : days === 1 ? 'พรุ่งนี้' : `อีก ${days} วัน`),
    holy: (moon) => `ตรงกับวันพระด้วย${moon && ` (${moon})`}`,
    openHoly: 'วันพระเตรียมอะไรไปวัด',
    openEve: 'คืนส่งท้ายปีของแต่ละที่',
    openYear: 'ดวง 12 เดือนข้างหน้า',
    missing: 'แอปยังไม่มีเรื่องทำบุญปีใหม่แบบไทย ผู้ทดลองใช้ที่เป็น AI ขอมา แต่ต้องหาที่มาอ้างอิงก่อน',
  },
  chants: {
    sleep: 'สวดก่อนนอนหรือตอนเช้า',
    missing: 'ยังไม่มีในต้นแบบ',
    missingList: 'อาราธนาศีล คำถวายสังฆทาน และคำกล่าวตอนถวายของพระ',
    why: 'ผู้ทดลองใช้ที่เป็น AI ขอมา แต่ต้องหาหนังสือสวดมนต์ที่บอกชื่อเล่มได้มาอ้างอิงก่อน',
    sources: 'ที่มาของบทสวดในหน้านี้',
  },
  festivals: { tabs: 'ส่วนต่างๆ ของหน้าเทศกาล', soon: 'ใกล้ถึง', holy: 'วันพระ', year: 'ทั้งปี', fromMain: (name) => `ของ${name} ตำราหลักของคุณ`, fromOthers: 'ของตำราอื่นที่เลือกไว้' },
  house: {
    tabs: 'เรื่องอื่นของบ้าน',
    using: 'ใช้ทิศ',
    homes: 'บ้านของฉัน',
    tips: 'ความเชื่อ',
    moving: 'ย้ายบ้าน',
    openHomes: 'บ้านของฉัน เพิ่มหรือเปิดดู',
    twoWays: 'ทิศดี 4 ทิศของคุณ ดูว่าประตูหรือเตียงหันไปทางไหน ส่วนเรื่องที่ว่าบ้าน “เข้ากับทิศประจำตัว” ไหม ดูจากด้านหลังของบ้าน สองวิธีนี้ดูคนละจุด คำตอบจึงไม่ตรงกันได้',
  },
  sides: {
    names: ['เหนือ', 'ตะวันออกเฉียงเหนือ', 'ตะวันออก', 'ตะวันออกเฉียงใต้', 'ใต้', 'ตะวันตกเฉียงใต้', 'ตะวันตก', 'ตะวันตกเฉียงเหนือ'],
    pick: 'เลือกทิศ',
    unknown: 'ไม่รู้',
    degrees: 'องศา',
    note: 'รู้แค่ชื่อทิศก็พอ แอปจะใช้ตรงกลางของทิศนั้น ถ้าวัดองศามาแล้วค่อยใส่เพิ่ม',
    first: 'เลือกก่อนว่าหันไปทางไหน',
    exact: 'รู้องศาแน่นอน',
    pickTitle: 'เลือกทิศเอง',
    which: 'ทิศที่จะเลือกคือ',
    noBalcony: 'บอกไว้ว่าแทบไม่เปิดหรือไม่มีระเบียง แอปจึงดูจากประตูห้องแทน และไม่เอาระเบียงมาคิด',
  },
  learn: { main: 'หน้านี้เปิดที่ตำราหลักของคุณก่อน' },
}

export const SHELF_NEW_WORDS = { en: EN, th: TH }
