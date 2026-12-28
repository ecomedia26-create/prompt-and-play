import { FIELDS } from '../data/playground'
import { BRAND } from './brand'
import { KIT_NAME_MAX } from './kit'
import { isPolite } from './politeName'
import { LOOKS } from './poster'

// "מישהו הכין לכם משהו": פוסטר שנשלח בקישור. כל המידע נמצא אחרי ה-# בקישור עצמו,
// ולכן הוא לא מגיע לשרת ולא נשמר בשום מקום.

export type Gift = { name: string; field: string; look: string }

const PREFIX = '#g='
const MAX_HASH = 260

export const isGiftHash = (hash: string) => hash.startsWith(PREFIX)

// השם מגיע מהגולש, ולכן נשארים רק אותיות, ספרות וסימנים שיש בשמות של עסקים.
// נקודה, לוכסן ונקודתיים יורדים כדי שלא ייווצר קישור, ורצף ספרות ארוך יורד כדי שלא ייווצר טלפון.
export function cleanName(raw: string) {
  const name = raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N} "'’׳״&+!-]/gu, ' ')
    .replace(/\p{N}(?:[ -]?\p{N}){5,}/gu, ' ')
    .replace(/\p{M}{3,}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
  return [...name].slice(0, KIT_NAME_MAX).join('').trim()
}

function encode(text: string) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

function decode(code: string) {
  const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

export function giftUrl({ name, field, look }: Gift) {
  const clean = cleanName(name)
  return clean.length > 1 && isPolite(clean) ? `${BRAND.appUrl}/${PREFIX}${field}.${look}.${encode(clean)}` : null
}

// קישור פגום, ארוך מדי, עם תחום ומראה שלא קיימים או עם שם פוגעני: רואים את תחנת הפוסטר הרגילה, בלי השם
export function readGift(hash: string): Gift | null {
  if (!isGiftHash(hash) || hash.length > MAX_HASH) return null
  const [field, look, code] = hash.slice(PREFIX.length).split('.')
  if (!code || !FIELDS.some((f) => f.id === field) || !LOOKS.some((l) => l.id === look)) return null
  try {
    const name = cleanName(decode(code))
    return name.length > 1 && isPolite(name) ? { name, field, look } : null
  } catch {
    return null
  }
}

// לסטטיסטיקה: בלי מה שאחרי ה-#, ופתיחה של פוסטר במתנה נספרת ככתובת נפרדת
export function countableUrl(url: string) {
  const [base, hash = ''] = url.split('#')
  return isGiftHash(`#${hash}`) ? new URL('/gift', base).href : base
}
