// The matters people come to Good days with: eight big buttons, and a search over all of them that knows
// a few everyday words besides the names (testers Nok, Mei, Ploy and Anong all met a list of a hundred with no search).
import { PURPOSES, type Purpose } from '../../calendar/purposes.ts'

/** The first eight, with the short name for the button. The ids are in src/calendar/purposes.ts. */
export const COMMON: readonly { id: string; icon: string; en: string; th: string }[] = [
  { id: 'wedding', icon: '💍', en: 'Wedding', th: 'แต่งงาน' },
  { id: 'move', icon: '🏡', en: 'Moving home', th: 'ย้ายบ้าน' },
  { id: 'business', icon: '🏪', en: 'Opening a shop or business', th: 'เปิดร้าน เปิดกิจการ' },
  { id: 'contract', icon: '✍️', en: 'Signing a contract', th: 'เซ็นสัญญา' },
  { id: 'job', icon: '💼', en: 'Starting a new job', th: 'เริ่มงานใหม่' },
  { id: 'resign', icon: '👋', en: 'Resigning', th: 'ลาออกจากงาน' },
  { id: 'car', icon: '🚗', en: 'Buying or collecting a car', th: 'ซื้อรถ ออกรถ' },
  { id: 'haircut', icon: '💇', en: 'Haircut', th: 'ตัดผม' },
]

/** Other words people type for a matter, in both languages. Only for the search: they are never shown. */
const ALSO: Record<string, string> = {
  any: 'ทั่วไป มงคล general lucky day',
  proposal: 'คุกเข่า propose ring',
  engagement: 'หมั้น สู่ขอ ขันหมาก engaged',
  wedding: 'สมรส วิวาห์ marry marriage งานแต่ง',
  marriagereg: 'ทะเบียน อำเภอ register marriage',
  move: 'ย้ายบ้าน ย้ายเข้า ย้ายหอ ย้ายคอนโด ย้ายห้อง move home moving in',
  housewarming: 'ทำบุญบ้าน เข้าบ้านใหม่ ย้ายเข้า ย้ายบ้าน new home move in',
  property: 'บ้าน คอนโด ที่ดิน โอน โอนบ้าน จอง home flat apartment',
  lease: 'เช่า หอ ห้องเช่า rent',
  renovation: 'ต่อเติม ทาสี ซ่อมบ้าน repair',
  firstpillar: 'เสาเอก ปลูกบ้าน สร้างบ้าน build house',
  bed: 'เตียง ที่นอน',
  job: 'งานใหม่ เข้างาน เปลี่ยนงาน change job first day',
  promotion: 'เลื่อนขั้น ตำแหน่ง',
  interview: 'สมัครงาน สัมภาษณ์ apply for a job',
  resign: 'ลาออก ออกจากงาน เปลี่ยนงาน quit leave job',
  business: 'เปิดร้าน ค้าขาย ขายของ ธุรกิจ เริ่มธุรกิจ จดทะเบียนบริษัท company start shop open',
  launch: 'เปิดตัว สินค้าใหม่',
  contract: 'เซ็น สัญญา ทำสัญญา หุ้นส่วน sign deal partner',
  money: 'เงินเดือน ขอขึ้น ฝากเงิน salary raise',
  invest: 'หุ้น กองทุน fund',
  gold: 'ทอง แหวน',
  car: 'รถ ออกรถ รับรถ มอเตอร์ไซค์ motorbike collect',
  newplate: 'ทะเบียนรถ ป้ายแดง plate',
  newphone: 'เบอร์ เปิดเบอร์ ซิม sim',
  loan: 'กู้ ไฟแนนซ์ mortgage borrow',
  study: 'เรียน เปิดเทอม school',
  exam: 'สอบ ใบขับขี่ test',
  surgery: 'ผ่าตัด คลอด ผ่าคลอด operation',
  cosmetic: 'ทำจมูก ทำนม โบท็อกซ์ ฟิลเลอร์ beauty',
  haircut: 'ผม ทำสีผม ซอย hair',
  dental: 'ฟัน จัดฟัน ถอนฟัน teeth',
  travel: 'เที่ยว ทริป เดินทาง trip',
  flight: 'บิน เครื่องบิน fly plane',
  merit: 'ทำบุญ ใส่บาตร',
  spirithouse: 'ศาล พระภูมิ เจ้าที่',
  shrine: 'หิ้งพระ',
  ordination: 'บวช',
  pets: 'หมา แมว dog cat',
  posting: 'โพสต์ ลงคลิป video',
  lottery: 'หวย ลอตเตอรี่ สลาก',
  rename: 'เปลี่ยนชื่อ เปลี่ยนนามสกุล name',
  paperwork: 'วีซ่า พาสปอร์ต visa passport',
}

const plain = (s: string) => s.toLowerCase().replace(/[\s/.,’'“”()-]+/g, ' ').trim()

/** The matters whose name or everyday words hold every word typed, the ones whose name starts with it first. */
export function searchPurposes(typed: string): Purpose[] {
  const q = plain(typed)
  if (!q) return []
  const words = q.split(' ')
  const joined = q.replaceAll(' ', '')
  return PURPOSES.flatMap((p) => {
    const names = plain(`${p.th} ${p.en}`)
    const all = `${names} ${plain(ALSO[p.id] ?? '')}`
    const tight = all.replaceAll(' ', '')
    if (!words.every((w) => all.includes(w)) && !tight.includes(joined)) return []
    const rank = plain(p.th).startsWith(q) || plain(p.en).startsWith(q) ? 0 : words.every((w) => names.includes(w)) ? 1 : 2
    return [{ p, rank: rank * 10 + (COMMON.some((c) => c.id === p.id) ? 0 : 1) }]
  })
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.p)
}
