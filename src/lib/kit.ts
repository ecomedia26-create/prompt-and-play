import { useSyncExternalStore } from 'react'

// "ערכת פתיחה לעסק": שם העסק נכתב פעם אחת ועובר לכל הכלים,
// ותחנות שהושלמו נשמרות בדפדפן של המבקר בלבד.

const NAME_KEY = 'noga-kit-name'
const DONE_KEY = 'noga-kit-done'
export const KIT_NAME_MAX = 26

function read(key: string) {
  try {
    return window.localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* אחסון חסום: הערכה עובדת בלי שמירה */
  }
}

const browser = typeof window !== 'undefined'
let name = browser ? read(NAME_KEY).slice(0, KIT_NAME_MAX) : ''
let done: string[] = browser ? read(DONE_KEY).split(',').filter(Boolean) : []
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const subscribe = (cb: () => void) => {
  subs.add(cb)
  return () => {
    subs.delete(cb)
  }
}

export function setKitName(value: string) {
  name = value.slice(0, KIT_NAME_MAX)
  write(NAME_KEY, name)
  emit()
}

export function markKitDone(id: string) {
  if (done.includes(id)) return
  done = [...done, id]
  write(DONE_KEY, done.join(','))
  emit()
}

export function resetKit() {
  done = []
  write(DONE_KEY, '')
  emit()
}

export function useKitName(): [string, (value: string) => void] {
  const v = useSyncExternalStore(
    subscribe,
    () => name,
    () => '',
  )
  return [v, setKitName]
}

const EMPTY: string[] = []

export function useKitDone(): string[] {
  return useSyncExternalStore(
    subscribe,
    () => done,
    () => EMPTY,
  )
}
