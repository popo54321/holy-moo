// The More list in groups by what people come for (prototype), and the everyday words each page answers to in the
// search box. Every page under More is in one group, once; one nobody has placed goes in the last.
import type { Tr } from '../../i18n/lang.ts'

export type GroupId = 'merit' | 'birth' | 'meaning' | 'home' | 'mine'
export const GROUPS: readonly { id: GroupId; /** The section whose cow stands by the heading. */ picture: string; tabs: readonly string[] }[] = [
  { id: 'merit', picture: 'pray', tabs: ['pray', 'chants', 'vows', 'festivals'] },
  { id: 'birth', picture: 'birth', tabs: ['birthday', 'chong', 'moves', 'short'] },
  { id: 'meaning', picture: 'dreams', tabs: ['dreams', 'signs', 'names'] },
  { id: 'home', picture: 'house', tabs: ['house', 'compass', 'charms', 'wallpaper'] },
  { id: 'mine', picture: '', tabs: ['people', 'reminders', 'export', 'learn', 'settings'] },
]
/** The question page stands on its own over the groups. */
export const ON_TOP = 'ask'
/** The pages of the bar, listed last so that every page of the app is here. */
export const BAR_TABS: readonly string[] = ['today', 'read', 'year', 'calendar', 'gooddays', 'monthdays', 'match']

export function grouped(ids: readonly string[]): { id: GroupId; picture: string; tabs: string[] }[] {
  const placed = GROUPS.flatMap((g) => g.tabs)
  const stray = ids.filter((id) => id !== ON_TOP && !placed.includes(id))
  return GROUPS.map((g) => ({ ...g, tabs: [...g.tabs.filter((id) => ids.includes(id)), ...(g.id === 'mine' ? stray : [])] })).filter((g) => g.tabs.length)
}

/** Everyday words for a page, beside its name and its note. */
const WORDS: Record<string, Tr> = {
  ask: { en: 'job work resign shop business move house wedding when should I', th: 'งาน ลาออก สมัครงาน ร้าน กิจการ ย้ายบ้าน แต่งงาน ควร เมื่อไร' },
  today: { en: 'colour hours direction daily', th: 'สีเสื้อ สีมงคล ช่วงดี ยาม ทิศ รายวัน' },
  read: { en: 'chart star sign zodiac character bazi horoscope', th: 'พื้นดวง ราศี ลัคนา นิสัย ดูดวง ผูกดวง' },
  year: { en: 'month 2027 next year', th: 'ปีหน้า รายเดือน รายปี ปีใหม่' },
  calendar: { en: 'month date holy day lunar', th: 'เดือน วันที่ ข้างขึ้น ข้างแรม วันพระ' },
  gooddays: { en: 'wedding car shop contract move auspicious date', th: 'ฤกษ์ แต่งงาน ออกรถ เปิดร้าน เซ็นสัญญา ขึ้นบ้านใหม่ วันดี' },
  monthdays: { en: 'auspicious month best', th: 'ฤกษ์ วันดี เดือนนี้' },
  match: { en: 'couple love partner boyfriend girlfriend friend score', th: 'แฟน คู่ ความรัก สมพงษ์ เพื่อน เนื้อคู่ คะแนน' },
  short: { en: 'small quick seven numbers', th: 'สั้น เลข 7 ตัว ดูเล่น' },
  charms: { en: 'amulet stone bracelet lucky item', th: 'พระเครื่อง หิน กำไล ของมงคล ตะกรุด ของขลัง' },
  pray: { en: 'temple shrine buddha ganesha worry merit', th: 'วัด ศาล ไหว้พระ เทพ พระพิฆเนศ ทำบุญ ขอพร' },
  chants: { en: 'prayer buddha sutra evening', th: 'สวดมนต์ คาถา อิติปิโส ชินบัญชร ก่อนนอน' },
  vows: { en: 'promise thanks wish', th: 'บน แก้บน สัญญา ขอ' },
  chong: { en: 'bad luck year clash zodiac animal 25', th: 'ชง แก้ชง ปีนักษัตร เบญจเพส อายุ 25 เคราะห์' },
  birthday: { en: 'buddha weekday monday saturday relic', th: 'วันเกิด วันจันทร์ วันเสาร์ ปางพระ พระธาตุ' },
  moves: { en: 'rahu saturn jupiter planet', th: 'ราหู เสาร์ พฤหัส ดาวย้าย' },
  dreams: { en: 'snake number lottery tooth sleep', th: 'งู ฝัน เลข หวย ฟันหัก นอน' },
  signs: { en: 'eye twitch lizard mole undo omen', th: 'ตากระตุก จิ้งจก ไฝ แก้เคล็ด ลาง' },
  house: { en: 'feng shui home bed door spirit house', th: 'ฮวงจุ้ย เตียง ประตู ศาลพระภูมิ คอนโด ขึ้นบ้านใหม่' },
  compass: { en: 'direction feng shui facing', th: 'ทิศ ฮวงจุ้ย หน้าบ้าน' },
  festivals: { en: 'new year songkran holy day wan phra offering chinese', th: 'วันพระ ปีใหม่ สงกรานต์ ตรุษจีน ของไหว้ เทศกาล' },
  names: { en: 'phone car plate house number bank', th: 'เลข เบอร์โทร ทะเบียนรถ บ้านเลขที่ เลขบัญชี' },
  reminders: { en: 'notification alarm', th: 'แจ้งเตือน เตือน วันพระ' },
  wallpaper: { en: 'phone background picture', th: 'ภาพพื้นหลัง มือถือ รูป' },
  learn: { en: 'about history origin book', th: 'ที่มา ประวัติ ตำรา ความรู้' },
  people: { en: 'birthday time family add person', th: 'วันเกิด เวลาเกิด เพิ่มคน ครอบครัว แฟน' },
  export: { en: 'ai chatgpt claude ask file', th: 'เอไอ ถาม คัดลอก ไฟล์' },
  settings: { en: 'language year update tradition app', th: 'ภาษา พ.ศ. ค.ศ. อัปเดต ตำรา แอป' },
}

const plain = (s: string) => s.toLowerCase().trim()
/** Whether a page answers to what was typed: every word of it, in either language. */
export function answersTo(tab: { id: string; label: Tr; note: Tr }, typed: string): boolean {
  const text = plain([tab.label.en, tab.label.th, tab.note.en, tab.note.th, WORDS[tab.id]?.en, WORDS[tab.id]?.th].filter(Boolean).join(' '))
  return plain(typed).split(/\s+/).every((x) => text.includes(x))
}
