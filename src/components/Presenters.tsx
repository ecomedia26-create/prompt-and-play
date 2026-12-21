import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { setPgField } from '../lib/pgState'
import { RevealTitle } from './RevealTitle'

type P = { id: string; name: string; role: string; line: string; field: string; tint: string }

const CAST: P[] = [
  { id: 'tamar', tint: '#FFB38A', name: 'תמר', role: 'מסעדות ובתי קפה', line: 'בית קפה טוב מתחיל בריח. תצלמו אותו.', field: 'rest' },
  { id: 'avi', tint: '#FFD23F', name: 'אבי', role: 'נגרות, שיפוצים ובעלי מקצוע', line: 'בעבודת עץ כל מילימטר מדבר. תנו לעבודה לדבר.', field: 'build' },
  { id: 'maya', tint: '#B8F0E6', name: 'מאיה', role: 'קליניקות, יופי ובריאות', line: 'אנשים מגיעים כשקשה להם. הדף שלכם צריך להיות שקט.', field: 'clinic' },
  { id: 'ido', tint: '#9CC8FF', name: 'עידו', role: 'חנויות אונליין ויוצרי תוכן', line: 'החנות נפתחת בטלפון. תבדקו איך היא נראית שם.', field: 'shop' },
  { id: 'shira', tint: '#F5B8E6', name: 'שירה', role: 'בוטיקים, תכשיטים ואירועים', line: 'אירוע הוא רגע אחד. תצלמו אותו לפני שהוא נגמר.', field: 'events' },
  { id: 'tzipi', tint: '#FFE0A3', name: 'ציפי', role: 'מאפיות ועסקים משפחתיים', line: 'מי שאופה בבית יודע שכל עוגה היא סיפור.', field: 'rest' },
]

function go(p: P) {
  setPgField(p.field)
  window.location.hash = '#pg-hooks'
}

export function Presenters() {
  const [sel, setSel] = useState(0)
  const p = CAST[sel]
  return (
    <section id="cast" className="scroll-mt-24 pb-6 pt-6 sm:pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-wide text-ink/70">הפרזנטורים של נוגה</p>
        <RevealTitle className="mt-2 text-ink [text-shadow:none]">הצוות שהיא יצרה לסרטונים</RevealTitle>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-ink/85">
          לכל תחום יש פרזנטור עם קול ואופי משלו. אלה דמויות שנוגה כתבה, עיצבה ומביימת. בחרו אחד, וכל הכלים במגרש יעברו לתחום שלו.
        </p>

        <div className="card mt-10 rounded-[2rem] p-6 sm:p-10">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,250px)_1fr] md:gap-12">
          <div className="relative mx-auto w-full max-w-[250px]">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-[2.5rem] opacity-70 blur-2xl transition-colors duration-500"
              style={{ background: p.tint }}
            />
            <AnimatePresence mode="wait">
              <motion.img
                key={p.id}
                src={`/presenters/${p.id}-lg.webp`}
                alt={`${p.name}, פרזנטורית של נוגה`}
                width={450}
                height={900}
                initial={{ opacity: 0, scale: 0.94, rotate: -1.5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="relative aspect-[1/2] w-full rounded-[2rem] border-4 border-white object-cover shadow-2xl"
              />
            </AnimatePresence>
          </div>

          <div className="text-center md:text-right">
            <AnimatePresence mode="wait">
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                aria-live="polite"
              >
                <h3 className="font-display text-4xl font-black text-ink">{p.name}</h3>
                <p className="mt-1 text-base font-semibold text-ink/70">{p.role}</p>
                <p className="mt-5 text-2xl font-bold leading-snug text-ink">"{p.line}"</p>
                <button
                  type="button"
                  onClick={() => go(p)}
                  className="mt-6 rounded-full bg-ink px-6 py-3 text-base font-bold text-white transition hover:bg-[#262c78] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noga-teal"
                >
                  הפתיחים של {p.name}
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        </div>

        <ul role="tablist" aria-label="בחירת פרזנטור" className="mt-10 flex flex-wrap justify-center gap-3">
          {CAST.map((c, i) => (
            <li key={c.id} role="presentation">
              <button
                type="button"
                role="tab"
                aria-selected={i === sel}
                onClick={() => setSel(i)}
                className={`flex items-center gap-2 rounded-full border-2 py-1.5 pe-4 ps-1.5 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noga-teal ${
                  i === sel ? 'border-ink bg-ink text-white' : 'border-ink/20 bg-white/70 text-ink hover:border-ink/50'
                }`}
              >
                <img src={`/presenters/${c.id}.webp`} alt="" width={36} height={36} loading="lazy" className="h-9 w-9 rounded-full object-cover" />
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
