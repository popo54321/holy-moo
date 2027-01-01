// Charms (ROADMAP step 13): charms and amulets by wish and tradition, lucky stones and gems, and
// how to make your own lucky bracelet. One tab, loaded when first opened.
import type { SectionModule } from '../types.ts'

export const charms: SectionModule = {
  id: 'charms',
  name: { en: 'Charms', th: 'เครื่องราง' },
  note: { en: 'Charms and amulets, lucky stones, and how to make your own bracelet', th: 'เครื่องราง หินมงคล และวิธีร้อยกำไลมงคลของตัวเอง' },
  arts: [],
  tabs: [
    {
      id: 'charms',
      label: { en: 'Charms', th: 'เครื่องราง' },
      icon: '💎',
      note: { en: 'Charms by wish, stones and a bracelet maker', th: 'เครื่องรางตามเรื่องที่ขอ หินมงคล และร้อยกำไล' },
    },
  ],
}
