// The words of the More page, its groups and the "Ask a question" tab.
const EN = {
  search: 'Find a page',
  searchEg: 'Find a page: snake, dream, number',
  found: (n: number) => (n === 1 ? '1 page' : `${n} pages`),
  nothing: 'No page by that name. Try another word, or clear the box to see them all.',
  groups: {
    merit: 'Prayers and merit',
    birth: 'Your birth day and year',
    meaning: 'Dreams, signs and lucky numbers',
    home: 'Home and lucky things',
    mine: 'My things and settings',
    bar: 'Readings, days and the two of you',
  },
  barNote: 'These are in the bar as well.',
  askLabel: 'Ask a question',
  askNote: 'Work, money, home, love, a wedding or health: what to do and when',
}

const TH: typeof EN = {
  search: 'หาหน้าที่อยากดู',
  searchEg: 'หาหน้าที่อยากดู เช่น งู ฝัน เลข',
  found: (n) => `เจอ ${n} หน้า`,
  nothing: 'ไม่เจอหน้าที่ตรงกับคำนี้ ลองคำอื่น หรือลบคำค้นเพื่อดูทั้งหมด',
  groups: {
    merit: 'ขอพรและทำบุญ',
    birth: 'เกิดวันไหน ปีอะไร',
    meaning: 'ฝัน ลาง และเลขมงคล',
    home: 'บ้านและของมงคล',
    mine: 'ของฉันและตั้งค่า',
    bar: 'ดูดวง หาฤกษ์ และดวงคู่',
  },
  barNote: 'หน้าเหล่านี้กดจากแถบเมนูหลักได้ด้วย',
  askLabel: 'มีเรื่องจะถาม',
  askNote: 'งาน เงิน บ้าน ความรัก งานแต่ง และสุขภาพ ควรทำยังไง วันไหนดี',
}

export const MORE_WORDS = { en: EN, th: TH }
