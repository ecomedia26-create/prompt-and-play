import { FIELDS } from '../data/playground'
import { BRAND } from './brand'

// הפוסטר של "העסק שלכם, על הבמה": המראות, הטקסט והציור על קנבס.
// משמש גם את התחנה עצמה וגם את המסך של מי שקיבל פוסטר בקישור.

export type Look = { id: string; label: string; bg: [string, string]; ink: string; accent: string; chip: string }

export const LOOKS: Look[] = [
  { id: 'night', label: 'לילה ניאון', bg: ['#141846', '#3b1a78'], ink: '#ffffff', accent: '#2EE6D0', chip: '#FFD23F' },
  { id: 'sun', label: 'שמש', bg: ['#FFD23F', '#ff9f1c'], ink: '#141846', accent: '#141846', chip: '#ffffff' },
  { id: 'cream', label: 'קרם נקי', bg: ['#f6f1e7', '#eadfca'], ink: '#1f2a24', accent: '#2f7d5b', chip: '#1f2a24' },
]

export function lineFor(fieldId: string) {
  const f = FIELDS.find((x) => x.id === fieldId) ?? FIELDS[0]
  return { top: f.thing, bottom: `מחפשים "${f.search}"? אנחנו כאן` }
}

// שובר שם ארוך לשורות, לפי רוחב נמדד בקנבס
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (ctx.measureText(next).width > maxWidth && cur) {
      lines.push(cur)
      cur = w
    } else cur = next
  }
  if (cur) lines.push(cur)
  return lines
}

export async function drawPoster(name: string, fieldId: string, look: Look) {
  const W = 1080
  const H = 1350
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  if (!ctx) return null
  if (document.fonts?.load) {
    await Promise.all([document.fonts.load('800 120px Rubik'), document.fonts.load('700 44px Heebo')]).catch(() => undefined)
  }
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, look.bg[0])
  g.addColorStop(1, look.bg[1])
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  // עיגולי אור עדינים. במראות הבהירים האור לבן, כי צבע המבטא הכהה נראה שם כמו כתם
  const glow = look.id === 'sun' || look.id === 'cream' ? '#FFFFFF' : look.accent
  for (const [x, y, r, a] of [
    [180, 220, 360, 0.22],
    [920, 1120, 420, 0.18],
  ] as const) {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r)
    rg.addColorStop(0, glow)
    rg.addColorStop(1, `${glow}00`)
    ctx.globalAlpha = a
    ctx.fillStyle = rg
    ctx.fillRect(0, 0, W, H)
  }
  ctx.globalAlpha = 1
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const { top, bottom } = lineFor(fieldId)

  // תגית עליונה
  ctx.font = '700 40px Heebo, sans-serif'
  const chipW = ctx.measureText(top).width + 80
  ctx.fillStyle = look.chip
  const cx = (W - chipW) / 2
  ctx.beginPath()
  ctx.roundRect(cx, 250, chipW, 84, 42)
  ctx.fill()
  ctx.fillStyle = look.id === 'sun' ? '#141846' : look.id === 'cream' ? '#f6f1e7' : '#141846'
  ctx.fillText(top, W / 2, 294)

  // שם העסק: מקטינים עד שכל השם נכנס בשתי שורות, ולא חותכים מילים
  let size = 170
  let lines: string[] = []
  do {
    ctx.font = `800 ${size}px Rubik, Heebo, sans-serif`
    lines = wrap(ctx, name, W - 160)
    size -= 10
  } while (size > 50 && (lines.length > 2 || lines.some((l) => ctx.measureText(l).width > W - 160)))
  size += 10
  ctx.fillStyle = look.ink
  const lh = size * 1.08
  const y0 = 640 - ((lines.length - 1) * lh) / 2
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * lh))

  // קו מבטא
  ctx.fillStyle = look.accent
  ctx.beginPath()
  ctx.roundRect(W / 2 - 110, y0 + lines.length * lh - lh / 2 + 24, 220, 12, 6)
  ctx.fill()

  ctx.fillStyle = look.ink
  ctx.globalAlpha = 0.85
  ctx.font = '500 46px Heebo, sans-serif'
  ctx.fillText(bottom, W / 2, 930)
  ctx.globalAlpha = 1

  // חותמת
  ctx.font = '700 34px Heebo, sans-serif'
  ctx.fillStyle = look.accent
  ctx.fillText('נוצר במגרש של נוגה, אקו מדיה', W / 2, 1186)
  // כתובת האתר, כדי שמי שקיבל את הפוסטר יוכל להכין אחד משלו
  ctx.direction = 'ltr'
  ctx.font = '800 48px Rubik, Heebo, sans-serif'
  ctx.fillText(BRAND.appDisplay, W / 2, 1250)
  return c
}

export function savePoster(c: HTMLCanvasElement) {
  const a = document.createElement('a')
  a.href = c.toDataURL('image/png')
  a.download = 'poster.png'
  a.click()
}
