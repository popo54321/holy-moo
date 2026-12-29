// Opens another tab of a page from inside it: the tabs are drawn afresh on it.
import { useState } from 'react'
import { last } from '../main/tabMemory.ts'

export function useTabs(page: string): [number, (tab: string) => void] {
  const [key, setKey] = useState(0)
  return [
    key,
    (tab) => {
      last.set(page, tab)
      setKey((n) => n + 1)
      window.scrollTo({ top: 0 })
    },
  ]
}
