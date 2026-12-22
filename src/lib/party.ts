// קונפטי קל: כל רכיב יכול לבקש חגיגה, והשכבה TouchSparks מציירת אותה.
export type PartyDetail = { x?: number; y?: number; big?: boolean }

export function party(detail: PartyDetail = {}) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<PartyDetail>('noga:party', { detail }))
}
