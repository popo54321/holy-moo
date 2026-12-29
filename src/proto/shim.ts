import { inPcFrame, PC_NAME } from './pc.ts'

// Where the page may keep nothing (some browsers block storage in a page inside another), the prototype keeps
// its choices in memory for the visit. Imported first in main.tsx, before anything reads the storage.
if (import.meta.env?.VITE_PROTO === '1') {
  let ok = false
  try {
    localStorage.setItem('bazi.proto.test', '1')
    localStorage.removeItem('bazi.proto.test')
    ok = true
  } catch {
    // blocked
  }
  if (!ok) {
    // The page's own name outlives a reload, so a fresh start as a new person holds even here.
    const NAME = inPcFrame ? `${PC_NAME}:` : 'moo:'
    let before: [string, string][] = []
    try {
      if (window.name.startsWith(NAME)) before = JSON.parse(window.name.slice(NAME.length))
    } catch {
      // not ours
    }
    const kept = new Map<string, string>(before)
    const save = () => {
      window.name = NAME + JSON.stringify([...kept])
    }
    const memory = {
      getItem: (k: string) => kept.get(k) ?? null,
      setItem: (k: string, v: string) => {
        kept.set(k, String(v))
        save()
      },
      removeItem: (k: string) => {
        kept.delete(k)
        save()
      },
      clear: () => {
        kept.clear()
        save()
      },
      key: (i: number) => [...kept.keys()][i] ?? null,
      get length() {
        return kept.size
      },
    }
    try {
      Object.defineProperty(window, 'localStorage', { value: memory, configurable: true })
    } catch {
      // nothing more to try: the app then holds each choice for the visit where it can
    }
  }
}
