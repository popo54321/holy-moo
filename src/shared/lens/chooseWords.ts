// The words for choosing the main tradition and the others, in "What to see" and on the welcome screen.
const EN = {
  keepOpen: 'Keep the others open',
  keepOpenHow: 'What the others say then shows without a tap.',
  main: (name: string) => `Main tradition: ${name}`,
  mainHow: 'It answers first on every page.',
  change: 'Change',
  pickMain: 'Which one should answer first?',
  others: 'Others you’d like to see',
  mainTag: 'main',
  putBack: 'Press “Everything” again to go back to what you had.',
  whichFirst: 'Which tradition should answer first?',
  whichFirstHow: 'Pick one. Every page will start with its answer. You can add others whenever you like.',
  notSure: 'Not sure? Start with this',
  several: 'I want several from the start',
  severalHow: 'Tick as many as you like. Your main one still answers first.',
  oneOnly: 'Just one is enough',
  pickOne: 'Pick one first.',
  everythingNote: 'Your main one still answers first',
}

const TH: typeof EN = {
  keepOpen: 'เปิดตำราอื่นไว้เสมอ',
  keepOpenHow: 'คำตอบของตำราอื่นจะเปิดไว้ให้เลย ไม่ต้องกด',
  main: (name) => `ตำราหลัก: ${name}`,
  mainHow: 'ทุกหน้าจะตอบตามตำรานี้ก่อน',
  change: 'เปลี่ยน',
  pickMain: 'อยากให้ตำราไหนตอบก่อน',
  others: 'ตำราอื่นที่อยากดูด้วย',
  mainTag: 'หลัก',
  putBack: 'กด “ทั้งหมด” อีกครั้งเพื่อกลับไปเป็นแบบที่เลือกไว้ก่อนหน้า',
  whichFirst: 'อยากให้ตำราไหนเป็นหลัก',
  whichFirstHow: 'เลือกมาหนึ่งตำรา ทุกหน้าจะตอบตามตำรานี้ก่อน อยากดูตำราอื่นด้วยก็เพิ่มทีหลังได้',
  notSure: 'ถ้ายังไม่แน่ใจ เริ่มจากอันนี้ก่อนได้',
  several: 'อยากดูหลายตำราเลย',
  severalHow: 'เลือกเพิ่มได้หลายตำรา ตำราหลักยังตอบก่อนเสมอ',
  oneOnly: 'เอาตำราเดียวพอ',
  pickOne: 'เลือกหนึ่งตำราก่อน',
  everythingNote: 'ตำราหลักยังตอบก่อนเสมอ',
}

export const CHOOSE_WORDS = { en: EN, th: TH }
