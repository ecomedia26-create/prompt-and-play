import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { RevealTitle } from './RevealTitle'
import { waLink } from '../lib/brand'

// "מקו ראשון לאתר חי": גוררים קו על המסך ורואים שרטוט הופך לאתר אמיתי שבנינו.
// השרטוט הוא המחשה שנגזרה מצילום האתר עצמו, לא מצב קודם של הלקוח.

const WORKS = [
  { id: 'gate-to-kinneret', label: 'אתר אירוח מול הכינרת' },
  { id: 'matan-ginun', label: 'אתר לעסק גינון' },
]

export function SketchReveal() {
  const [work, setWork] = useState(WORKS[0])
  const [pos, setPos] = useState(55)
  const box = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const moveTo = (clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    moveTo(e.clientX)
  }
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(e.clientX)
  }
  const up = () => {
    dragging.current = false
  }

  return (
    <section id="sketch-reveal" className="relative bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-center text-sm font-bold tracking-[0.2em] text-neon-purple">גררו את הקו</p>
        <RevealTitle className="mt-2 text-center font-display text-3xl font-extrabold text-ink sm:text-5xl">מקו ראשון לאתר חי</RevealTitle>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-ink/70">
          כל אתר שלנו מתחיל בשרטוט. גררו ימינה ושמאלה ותראו איך הוא הופך לאתר אמיתי שעובד.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {WORKS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setWork(w)
                setPos(55)
              }}
              aria-pressed={work.id === w.id}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition sm:text-base ${
                work.id === w.id ? 'bg-ink text-white' : 'border-2 border-ink/15 text-ink hover:border-ink/40'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>

        <div
          ref={box}
          dir="ltr"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="relative mt-8 aspect-[16/10] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-3xl border-4 border-ink shadow-2xl shadow-ink/25"
        >
          <img src={`/work/${work.id}.webp`} alt={`${work.label}, האתר הגמור`} loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <img src={`/work/${work.id}-sketch.webp`} alt="" aria-hidden loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-noga-night/85 px-3 py-1 text-xs font-bold text-noga-teal sm:text-sm">שרטוט</span>
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink sm:text-sm">האתר החי</span>
          <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-noga-sun shadow-[0_0_18px_rgba(255,210,63,.9)]" style={{ left: `${pos}%` }}>
            <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white bg-noga-sun text-ink shadow-lg">
              <MoveHorizontal className="h-5 w-5" aria-hidden />
            </span>
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="כמה מהשרטוט להציג"
          dir="ltr"
          className="sr-only"
        />

        <p className="mt-3 text-center text-sm text-ink/55">השרטוט הוא המחשה של שלב התכנון. האתר עצמו אמיתי וחי.</p>

        <div className="mt-8 text-center">
          <a
            href={waLink('היי נוגה, ראיתי במגרש איך שרטוט הופך לאתר חי. אשמח לשמוע איך זה היה נראה אצלי.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-noga-teal px-7 py-3.5 text-base font-bold text-ink shadow-lg shadow-ink/15 transition hover:brightness-110"
          >
            רוצה לראות את השרטוט של העסק שלי
          </a>
        </div>
      </div>
    </section>
  )
}
