import { motion } from 'framer-motion'
import { Clapperboard, Download, ImagePlus, Type } from 'lucide-react'

// כניסה ברורה למחולל הרילס, מיד אחרי הפתיחה: מי שמגיע מהטלפון רואה מאיפה מתחילים.
const STEPS = [
  { icon: ImagePlus, text: 'בוחרים תמונות מהטלפון' },
  { icon: Type, text: 'כותבים פתיח ובוחרים סגנון' },
  { icon: Download, text: 'מורידים רילס מוכן' },
]

export function ReelEntry() {
  const go = () => {
    // אם הכתובת כבר על המחולל, אירוע השינוי לא יקפוץ, אז גוללים ידנית.
    if (window.location.hash === '#pg-reel') document.getElementById('playground')?.scrollIntoView()
  }
  return (
    <section aria-labelledby="reel-entry-title" className="px-4 pb-6 pt-2 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        className="mx-auto flex max-w-4xl flex-col items-center gap-5 rounded-[2rem] bg-noga-night p-6 text-center shadow-2xl shadow-[#141846]/40 ring-1 ring-white/15 sm:flex-row sm:p-8 sm:text-right"
      >
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-noga-sun text-noga-night shadow-lg">
          <Clapperboard className="h-8 w-8" aria-hidden="true" />
        </span>
        <div className="flex-1">
          <h2 id="reel-entry-title" className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            רילס מהתמונות שלכם, בדקה
          </h2>
          <ol className="mt-3 flex flex-col gap-2 text-sm font-semibold text-white/85 sm:flex-row sm:flex-wrap sm:gap-x-5">
            {STEPS.map(({ icon: Icon, text }, i) => (
              <li key={text} className="flex items-center justify-center gap-2 sm:justify-start">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-white/15 text-xs font-extrabold text-noga-sun">
                  {i + 1}
                </span>
                <Icon className="h-4 w-4 text-noga-teal" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ol>
        </div>
        <a
          href="#pg-reel"
          onClick={go}
          className="w-full shrink-0 rounded-full bg-noga-teal px-7 py-4 text-center text-base font-extrabold text-ink shadow-lg transition hover:scale-105 sm:w-auto"
        >
          מתחילים עכשיו
        </a>
      </motion.div>
    </section>
  )
}
