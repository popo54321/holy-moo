import { useEffect, useState } from 'react'
import { setLastOpened } from './lastOpened.ts'

/** The entry open over a list, by its id, and a way to open one or go back to the list; both start at the top of the screen. `start`: the entry another page asked for. */
export function useOpenEntry(start: string | null | (() => string | null) = null): [string | null, (id: string | null) => void] {
  const [open, setOpen] = useState(start)
  useEffect(() => () => setLastOpened(null), [])
  return [
    open,
    (id) => {
      if (id) setLastOpened(id)
      setOpen(id)
      window.scrollTo({ top: 0 })
    },
  ]
}
