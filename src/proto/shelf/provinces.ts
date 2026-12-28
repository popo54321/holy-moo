// Which province and which part of Thailand a place to pray is in, and what people call a province in everyday
// speech, so that โคราช finds นครราชสีมา. Six regions as the National Geographical Committee divides them, and
// Bangkok on its own, because nearly half of the places are there.
import { ALSO_CALLED } from '../../chart/engine/thaiTowns.ts'
import type { Both } from '../../sections/content.types.ts'
import type { Place } from '../../sections/pray/types.ts'

export const REGIONS = ['bangkok', 'north', 'isan', 'central', 'east', 'west', 'south'] as const
export type Region = (typeof REGIONS)[number]

/** English name, Thai name, and what else people call it. */
const BY_REGION: Record<Region, string> = {
  bangkok: 'Bangkok=กรุงเทพฯ/กรุงเทพ',
  north: 'Chiang Mai=เชียงใหม่,Chiang Rai=เชียงราย,Lampang=ลำปาง,Lamphun=ลำพูน,Mae Hong Son=แม่ฮ่องสอน,Nan=น่าน/เมืองน่าน,Phayao=พะเยา,Phrae=แพร่/เมืองแพร่,Uttaradit=อุตรดิตถ์',
  isan: 'Amnat Charoen=อำนาจเจริญ,Bueng Kan=บึงกาฬ,Buriram=บุรีรัมย์,Chaiyaphum=ชัยภูมิ,Kalasin=กาฬสินธุ์,Khon Kaen=ขอนแก่น,Loei=เลย/เมืองเลย,Maha Sarakham=มหาสารคาม/สารคาม,Mukdahan=มุกดาหาร,Nakhon Phanom=นครพนม,Nakhon Ratchasima=นครราชสีมา,Nong Bua Lamphu=หนองบัวลำภู,Nong Khai=หนองคาย,Roi Et=ร้อยเอ็ด,Sakon Nakhon=สกลนคร/สกล,Si Sa Ket=ศรีสะเกษ,Surin=สุรินทร์,Ubon Ratchathani=อุบลราชธานี/อุบล/อุบลฯ,Udon Thani=อุดรธานี/อุดร/อุดรฯ,Yasothon=ยโสธร',
  central: 'Ang Thong=อ่างทอง,Ayutthaya=พระนครศรีอยุธยา/อยุธยา,Chai Nat=ชัยนาท,Kamphaeng Phet=กำแพงเพชร,Lopburi=ลพบุรี,Nakhon Nayok=นครนายก,Nakhon Pathom=นครปฐม,Nakhon Sawan=นครสวรรค์/ปากน้ำโพ,Nonthaburi=นนทบุรี/นนท์/เมืองนนท์,Pathum Thani=ปทุมธานี/ปทุม,Phetchabun=เพชรบูรณ์,Phichit=พิจิตร,Phitsanulok=พิษณุโลก/พิดโลก,Samut Prakan=สมุทรปราการ,Samut Sakhon=สมุทรสาคร,Samut Songkhram=สมุทรสงคราม,Saraburi=สระบุรี,Sing Buri=สิงห์บุรี,Sukhothai=สุโขทัย,Suphan Buri=สุพรรณบุรี/สุพรรณ,Uthai Thani=อุทัยธานี/อุทัย',
  east: 'Chachoengsao=ฉะเชิงเทรา,Chanthaburi=จันทบุรี/จันท์,Chonburi=ชลบุรี/เมืองชล,Prachinburi=ปราจีนบุรี/ปราจีน,Rayong=ระยอง,Sa Kaeo=สระแก้ว,Trat=ตราด',
  west: 'Kanchanaburi=กาญจนบุรี/กาญจน์/เมืองกาญจน์,Phetchaburi=เพชรบุรี/เมืองเพชร,Prachuap Khiri Khan=ประจวบคีรีขันธ์/ประจวบ/ประจวบฯ,Ratchaburi=ราชบุรี,Tak=ตาก/เมืองตาก',
  south: 'Chumphon=ชุมพร,Krabi=กระบี่,Nakhon Si Thammarat=นครศรีธรรมราช/นครศรี/นครศรีฯ,Narathiwat=นราธิวาส,Pattani=ปัตตานี,Phang Nga=พังงา,Phatthalung=พัทลุง,Phuket=ภูเก็ต,Ranong=ระนอง,Satun=สตูล,Songkhla=สงขลา,Surat Thani=สุราษฎร์ธานี/สุราษฎร์/สุราษฎร์ฯ,Trang=ตรัง/เมืองตรัง,Yala=ยะลา',
}

export interface Province {
  names: Both
  region: Region
  /** Everything people type for it, in small letters. */
  called: readonly string[]
}

const nicknames = (en: string): string[] => Object.entries(ALSO_CALLED).flatMap(([typed, town]) => (town === en ? [typed] : []))

export const PROVINCES: readonly Province[] = REGIONS.flatMap((region) =>
  BY_REGION[region].split(',').map((x) => {
    const [en, rest] = x.split('=')
    const [th, ...also] = rest.split('/')
    return { names: { en, th }, region, called: [en, th, ...also, ...nicknames(en), ...(en === 'Songkhla' ? ['หาดใหญ่', 'Hat Yai'] : [])].map((s) => s.toLowerCase()) }
  }),
)

const flat = (s: string) => s.toLowerCase().replace(/[^a-z\u0e00-\u0e7f]/g, '')

/** The province a Thai place is in, from its region: "Mueang Nan, Nan". */
export function provinceOf(p: Place): Province | undefined {
  if (p.country !== 'thailand') return undefined
  // The province comes last, whatever stands in brackets after it.
  const parts = p.region.en.replace(/\([^)]*\)/g, '').split(',').map((x) => flat(x.replace(/^\s*Mueang /i, ''))).reverse()
  for (const part of parts) {
    const found = PROVINCES.find((x) => part && part.endsWith(flat(x.names.en)))
    if (found) return found
  }
  return PROVINCES.find((x) => p.region.th.includes(x.names.th))
}

/** The province somebody typed the name of, with or without the word for province in front. */
export function provinceNamed(query: string): Province | undefined {
  const q = query.trim().toLowerCase().replace(/^(?:จังหวัด|จ\.)\s*/, '').replace(/\s+province$/, '')
  return q ? PROVINCES.find((x) => x.called.includes(q)) : undefined
}

/** What else people call an area the search knows by this name: ["โคราช", "korat"] for "Nakhon Ratchasima". */
export function alsoCalled(area: string): readonly string[] {
  const a = area.toLowerCase()
  return PROVINCES.find((x) => x.names.en.toLowerCase() === a || x.names.th === area)?.called ?? []
}
