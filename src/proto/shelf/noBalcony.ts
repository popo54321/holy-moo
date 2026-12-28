// A condo whose balcony stays shut, once its own door's direction is known (Mei's fault 1): today's version still
// reads the balcony too, from a direction the form filled in by itself. The new version leaves that reading out.
import type { Home } from '../../arts/flyingstars/homes.ts'
import { isNew } from '../proto.ts'

export const withoutBalcony = (h: Home): boolean => isNew() && h.kind === 'condo' && !!h.shut && h.door !== undefined

/** The home as the written reading should see it. */
export const asRead = (h: Home): Home => {
  if (!withoutBalcony(h)) return h
  const { door, shut: _, ...rest } = h
  return h.entrance === undefined ? { ...rest, facing: door! } : { ...h, facing: door! }
}
