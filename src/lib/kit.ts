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
  data = {}
  write(DONE_KEY, '')
  write(DATA_KEY, '')
  emit()
}

// מה שהמבקר יצר בכל תחנה, כדי לאסוף הכול ל"דף המותג הראשון"
export type KitData = { palette?: string[]; headline?: string; qr?: string; score?: number; logo?: string }

const DATA_KEY = 'noga-kit-data'

function readData(): KitData {
  try {
    const v = JSON.parse(read(DATA_KEY) || '{}') as KitData
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

let data: KitData = browser ? readData() : {}

export function setKitData(part: KitData) {
  data = { ...data, ...part }
  write(DATA_KEY, JSON.stringify(data))
  emit()
}

const NO_DATA: KitData = {}

export function useKitData(): KitData {
  return useSyncExternalStore(
    subscribe,
    () => data,
    () => NO_DATA,
  )
}

export const KIT_STATIONS = [
  { id: 'name', href: '#your-name', title: 'השם שלכם על הבמה' },
  { id: 'colors', href: '#color-lab', title: 'הצבעים של העסק' },
  { id: 'logo', href: '#logo-lab', title: 'לוגו ראשון' },
  { id: 'post', href: '#post-title', title: 'כותרת לפוסט' },
  { id: 'qr', href: '#qr-lab', title: 'קוד סריקה' },
  { id: 'check', href: '#biz-check', title: 'בדיקת עסק' },
] as const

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
