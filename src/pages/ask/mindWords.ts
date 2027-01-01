// The words of "What's on your mind?" and of the way into Good days.
const EN = {
  mind: {
    job: { label: 'Change jobs or resign', note: 'When to talk, resign or start' },
    business: { label: 'Open a business', note: 'A good day to open or sign' },
    home: { label: 'Move home', note: 'When to move, and what to do first' },
    together: { label: 'Move in together', note: 'Good days for the two of you' },
    worry: { label: 'I have a worry', note: 'Where to pray for love, work, money or health' },
    dream: { label: 'I had a dream', note: 'What it means, and its lucky numbers' },
    two: { label: 'Us two', note: 'How you get on, as a couple, friends or at work' },
    year: { label: 'My year ahead', note: 'Which of the next 12 months look good, and which need care' },
    clash: { label: 'Bad-luck year', note: 'Whether this year clashes with yours, and what to do' },
    ask: { label: 'Ask something else', note: 'Money, love, a wedding or health' },
  },
  allDays: {
    title: 'Find a good day for anything',
    note: (n: number) => `The best day and hour, and the days to avoid, for ${n} different things.`,
    some: ['Wedding', 'New car', 'Contract', 'House-warming', 'Surgery', 'Haircut'],
    open: 'Open Good days',
  },
}

const TH: typeof EN = {
  mind: {
    job: { label: 'เปลี่ยนงาน ลาออก', note: 'คุย ลาออก หรือเริ่มงานวันไหนดี' },
    business: { label: 'เปิดกิจการ', note: 'หาวันเปิดร้านหรือเซ็นสัญญา' },
    home: { label: 'ย้ายบ้าน', note: 'ย้ายวันไหนดี ต้องทำอะไรก่อน' },
    together: { label: 'ย้ายไปอยู่ด้วยกัน', note: 'หาวันที่ดีกับทั้งสองคน' },
    worry: { label: 'มีเรื่องไม่สบายใจ', note: 'ไปไหว้ที่ไหนดี ทั้งความรัก การงาน การเงิน และสุขภาพ' },
    dream: { label: 'เมื่อคืนฝัน', note: 'ฝันแบบนี้หมายถึงอะไร ได้เลขอะไร' },
    two: { label: 'เราสองคน', note: 'เข้ากันไหม ทั้งคู่รัก เพื่อน และคนทำงานด้วยกัน' },
    year: { label: 'ปีข้างหน้าของฉัน', note: '12 เดือนข้างหน้า เดือนไหนดี เดือนไหนควรระวัง' },
    clash: { label: 'ปีชง เบญจเพส', note: 'ปีนี้ชงไหม ต้องทำอะไรบ้าง' },
    ask: { label: 'ถามเรื่องอื่น', note: 'เรื่องเงิน ความรัก งานแต่ง หรือสุขภาพ' },
  },
  allDays: {
    title: 'หาฤกษ์ วันดีทุกเรื่อง',
    note: (n) => `ดูวันและเวลาที่ดีที่สุด พร้อมวันที่ควรเลี่ยง มีให้เลือก ${n} เรื่อง`,
    some: ['แต่งงาน', 'ออกรถ', 'เซ็นสัญญา', 'ขึ้นบ้านใหม่', 'ผ่าตัด', 'ตัดผม'],
    open: 'เปิดหน้าหาฤกษ์',
  },
}

export const MIND_WORDS = { en: EN, th: TH }
