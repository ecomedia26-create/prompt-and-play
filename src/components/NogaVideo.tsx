import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { RevealTitle } from './RevealTitle'

export function NogaVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  function toggle() {
    const v = ref.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
    if (!v.muted) void v.play()
  }

  return (
    <section
      id="noga-video"
      dir="rtl"
      className="relative scroll-mt-24 overflow-hidden bg-noga-night py-14 sm:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-neon-purple/25 blur-[90px]" />
        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-noga-teal/20 blur-[90px]" />
      </div>

      <div className="relative mx-auto grid max-w-5xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div className="order-2 text-center lg:order-1 lg:text-right">
          <p className="text-sm font-semibold tracking-[0.2em] text-noga-teal">הכירו את נוגה</p>
          <RevealTitle className="mt-2 text-white [text-shadow:0_2px_30px_rgba(46,230,208,0.25)]">
            רגע, שנוגה תספר
          </RevealTitle>
          <p className="mx-auto mt-4 max-w-md text-base text-white/75 sm:text-lg lg:mx-0">
            נוגה היא ראש היצירה של אקו מדיה. המגרש הזה הוא שלה, מלא כלים בלי עלות שתוכלו לשחק בהם ולהוציא מהם תוכן אמיתי לעסק.
          </p>
          <a
            href="#playground"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-noga-teal px-6 py-3 text-base font-bold text-noga-night shadow-lg transition hover:brightness-110"
          >
            קדימה, בואו נשחק
            <span aria-hidden>←</span>
          </a>
        </div>

        <div className="order-1 flex justify-center lg:order-2">
          <div className="relative w-full max-w-[280px]">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-[2.4rem] bg-gradient-to-br from-noga-teal/40 via-noga-sun/30 to-neon-purple/40 blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative rounded-[2rem] bg-gradient-to-br from-noga-teal via-noga-sun to-neon-purple p-[3px] shadow-2xl"
            >
              <div className="relative overflow-hidden rounded-[1.8rem] bg-black">
                <video
                  ref={ref}
                  src="/videos/noga-intro.mp4?v=1"
                  poster="/videos/noga-intro.jpg?v=1"
                  className="aspect-[9/16] w-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={muted ? 'הפעלת קול' : 'השתקה'}
                  className="absolute bottom-3 left-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-noga-night/70 text-white backdrop-blur transition hover:bg-noga-night"
                >
                  {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
