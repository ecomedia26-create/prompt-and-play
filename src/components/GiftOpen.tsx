import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Gift as GiftIcon, Pencil, X } from 'lucide-react'
import { isGiftHash, readGift, type Gift } from '../lib/gift'
import { setKitName } from '../lib/kit'
import { setPgField } from '../lib/pgState'
import { LOOKS, drawPoster, savePoster } from '../lib/poster'
import { scrollToId } from '../lib/smoothScroll'

// המסך של מי שקיבל פוסטר בקישור: קודם רואים שמישהו שלח, פותחים, ואז הפוסטר מתגלה.
// כתוב במפורש שהשולח הכין אותו, כדי שלא ייראה כאילו הוא מאיתנו או מהעסק.
export function GiftOpen() {
  const [gift, setGift] = useState<Gift | null>(() => readGift(window.location.hash))
  const [open, setOpen] = useState(false)
  const [poster, setPoster] = useState<HTMLCanvasElement | null>(null)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onHash = () => {
      if (!isGiftHash(window.location.hash)) return
      setOpen(false)
      setPoster(null)
      setGift(readGift(window.location.hash))
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!gift) return
    let live = true
    const look = LOOKS.find((l) => l.id === gift.look) ?? LOOKS[0]
    void drawPoster(gift.name, gift.field, look).then((c) => live && setPoster(c))
    return () => {
      live = false
    }
  }, [gift])

  function close() {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setGift(null)
  }

  useEffect(() => {
    if (!gift) return
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    box.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key !== 'Tab' || !box.current) return
      // הפוקוס נשאר בתוך המסך כל עוד הוא פתוח
      const items = box.current.querySelectorAll<HTMLElement>('button')
      const first = items[0]
      const last = items[items.length - 1]
      const at = document.activeElement
      if (e.shiftKey && (at === first || at === box.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && at === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = before
      window.removeEventListener('keydown', onKey)
    }
  }, [gift])

  if (!gift) return null

  function makeMine() {
    if (!gift) return
    setKitName(gift.name)
    setPgField(gift.field)
    close()
    setTimeout(() => scrollToId('your-name'), 60)
  }

  return (
    <div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-title"
      tabIndex={-1}
      data-lenis-prevent
      className="fixed inset-0 z-[120] overflow-y-auto bg-noga-night text-white outline-none"
    >
      <button
        type="button"
        onClick={close}
        aria-label="סגירה ומעבר לאתר"
        className="absolute start-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
      <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-6 py-14 text-center">
        <h2 id="gift-title" className="font-display text-[clamp(1.6rem,8vw,2.25rem)] font-extrabold leading-tight">
          מישהו הכין לכם משהו
        </h2>
        {!open || !poster ? (
          <>
            <p className="mt-3 text-lg text-white/80">מי ששלח לכם את הקישור הכין את זה לעסק שלכם.</p>
            <motion.button
              type="button"
              onClick={() => setOpen(true)}
              disabled={!poster}
              animate={{ rotate: [-2, 2, -2] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="mt-10 flex aspect-[4/5] w-56 flex-col items-center justify-center gap-5 rounded-[2rem] bg-noga-sun text-noga-night shadow-2xl"
            >
              <GiftIcon className="h-20 w-20" strokeWidth={1.6} aria-hidden="true" />
              <span className="rounded-full bg-noga-night px-6 py-3 text-lg font-bold text-white">לפתוח</span>
            </motion.button>
          </>
        ) : (
          <>
            <motion.img
              src={poster.toDataURL('image/png')}
              alt={`פוסטר עם השם ${gift.name}`}
              initial={{ scale: 0.4, rotate: -14, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 170, damping: 15 }}
              className="mt-6 max-h-[44svh] w-auto rounded-3xl shadow-2xl"
            />
            <div className="mt-6 flex w-full flex-col gap-3">
              <button
                type="button"
                onClick={() => savePoster(poster)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-noga-sun px-6 py-3 text-base font-bold text-noga-night"
              >
                <Download className="h-5 w-5" aria-hidden="true" />
                להוריד את הפוסטר
              </button>
              <button
                type="button"
                onClick={makeMine}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-6 py-3 text-base font-bold"
              >
                <Pencil className="h-5 w-5" aria-hidden="true" />
                לשנות או להכין עוד אחד
              </button>
            </div>
          </>
        )}
        <p className="mt-6 text-sm text-white/70">
          הפוסטר הוכן במגרש של נוגה בידי מי ששלח לכם את הקישור, ולא בידי אקו מדיה. השם לא נשמר אצלנו.
        </p>
      </div>
    </div>
  )
}
