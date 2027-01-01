// The words of a rough birth time: a Wednesday by day or by night, and a guess at the hour.
const EN = {
  wedTitle: (name: string) => (name ? `Was ${name} born in the day or at night?` : 'Were you born in the day or at night?'),
  wedWhy: 'In the Thai way, Wednesday has two birth days: day (06:00 to 18:00) and night (18:00 to 06:00). Their lucky colours are different.',
  wedEarly: 'A birth before 06:00 on a Wednesday still counts as Tuesday.',
  wedDay: 'Day',
  wedNight: 'Night',
  notSureShort: 'Not sure',
  roughTitle: 'Do you know roughly when?',
  roughHow: 'It counts as a guess. You can change it under Birth details.',
  rough: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' },
  roughSet: (t: string) => `Using a guess of ${t}. You can change it any time.`,
}

const TH: typeof EN = {
  wedTitle: (name) => (name ? `${name} เกิดกลางวัน หรือ กลางคืน` : 'เกิดกลางวัน หรือ กลางคืน'),
  wedWhy: 'ตำราไทยแยกคนเกิดวันพุธเป็นสองแบบ พุธกลางวัน (06:00–18:00 น.) กับพุธกลางคืน (หลัง 18:00 น. ถึงก่อน 06:00 น.) สีมงคลเป็นคนละชุดกัน',
  wedEarly: 'ถ้าเกิดก่อน 06:00 น. ของเช้าวันพุธ ตำราไทยยังนับเป็นวันอังคาร',
  wedDay: 'กลางวัน',
  wedNight: 'กลางคืน',
  notSureShort: 'ไม่แน่ใจ',
  roughTitle: 'พอจำได้ไหมว่าเกิดช่วงไหน',
  roughHow: 'แอปจะใช้เป็นเวลาที่เดาไว้ก่อน แก้ทีหลังได้ในหน้าข้อมูลวันเกิด',
  rough: { morning: 'เช้า', afternoon: 'บ่าย', evening: 'เย็น', night: 'กลางคืน' },
  roughSet: (t) => `ใช้เวลาที่เดาไว้คือ ${t} น. แก้ได้ตลอด`,
}

export const ROUGH_WORDS = { en: EN, th: TH }
