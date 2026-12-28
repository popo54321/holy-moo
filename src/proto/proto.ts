// The prototype of December 2026 (branch prototype-six-testers): today's app and a new arrangement of it
// in one build, with a bar to switch between them. Everything new is behind `isNew()`, and `isNew()` is
// only ever true in a build made with VITE_PROTO=1, so an ordinary build is today's app, unchanged.
import { createStore } from '../core/store/createStore.ts'
import { useStore } from '../core/store/hooks.ts'
import { KEYS } from '../core/store/keys.ts'
import { readJson, writeJson } from '../core/store/storage.ts'

/** This build is the prototype: it shows the bar. */
export const PROTO = import.meta.env?.VITE_PROTO === '1'

export interface ProtoState {
  /** The version on screen. */
  v: 'old' | 'new'
  /** The small labels that say what is new, moved or suggested to go. */
  marks: boolean
}

let cache: ProtoState | null = null
const get = (): ProtoState => {
  if (!cache) {
    const s = PROTO ? readJson<Partial<ProtoState> | null>(KEYS.proto, null) : null
    cache = { v: PROTO && s?.v !== 'old' ? 'new' : 'old', marks: s?.marks !== false }
  }
  return cache
}
const store = createStore(get)

export function setProto(part: Partial<ProtoState>): void {
  cache = { ...get(), ...part }
  writeJson(KEYS.proto, cache)
  store.notify()
}

export const useProto = (): ProtoState => useStore(store)
/** The new version is on screen. Read while drawing: the whole app is drawn afresh when the version changes. */
export const isNew = (): boolean => get().v === 'new'
