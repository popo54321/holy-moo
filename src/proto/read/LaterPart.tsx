// A part of a long shelf page: open as today, and in the prototype's new version closed to its title.
import type { ComponentProps } from 'react'
import { Part } from '../../pages/shelf/Shelf.tsx'
import { Fold } from '../../shared/answer/Fold.tsx'
import { isNew } from '../proto.ts'
import './read.css'

export function LaterPart(props: ComponentProps<typeof Part>) {
  if (!isNew()) return <Part {...props} />
  return (
    <Fold title={props.title} eager className="proto-later">
      <Part {...props} />
    </Fold>
  )
}
