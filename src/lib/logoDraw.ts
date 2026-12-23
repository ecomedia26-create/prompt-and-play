// ציור לוגו על קנבס: שש תבניות, אותה פונקציה לתצוגה ולהורדה.
// הכול מצויר במרחב של 1000 על 1000 ומוקטן לגודל הקנבס.

export type LogoFont = { id: string; label: string; family: string; weight: number }
export type LogoPalette = { id: string; label: string; ink: string; accent: string; onAccent: string; paper: string }
export type LogoMode = 'light' | 'dark' | 'clear'

export type LogoSpec = {
  name: string
  tagline: string
  font: LogoFont
  pal: LogoPalette
  // מסכה שחורה של הסמל, או null כשבוחרים באות הראשונה
  icon: HTMLCanvasElement | null
}

export const LOGO_FONTS: LogoFont[] = [
  { id: 'rubik', label: 'עגול ומודרני', family: 'Rubik', weight: 800 },
  { id: 'secular', label: 'חזק ונקי', family: 'Secular One', weight: 400 },
  { id: 'frank', label: 'קלאסי ויוקרתי', family: 'Frank Ruhl Libre', weight: 700 },
  { id: 'suez', label: 'חם ועבה', family: 'Suez One', weight: 400 },
  { id: 'karantina', label: 'צר ובולט', family: 'Karantina', weight: 700 },
  { id: 'heebo', label: 'פשוט וברור', family: 'Heebo', weight: 700 },
]

export const LOGO_PALETTES: LogoPalette[] = [
  { id: 'night', label: 'לילה וטורקיז', ink: '#141846', accent: '#2EE6D0', onAccent: '#141846', paper: '#F6F7FB' },
  { id: 'forest', label: 'ירוק וחול', ink: '#1F3D2E', accent: '#D9A441', onAccent: '#1F3D2E', paper: '#F7F3E8' },
  { id: 'wine', label: 'יין וקרם', ink: '#4A1524', accent: '#C9973F', onAccent: '#FFFFFF', paper: '#FAF4EC' },
  { id: 'coal', label: 'פחם וצהוב', ink: '#1B1B1F', accent: '#FFD23F', onAccent: '#1B1B1F', paper: '#F4F4F2' },
  { id: 'sea', label: 'ים ואלמוג', ink: '#0E3A53', accent: '#FF6B57', onAccent: '#FFFFFF', paper: '#F1F7FA' },
  { id: 'plum', label: 'סגול וורוד', ink: '#3A1D6E', accent: '#FF7AB6', onAccent: '#3A1D6E', paper: '#F8F3FC' },
]

export const LOGO_LAYOUTS = [
  { id: 'stack', label: 'סמל מעל השם' },
  { id: 'side', label: 'סמל לצד השם' },
  { id: 'word', label: 'שם בלבד' },
  { id: 'frame', label: 'מסגרת' },
  { id: 'badge', label: 'חותמת עגולה' },
  { id: 'block', label: 'ריבוע צבע' },
] as const

export type LogoLayout = (typeof LOGO_LAYOUTS)[number]['id']

type Colors = { fg: string; ac: string; onAc: string; bg: string | null }

function colors(pal: LogoPalette, mode: LogoMode): Colors {
  if (mode === 'dark') return { fg: '#FFFFFF', ac: pal.accent, onAc: pal.onAccent, bg: pal.ink }
  return { fg: pal.ink, ac: pal.accent, onAc: pal.onAccent, bg: mode === 'light' ? pal.paper : null }
}

const fam = (f: LogoFont) => `"${f.family}", Heebo, sans-serif`

function fit(ctx: CanvasRenderingContext2D, text: string, f: LogoFont, maxW: number, start: number, min = 40) {
  let size = start
  for (;;) {
    ctx.font = `${f.weight} ${size}px ${fam(f)}`
    if (ctx.measureText(text).width <= maxW || size <= min) return size
    size -= 4
  }
}

function tint(mask: HTMLCanvasElement, size: number, color: string) {
  const c = document.createElement('canvas')
  c.width = c.height = Math.max(2, Math.round(size))
  const x = c.getContext('2d')!
  x.drawImage(mask, 0, 0, c.width, c.height)
  x.globalCompositeOperation = 'source-in'
  x.fillStyle = color
  x.fillRect(0, 0, c.width, c.height)
  return c
}

// הסמל: אייקון, או האות הראשונה של השם בגופן שנבחר.
function glyph(ctx: CanvasRenderingContext2D, s: LogoSpec, cx: number, cy: number, size: number, color: string) {
  if (s.icon) {
    // מציירים בגודל האמיתי של הקנבס כדי שהקו יישאר חד
    const k = ctx.getTransform().a
    const t = tint(s.icon, size * k, color)
    ctx.drawImage(t, cx - size / 2, cy - size / 2, size, size)
    return
  }
  const letter = [...s.name.trim()][0] ?? 'א'
  ctx.save()
  ctx.fillStyle = color
  ctx.font = `${s.font.weight} ${size * 1.15}px ${fam(s.font)}`
  ctx.textBaseline = 'alphabetic'
  const m = ctx.measureText(letter)
  const up = m.actualBoundingBoxAscent
  const down = m.actualBoundingBoxDescent
  ctx.fillText(letter, cx, cy + (up - down) / 2)
  ctx.restore()
}

function tagline(
  ctx: CanvasRenderingContext2D,
  s: LogoSpec,
  x: number,
  y: number,
  maxW: number,
  color: string,
  size = 56,
) {
  const t = s.tagline.trim()
  if (!t) return
  ctx.save()
  ctx.globalAlpha = 0.78
  ctx.fillStyle = color
  const f = { ...LOGO_FONTS[5], weight: 500 }
  fit(ctx, t, f, maxW, size, 26)
  ctx.fillText(t, x, y)
  ctx.restore()
}

export function drawLogo(canvas: HTMLCanvasElement, layout: LogoLayout, s: LogoSpec, mode: LogoMode) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const k = canvas.width / 1000
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(k, 0, 0, k, 0, 0)
  const c = colors(s.pal, mode)
  if (c.bg) {
    ctx.fillStyle = c.bg
    ctx.fillRect(0, 0, 1000, 1000)
  }
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  const name = s.name.trim() || 'שם העסק'
  const has = !!s.tagline.trim()

  if (layout === 'stack') {
    const cy = has ? 330 : 360
    ctx.fillStyle = c.ac
    ctx.beginPath()
    ctx.arc(500, cy, 170, 0, Math.PI * 2)
    ctx.fill()
    glyph(ctx, s, 500, cy, 190, c.onAc)
    ctx.fillStyle = c.fg
    fit(ctx, name, s.font, 820, 150)
    ctx.fillText(name, 500, cy + 300)
    tagline(ctx, s, 500, cy + 420, 760, c.fg)
    return
  }

  if (layout === 'side') {
    // בעברית הסמל מימין והשם משמאלו
    const box = 250
    const gap = 46
    const size = fit(ctx, name, s.font, 580, 150)
    const w = ctx.measureText(name).width
    const total = box + gap + w
    const right = 500 + total / 2
    ctx.fillStyle = c.ac
    ctx.beginPath()
    ctx.roundRect(right - box, 500 - box / 2, box, box, 62)
    ctx.fill()
    glyph(ctx, s, right - box / 2, 500, 150, c.onAc)
    ctx.textAlign = 'right'
    ctx.fillStyle = c.fg
    ctx.font = `${s.font.weight} ${size}px ${fam(s.font)}`
    ctx.fillText(name, right - box - gap, has ? 470 : 500)
    tagline(ctx, s, right - box - gap, 470 + size * 0.62 + 30, Math.max(w, 320), c.fg, 40)
    return
  }

  if (layout === 'word') {
    ctx.fillStyle = c.fg
    const size = fit(ctx, name, s.font, 860, 210)
    ctx.fillText(name, 500, has ? 450 : 480)
    const w = Math.min(ctx.measureText(name).width, 860)
    ctx.fillStyle = c.ac
    ctx.beginPath()
    ctx.roundRect(500 + w / 2 - 150, (has ? 450 : 480) + size * 0.62, 150, 16, 8)
    ctx.fill()
    tagline(ctx, s, 500, (has ? 450 : 480) + size * 0.62 + 90, 800, c.fg)
    return
  }

  if (layout === 'frame') {
    const x = 130
    const y = 310
    const w = 740
    const h = 380
    ctx.strokeStyle = c.fg
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, 40)
    ctx.stroke()
    // פתח במסגרת מעל, והסמל יושב בתוכו
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillRect(500 - 95, y - 14, 190, 28)
    ctx.restore()
    if (c.bg) {
      ctx.fillStyle = c.bg
      ctx.fillRect(500 - 95, y - 14, 190, 28)
    }
    glyph(ctx, s, 500, y, 120, c.ac === c.bg ? c.fg : c.ac)
    ctx.fillStyle = c.fg
    fit(ctx, name, s.font, w - 110, 140)
    ctx.fillText(name, 500, y + h / 2 + 14)
    tagline(ctx, s, 500, y + h + 80, 760, c.fg)
    return
  }

  if (layout === 'badge') {
    ctx.strokeStyle = c.fg
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.arc(500, 500, 410, 0, Math.PI * 2)
    ctx.stroke()
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(500, 500, 375, 0, Math.PI * 2)
    ctx.stroke()
    glyph(ctx, s, 500, 290, 170, c.ac)
    ctx.fillStyle = c.fg
    const size = fit(ctx, name, s.font, 600, 130)
    ctx.fillText(name, 500, 520)
    // קו דק עם נקודה, מתחת לשם
    const ly = 520 + size * 0.62 + 20
    ctx.fillRect(360, ly, 110, 5)
    ctx.fillRect(530, ly, 110, 5)
    ctx.fillStyle = c.ac
    ctx.beginPath()
    ctx.arc(500, ly + 2.5, 11, 0, Math.PI * 2)
    ctx.fill()
    tagline(ctx, s, 500, ly + 75, 480, c.fg, 40)
    return
  }

  // block: ריבוע צבע, כמו סמל של אפליקציה
  ctx.fillStyle = c.ac
  ctx.beginPath()
  ctx.roundRect(140, 140, 720, 720, 120)
  ctx.fill()
  glyph(ctx, s, 500, has ? 370 : 400, 230, c.onAc)
  ctx.fillStyle = c.onAc
  fit(ctx, name, s.font, 600, 120)
  ctx.fillText(name, 500, has ? 620 : 660)
  tagline(ctx, s, 500, 730, 580, c.onAc, 40)
}
