import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { PROPRIETARY, SKILLS } from '../data/skills'
import { useIsTouch, usePrefersReducedMotion } from '../hooks/useIsTouch'
import { useA11y } from '../lib/a11y'
import { goToLibrary, setSearch, useSearch } from '../lib/search'
import { useSound } from '../lib/sound'

// רק הפרומפטים הפתוחים נספרים כ"חינם"; סקילי ה-5D נעולים
const FREE = SKILLS.filter((s) => !PROPRIETARY.has(s.category)).length

const EXAMPLES = ['לכתוב פוסט שמוכר', 'תסריט לרילס', 'בוט וואטסאפ ללידים', 'הצעת מחיר ללקוח']

// גיבור: שורה אחת שמסבירה מה יש כאן, וחיפוש גדול כפעולה הראשית
export function Hero() {
  const query = useSearch()
  const { play } = useSound()
  const touch = useIsTouch()
  const { calm } = useA11y()
  const prefersReduced = usePrefersReducedMotion()
  const still = calm || prefersReduced
  const narrow = typeof window !== 'undefined' && window.innerWidth < 480

  // גלילה: התוכן מתרחק לאט ונמוג, כאילו הגולש עף למעלה דרך העננים
  const { scrollY } = useScroll()
  const lift = useTransform(scrollY, [0, 500], [0, -120])
  const fade = useTransform(scrollY, [0, 420], [1, 0.15])
  const blur = useTransform(scrollY, [0, 420], ['blur(0px)', 'blur(6px)'])

  // עכבר: הכותרת נוטה ומרחפת בעדינות לכיוון הסמן
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotY = useSpring(useTransform(mx, [-1, 1], [-4, 4]), { stiffness: 80, damping: 18 })
  const rotX = useSpring(useTransform(my, [-1, 1], [3, -3]), { stiffness: 80, damping: 18 })
  const shiftX = useSpring(useTransform(mx, [-1, 1], [-8, 8]), { stiffness: 80, damping: 18 })
  useEffect(() => {
    if (touch || still) return
    const move = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1)
      my.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [touch, still, mx, my])

  // וידאו הרקע נטען רק אחרי שהעמוד עלה, כדי לא לעכב את המסך הראשון בנייד
  const [showVideo, setShowVideo] = useState(false)
  useEffect(() => {
    if (still) return
    const t = window.setTimeout(() => setShowVideo(true), 600)
    return () => window.clearTimeout(t)
  }, [still])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    play('click')
    goToLibrary()
  }

  return (
    <section id="top" className="relative overflow-hidden pt-36 pb-12 sm:pt-44 sm:pb-16">
      {/* רקע: עבודות אמיתיות של הסטודיו רצות מאחורי הכותרת, מתחת לשכבת צבע ששומרת על קריאות */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <img src="/videos/hero-loop.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        {showVideo && !still && (
          <video
            src="/videos/hero-loop.mp4"
            poster="/videos/hero-loop.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#141846]/70 via-[#2a1a78]/40 to-[#141846]/85" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(46,230,208,.18),transparent_60%)]" />
      </div>
      <motion.div style={{ y: lift, opacity: fade, filter: blur }} className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
        <motion.a
          href="#playground"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mx-auto mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-[#141846]/45 py-1.5 pe-4 ps-1.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-[#141846]/65"
        >
          <img src="/noga.webp" alt="" aria-hidden width={32} height={32} className="h-8 w-8 rounded-full border-2 border-noga-teal object-cover object-top" />
          <span>המגרש של נוגה: כלים ליצירה, בלי עלות</span>
          <span aria-hidden className="text-noga-teal">←</span>
        </motion.a>
        <div className="[perspective:900px]">
          <motion.h1
            dir="ltr"
            style={{ rotateX: rotX, rotateY: rotY, x: shiftX }}
            className="font-display text-5xl font-extrabold leading-none tracking-tight [text-shadow:0_2px_18px_rgba(18,20,70,.35)] sm:text-7xl lg:text-8xl"
          >
            {['Prompt', '&', 'Play'].map((w, i) => (
              <motion.span
                key={w}
                initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.1 + i * 0.14, type: 'spring', stiffness: 110, damping: 16 }}
                className={`inline-block ${w === '&' ? 'mx-3 bg-gradient-to-b from-noga-teal to-noga-sun bg-clip-text font-light text-transparent' : ''}`}
              >
                {w}
              </motion.span>
            ))}
          </motion.h1>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mx-auto mt-5 max-w-xl text-xl font-medium leading-snug text-white [text-shadow:0_1px_10px_rgba(18,20,70,.45)] sm:text-2xl"
        >
          רילס, לוגו, צבעים וכותרות לעסק שלכם. יוצרים בדקה, בלי הרשמה ובלי עלות.
        </motion.p>

        <motion.form
          role="search"
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mx-auto mt-8 flex max-w-2xl items-center gap-2 rounded-full bg-white p-1.5 shadow-xl shadow-[#141846]/25 sm:p-2"
        >
          <Search className="ms-3 h-5 w-5 shrink-0 text-[#4a4f9c] sm:h-6 sm:w-6" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={narrow ? 'מה העסק שלכם צריך?' : 'מה תרצו לעשות היום לעסק שלכם?'}
            aria-label="חיפוש פרומפט"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-[#141846] outline-none placeholder:text-[#141846]/45 sm:text-lg"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-[#1c2160] px-5 py-2.5 font-bold text-white transition hover:bg-[#262c78] sm:px-7 sm:py-3"
          >
            חיפוש
          </button>
        </motion.form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-5 flex flex-wrap justify-center gap-2"
        >
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                play('click')
                setSearch(ex)
                goToLibrary()
              }}
              className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20"
            >
              {ex}
            </button>
          ))}
        </motion.div>

        <motion.a
          href="#playground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65 }}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-noga-teal px-6 py-3 text-base font-bold text-ink shadow-lg shadow-[#141846]/25 transition hover:brightness-110"
        >
          לשחק עם נוגה: רילס, תסריטים, ביו וצבעים
        </motion.a>

        <motion.a
          href="https://www.ecomedia.co.il/calculator"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-4 block text-sm font-bold underline-offset-4 hover:underline text-white transition hover:bg-white/15 sm:text-base"
        >
          צריכים סרטון או אתר לעסק? קבלו הצעת מחיר
          <span aria-hidden="true">←</span>
        </motion.a>

        <p className="mt-6 text-sm text-white/85">{FREE} פרומפטים · בעברית · בלי הרשמה · מבית אקו מדיה</p>
      </motion.div>
    </section>
  )
}
