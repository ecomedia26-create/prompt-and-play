// המנוע של מחולל הרילס: מצייר פריים אחד לפי זמן, גם לתצוגה החיה וגם להקלטה.
// הכול רץ בדפדפן של המבקר. התמונות לא עולות לשום מקום.

export const W = 720
export const H = 1280
export const END_S = 2.8

export type LookId = 'clean' | 'cinema' | 'punch'

export type Look = {
  id: LookId
  label: string
  hint: string
  slideS: number
  fadeS: number
}

export const LOOKS: Look[] = [
  { id: 'clean', label: 'נקי', hint: 'מעברים רכים, טקסט ברור', slideS: 3.2, fadeS: 1.0 },
  { id: 'cinema', label: 'קולנועי', hint: 'תנועה איטית, גוון חם', slideS: 3.8, fadeS: 1.4 },
  { id: 'punch', label: 'אנרגטי', hint: 'קצב מהיר, מעבר בהחלקה', slideS: 2.3, fadeS: 0.6 },
]

export type Prepared = { im: HTMLImageElement; bg: HTMLCanvasElement; tall: boolean }

export type Scene = {
  slides: Prepared[]
  captions: string[]
  hook: string
  brand: string
  endLine: string
  look: Look
}

export function totalSeconds(n: number, look: Look) {
  return n * look.slideS + END_S
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image()
    im.onload = () => res(im)
    im.onerror = rej
    im.src = url
  })
}

// רקע מטושטש לתמונות רוחב: מקטינים מאוד ומגדילים חזרה. עובד בכל דפדפן, בלי פילטרים.
function blurredBackdrop(im: HTMLImageElement) {
  const tiny = document.createElement('canvas')
  tiny.width = 18
  tiny.height = 32
  const tc = tiny.getContext('2d')!
  const s = Math.max(tiny.width / im.width, tiny.height / im.height)
  tc.drawImage(im, (tiny.width - im.width * s) / 2, (tiny.height - im.height * s) / 2, im.width * s, im.height * s)
  const mid = document.createElement('canvas')
  mid.width = 90
  mid.height = 160
  const mc = mid.getContext('2d')!
  mc.imageSmoothingQuality = 'high'
  mc.drawImage(tiny, 0, 0, mid.width, mid.height)
  const bg = document.createElement('canvas')
  bg.width = W
  bg.height = H
  const bc = bg.getContext('2d')!
  bc.imageSmoothingQuality = 'high'
  bc.drawImage(mid, -40, -70, W + 80, H + 140)
  bc.fillStyle = 'rgba(8,10,34,.42)'
  bc.fillRect(0, 0, W, H)
  return bg
}

export async function prepare(url: string): Promise<Prepared> {
  const im = await loadImage(url)
  return { im, bg: blurredBackdrop(im), tall: im.width / im.height <= 0.8 }
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const outCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3)
const inOutCubic = (t: number) => {
  const x = clamp(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}
const outBack = (t: number) => {
  const x = clamp(t) - 1
  return 1 + 2.2 * x * x * x + 1.2 * x * x
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (ctx.measureText(next).width > max && cur) {
      lines.push(cur)
      cur = w
    } else cur = next
  }
  if (cur) lines.push(cur)
  return lines
}

function photo(ctx: CanvasRenderingContext2D, pr: Prepared, p: number, i: number, look: Look) {
  const { im } = pr
  // תנועה במהירות קבועה: המצלמה לא נעצרת בזמן המעבר, וכך התמונות נשפכות אחת לשנייה.
  const e = clamp(p)
  // ארבע תנועות מצלמה שמתחלפות, כדי שלא כל התמונות יזוזו אותו דבר.
  const kind = i % 4
  const amp = look.id === 'punch' ? 0.12 : look.id === 'cinema' ? 0.07 : 0.085
  const zoom = kind === 0 ? 1 + amp * e : kind === 2 ? 1 + amp * (1 - e) : 1 + amp
  const dx = kind === 1 ? (e - 0.5) * 46 : kind === 3 ? (0.5 - e) * 46 : 0

  if (pr.tall) {
    const s = Math.max(W / im.width, H / im.height) * zoom
    ctx.drawImage(im, (W - im.width * s) / 2 + dx, (H - im.height * s) / 2, im.width * s, im.height * s)
    return
  }
  // תמונת רוחב: רקע מטושטש מאותה תמונה, והתמונה עצמה במרכז עם פינות עגולות וצל.
  ctx.drawImage(pr.bg, 0, 0)
  const boxW = W - 56
  const boxH = Math.min(H * 0.6, Math.max(H * 0.42, boxW * (im.height / im.width)))
  const x = (W - boxW) / 2
  const y = H * 0.47 - boxH / 2
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,.45)'
  ctx.shadowBlur = 40
  ctx.shadowOffsetY = 18
  ctx.fillStyle = '#000'
  ctx.beginPath()
  ctx.roundRect(x, y, boxW, boxH, 30)
  ctx.fill()
  ctx.restore()
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, boxW, boxH, 30)
  ctx.clip()
  const s = Math.max(boxW / im.width, boxH / im.height) * zoom
  ctx.drawImage(im, x + (boxW - im.width * s) / 2 + dx, y + (boxH - im.height * s) / 2, im.width * s, im.height * s)
  ctx.restore()
}

function grade(ctx: CanvasRenderingContext2D, look: Look) {
  if (look.id === 'cinema') {
    ctx.fillStyle = 'rgba(255,170,90,.07)'
    ctx.fillRect(0, 0, W, H)
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, look.id === 'cinema' ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.28)')
  ctx.fillStyle = v
  ctx.fillRect(0, 0, W, H)
  const g = ctx.createLinearGradient(0, H * 0.58, 0, H)
  g.addColorStop(0, 'rgba(8,10,34,0)')
  g.addColorStop(1, 'rgba(8,10,34,.78)')
  ctx.fillStyle = g
  ctx.fillRect(0, H * 0.58, W, H * 0.42)
}

function hookText(ctx: CanvasRenderingContext2D, text: string, local: number, look: Look) {
  const a = clamp((local - 0.15) / 0.35) * clamp((look.slideS - 0.1 - local) / 0.3)
  if (a <= 0) return
  const pop = outBack((local - 0.15) / 0.45)
  ctx.save()
  ctx.globalAlpha *= a
  ctx.translate(W / 2, 300)
  ctx.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop)
  if (look.id === 'punch') ctx.rotate(-0.035)
  const size = look.id === 'cinema' ? 62 : 66
  ctx.font = `800 ${size}px Rubik, Heebo, sans-serif`
  const lines = wrap(ctx, text, W - 150)
  const lh = size * 1.22
  const h = lines.length * lh
  if (look.id === 'cinema') {
    ctx.shadowColor = 'rgba(0,0,0,.6)'
    ctx.shadowBlur = 22
    ctx.fillStyle = '#FFFFFF'
    lines.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + lh * (i + 0.5)))
    ctx.shadowBlur = 0
    ctx.fillStyle = '#FFD23F'
    ctx.fillRect(-60 * clamp((local - 0.4) / 0.4), h / 2 + 14, 120 * clamp((local - 0.4) / 0.4), 6)
  } else {
    const w = Math.min(W - 60, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 64)
    ctx.fillStyle = look.id === 'punch' ? '#FFD23F' : '#FFFFFF'
    ctx.shadowColor = 'rgba(0,0,0,.3)'
    ctx.shadowBlur = 26
    ctx.shadowOffsetY = 10
    ctx.beginPath()
    ctx.roundRect(-w / 2, -h / 2 - 22, w, h + 44, look.id === 'punch' ? 18 : 30)
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = '#141846'
    lines.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + lh * (i + 0.5)))
  }
  ctx.restore()
}

function captionText(ctx: CanvasRenderingContext2D, text: string, local: number, look: Look) {
  const a = clamp((local - 0.3) / 0.3) * clamp((look.slideS - look.fadeS - local) / 0.25)
  if (a <= 0) return
  const rise = (1 - outCubic((local - 0.3) / 0.4)) * 26
  ctx.save()
  ctx.globalAlpha *= a
  ctx.translate(W / 2, H - 250 + rise)
  ctx.font = '700 46px Heebo, sans-serif'
  const lines = wrap(ctx, text, W - 150)
  const lh = 60
  const h = lines.length * lh
  if (look.id === 'cinema') {
    ctx.shadowColor = 'rgba(0,0,0,.7)'
    ctx.shadowBlur = 18
    ctx.fillStyle = '#FFFFFF'
  } else {
    const w = Math.min(W - 60, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 56)
    ctx.fillStyle = look.id === 'punch' ? '#141846' : 'rgba(20,24,70,.84)'
    ctx.beginPath()
    ctx.roundRect(-w / 2, -h / 2 - 18, w, h + 36, 26)
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
  }
  lines.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + lh * (i + 0.5)))
  ctx.restore()
}

function endCard(ctx: CanvasRenderingContext2D, sc: Scene, local: number) {
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, '#141846')
  g.addColorStop(1, sc.look.id === 'cinema' ? '#2B1A12' : '#2A1A78')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, 460)
  glow.addColorStop(0, 'rgba(46,230,208,.22)')
  glow.addColorStop(1, 'rgba(46,230,208,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  const bar = outCubic((local - 0.15) / 0.5)
  ctx.fillStyle = '#2EE6D0'
  ctx.fillRect(W / 2 - 55 * bar, H / 2 - 150, 110 * bar, 7)

  const a = clamp((local - 0.25) / 0.4)
  const rise = (1 - outCubic((local - 0.25) / 0.6)) * 40
  ctx.save()
  ctx.globalAlpha *= a
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '800 80px Rubik, Heebo, sans-serif'
  const lines = wrap(ctx, sc.brand.trim() || 'העסק שלכם', W - 120)
  lines.forEach((l, i) => ctx.fillText(l, W / 2, H / 2 - 50 + rise + i * 96))
  ctx.restore()

  const line = sc.endLine.trim()
  if (line) {
    const a2 = clamp((local - 0.7) / 0.4)
    ctx.save()
    ctx.globalAlpha *= a2
    ctx.font = '700 42px Heebo, sans-serif'
    const ls = wrap(ctx, line, W - 140)
    const top = H / 2 - 50 + lines.length * 96 + 24
    ctx.fillStyle = '#FFD23F'
    ls.forEach((l, i) => ctx.fillText(l, W / 2, top + i * 56))
    ctx.restore()
  }
  ctx.font = '500 26px Heebo, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,.55)'
  ctx.fillText('נוצר במגרש של נוגה · אקו מדיה', W / 2, H - 110)
}

function slideLayer(ctx: CanvasRenderingContext2D, sc: Scene, i: number, local: number) {
  const { look } = sc
  if (i >= sc.slides.length) {
    endCard(ctx, sc, local)
    return
  }
  const p = (local + look.fadeS) / (look.slideS + look.fadeS)
  ctx.fillStyle = '#0A0C22'
  ctx.fillRect(0, 0, W, H)
  photo(ctx, sc.slides[i], p, i, look)
  grade(ctx, look)
  if (i === 0 && sc.hook.trim()) hookText(ctx, sc.hook.trim(), local, look)
  const cap = (sc.captions[i] ?? '').trim()
  if (cap) captionText(ctx, cap, local, look)
}

export function drawFrame(ctx: CanvasRenderingContext2D, sc: Scene, sec: number) {
  const { look } = sc
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalAlpha = 1
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const n = sc.slides.length
  const i = Math.min(n, Math.floor(sec / look.slideS))
  const local = sec - i * look.slideS
  const into = local - (look.slideS - look.fadeS)
  if (i >= n || into <= 0) {
    slideLayer(ctx, sc, i, local)
    return
  }
  // המעבר: שתי התמונות זזות יחד. היוצאת ממשיכה בתנועה שלה, והנכנסת מגיעה כבר בתנועה.
  const k = into / look.fadeS
  const nextLocal = into - look.fadeS
  if (look.id === 'punch') {
    // החלקה: התמונה היוצאת נדחפת הצידה והבאה נכנסת צמוד אליה, עם האטה רכה בסוף.
    const e = inOutCubic(k)
    ctx.save()
    ctx.translate(-W * e, 0)
    slideLayer(ctx, sc, i, local)
    ctx.restore()
    ctx.save()
    ctx.translate(W * (1 - e), 0)
    slideLayer(ctx, sc, i + 1, nextLocal)
    ctx.restore()
    return
  }
  // התמוססות עם עומק: היוצאת מתקרבת מעט, והנכנסת מתיישבת למקומה מתוך קירוב קל.
  const x = clamp(k)
  const e = x * x * (3 - 2 * x)
  const grow = look.id === 'cinema' ? 0.07 : 0.05
  ctx.save()
  ctx.translate(W / 2, H / 2)
  ctx.scale(1 + grow * e, 1 + grow * e)
  ctx.translate(-W / 2, -H / 2)
  slideLayer(ctx, sc, i, local)
  ctx.restore()
  ctx.save()
  ctx.globalAlpha = e
  ctx.translate(W / 2, H / 2)
  ctx.scale(1 + grow * (1 - e), 1 + grow * (1 - e))
  ctx.translate(-W / 2, -H / 2)
  slideLayer(ctx, sc, i + 1, nextLocal)
  ctx.restore()
}

export function placeholder(ctx: CanvasRenderingContext2D) {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalAlpha = 1
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, '#1B2060')
  g.addColorStop(1, '#2A1A78')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(255,255,255,.85)'
  ctx.font = '800 58px Rubik, Heebo, sans-serif'
  ctx.fillText('הרילס שלכם', W / 2, H / 2 - 40)
  ctx.font = '500 36px Heebo, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,.6)'
  ctx.fillText('יופיע כאן ברגע שתבחרו תמונות', W / 2, H / 2 + 40)
}

export type Recording = { blob: Blob; ext: string }

const VIDEO_ONLY = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm']
const WITH_AUDIO = [
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
]

// מקליט את הקנבס בזמן אמת. אם נבחר קובץ מוזיקה, הוא מעורבב פנימה עם כניסה ויציאה רכות.
export async function record(
  canvas: HTMLCanvasElement,
  sc: Scene,
  music: File | null,
  onProgress: (p: number) => void,
): Promise<Recording> {
  const ctx = canvas.getContext('2d')!
  await Promise.all([document.fonts.load('700 46px Heebo'), document.fonts.load('800 66px Rubik')])
  const total = totalSeconds(sc.slides.length, sc.look)
  const stream = canvas.captureStream(30)

  let ac: AudioContext | null = null
  let src: AudioBufferSourceNode | null = null
  if (music) {
    ac = new AudioContext()
    const buf = await ac.decodeAudioData(await music.arrayBuffer())
    await ac.resume()
    src = ac.createBufferSource()
    src.buffer = buf
    src.loop = true
    const gain = ac.createGain()
    const t0 = ac.currentTime
    gain.gain.setValueAtTime(0.0001, t0)
    gain.gain.linearRampToValueAtTime(0.9, t0 + 0.6)
    gain.gain.setValueAtTime(0.9, t0 + Math.max(0.7, total - 1.2))
    gain.gain.linearRampToValueAtTime(0.0001, t0 + total)
    const dest = ac.createMediaStreamDestination()
    src.connect(gain).connect(dest)
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t))
  }

  const mime = (music ? WITH_AUDIO : VIDEO_ONLY).find((m) => MediaRecorder.isTypeSupported(m))
  if (!mime) throw new Error('unsupported')
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000, audioBitsPerSecond: 128_000 })
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)

  return new Promise<Recording>((resolve) => {
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      void ac?.close()
      resolve({
        blob: new Blob(chunks, { type: mime.split(';')[0] }),
        ext: mime.startsWith('video/mp4') ? 'mp4' : 'webm',
      })
    }
    drawFrame(ctx, sc, 0)
    const start = performance.now()
    rec.start()
    src?.start()
    const frame = () => {
      const t = (performance.now() - start) / 1000
      if (t >= total) {
        rec.stop()
        return
      }
      drawFrame(ctx, sc, t)
      onProgress(t / total)
      requestAnimationFrame(frame)
    }
    frame()
  })
}
