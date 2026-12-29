import { useLayoutEffect, useRef } from 'react'
import { useLayout } from '../../app/layout.ts'

/** On a phone the box goes to the top of the screen as soon as something is typed, so the results stand between it and the keyboard. */
export function useBoxOnTop(value: string) {
  const box = useRef<HTMLLabelElement>(null)
  const phone = useLayout() !== 'computer'
  const before = useRef(value)
  useLayoutEffect(() => {
    const typed = before.current !== value && !!value.trim()
    before.current = value
    if (typed && phone) box.current?.scrollIntoView?.({ block: 'start' })
  }, [value, phone])
  return box
}
