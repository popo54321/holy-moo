// Which tab each page has open, for this visit, and which one another page asked for.
export const last = new Map<string, string>()
export const asked = new Map<string, string>()
/** Open `page` on `tab` next time it is drawn. */
export const askTab = (page: string, tab: string): void => void asked.set(page, tab)
/** Forget which tabs were open (a new person, a new version). */
export const forgetTabs = (): void => last.clear()
