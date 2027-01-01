// A part of a long shelf page: closed to its title.
import type { ComponentProps } from 'react'
import { Part } from '../entries/Shelf.tsx'
import { Fold } from '../../core/ui/answer/Fold.tsx'
import './read.css'

export function LaterPart(props: ComponentProps<typeof Part>) {
  return (
    <Fold title={props.title} eager className="mp-later">
      <Part {...props} />
    </Fold>
  )
}
