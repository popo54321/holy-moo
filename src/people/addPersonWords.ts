// The words of "Add a person", and of the line that says whose reading is open.
const EN = {
  addPerson: 'Add a person',
  addTitle: 'Add another person',
  addHow: 'Only the birth date is needed. The rest can come later.',
  save: 'Save this person',
  cancel: 'Cancel',
  added: (name: string, still: string) => `${name} is saved. You’re still looking at ${still}’s reading.`,
  seeTheirs: (name: string) => `See ${name}’s reading`,
  close: 'Close',
  readingNow: (name: string) => `Reading for ${name}`,
  backTo: (name: string) => `Back to ${name}`,
}

const TH: typeof EN = {
  addPerson: 'เพิ่มคน',
  addTitle: 'เพิ่มคนอีกคน',
  addHow: 'ใส่แค่วันเกิดก็พอ ที่เหลือเพิ่มทีหลังได้',
  save: 'บันทึกคนนี้',
  cancel: 'ยกเลิก',
  added: (name, still) => `บันทึก ${name} แล้ว ตอนนี้ยังดูดวงของ ${still} อยู่`,
  seeTheirs: (name) => `ดูดวงของ ${name}`,
  close: 'ปิด',
  readingNow: (name) => `กำลังดูดวงของ ${name}`,
  backTo: (name) => `กลับไปดูของ ${name}`,
}

export const ADD_PERSON_WORDS = { en: EN, th: TH }
