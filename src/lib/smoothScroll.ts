import Lenis from 'lenis'
import { isGiftHash, readGift } from './gift'

// גלילה חלקה ואינרטית במחשב (במובייל נשארת הגלילה הטבעית)
let lenis: Lenis | null = null

export function startSmoothScroll() {
  lenis = new Lenis({ autoRaf: true, lerp: 0.09, anchors: true })
  return () => {
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el)
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// קישור ישיר לחלק באתר (למשל /#ads): קפיצה מיידית אחרי שהעמוד נבנה ומדד את עצמו.
// קופצים פעמיים, כי גובה החלקים (גופנים, הגלילה הצידית) מתייצב רק אחרי רגע
export function jumpToHash() {
  // קישור של פוסטר במתנה נפתח במסך משלו. אם הוא לא תקין, מגיעים לתחנת הפוסטר הרגילה
  const gift = isGiftHash(window.location.hash)
  if (gift && readGift(window.location.hash)) return
  let id = ''
  try {
    id = gift ? 'your-name' : decodeURIComponent(window.location.hash.slice(1))
  } catch {
    // קישור פגום לא מפיל את העמוד, פשוט נשארים למעלה
  }
  if (!id || id === 'privacy' || id === 'terms') return
  const jump = () => {
    const el = document.getElementById(id)
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(el).scrollMarginTop || '0')
    lenis?.resize()
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true })
    else window.scrollTo({ top, behavior: 'instant' })
  }
  const timers = [400, 1200].map((ms) => setTimeout(jump, ms))
  return () => timers.forEach(clearTimeout)
}
