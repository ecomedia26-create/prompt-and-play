import { useSyncExternalStore } from 'react'

// תחום נבחר משותף לכל הכלים במגרש, כדי שבחירה בפרזנטור תעבור לכלי הפתוח
const KEY = 'noga-kit-field'
const IDS = ['rest', 'hair', 'build', 'clinic', 'shop', 'events']

function saved() {
  try {
    const v = window.localStorage.getItem(KEY) ?? ''
    return IDS.includes(v) ? v : 'rest'
  } catch {
    return 'rest'
  }
}

// התחום נשמר בדפדפן, כדי שמבקר שחוזר ימשיך מאותה נקודה
let field = typeof window === 'undefined' ? 'rest' : saved()
const subs = new Set<() => void>()

export function setPgField(id: string) {
  field = id
  try {
    window.localStorage.setItem(KEY, id)
  } catch {
    /* אחסון חסום: ממשיכים בלי שמירה */
  }
  subs.forEach((f) => f())
}

export function usePgField(): [string, (id: string) => void] {
  const v = useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => field,
    () => 'rest',
  )
  return [v, setPgField]
}
