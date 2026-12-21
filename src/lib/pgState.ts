import { useSyncExternalStore } from 'react'

// תחום נבחר משותף לכל הכלים במגרש, כדי שבחירה בפרזנטור תעבור לכלי הפתוח
let field = 'rest'
const subs = new Set<() => void>()

export function setPgField(id: string) {
  field = id
  subs.forEach((f) => f())
}

export function usePgField(): [string, (id: string) => void] {
  const v = useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => field,
    () => field,
  )
  return [v, setPgField]
}
