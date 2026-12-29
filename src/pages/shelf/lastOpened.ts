// The entry opened last from a list, so that a list that starts short is long enough to come back to its card.
let last: string | null = null
export const lastOpened = (): string | null => last
export const setLastOpened = (id: string | null): void => {
  last = id
}
