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
    const kept = new Map<string, string>()
    const memory = {
      getItem: (k: string) => kept.get(k) ?? null,
      setItem: (k: string, v: string) => void kept.set(k, String(v)),
      removeItem: (k: string) => void kept.delete(k),
      clear: () => kept.clear(),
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
