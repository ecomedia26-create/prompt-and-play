import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, MessageCircle, RotateCcw, X } from 'lucide-react'
import { RevealTitle } from './RevealTitle'
import { waLink } from '../lib/brand'
import { party } from '../lib/party'
import { markKitDone, setKitData } from '../lib/kit'
import { KitNext } from './KitNext'

// "בדיקת עסק בחצי דקה": חמש שאלות כן/לא, הערכה מהירה ושלושה צעדים. הכול בדפדפן, בלי שמירת נתונים.

type Q = { id: string; ask: string; fix: string; short: string }

const QUESTIONS: Q[] = [
  { id: 'site', ask: 'יש לעסק אתר משלו?', short: 'אתר', fix: 'אתר קטן וברור, עם מה שאתם עושים ואיך מגיעים אליכם.' },
  { id: 'mobile', ask: 'האתר נפתח מהר ונוח בטלפון?', short: 'טלפון', fix: 'להתאים את האתר לטלפון, שם רוב הלקוחות פוגשים אתכם.' },
  { id: 'google', ask: 'כשמחפשים את שם העסק בגוגל, מופיע כרטיס עסק מעודכן?', short: 'גוגל', fix: 'לפתוח ולעדכן כרטיס עסק בגוגל: שעות, תמונות וטלפון.' },
  { id: 'video', ask: 'העליתם סרטון קצר על העסק בחודש האחרון?', short: 'סרטון', fix: 'סרטון קצר אחד בחודש שמראה את העבודה האמיתית שלכם.' },
  { id: 'contact', ask: 'לקוח יכול לפנות אליכם בלחיצה אחת?', short: 'פנייה', fix: 'כפתור וואטסאפ או טלפון בולט בכל מקום שבו רואים אתכם.' },
]

// מי שענה שאין לו אתר לא נשאל איך האתר נפתח בטלפון, אלא מה רואים כשמחפשים אותו שם
const MOBILE_NO_SITE: Q = {
  id: 'mobile',
  ask: 'מי שמחפש אתכם בטלפון מוצא מיד מה אתם עושים?',
  short: 'טלפון',
  fix: 'לוודא שמי שמחפש אתכם בטלפון רואה מיד מה אתם עושים ואיך פונים.',
}

function verdict(score: number) {
  if (score >= 80) return 'הבסיס אצלכם חזק. עכשיו זה הזמן לתוכן שמבליט אתכם.'
  if (score >= 40) return 'יש על מה לבנות. שניים או שלושה צעדים ואתם במקום אחר.'
  return 'יש כאן הזדמנות גדולה. מתחילים מהצעד הראשון.'
}

export function BizCheck() {
  const [answers, setAnswers] = useState<boolean[]>([])
  const questions = answers[0] === false ? QUESTIONS.map((q) => (q.id === 'mobile' ? MOBILE_NO_SITE : q)) : QUESTIONS
  const step = answers.length
  const done = step >= questions.length
  const score = Math.round((answers.filter(Boolean).length / questions.length) * 100)
  const missing = questions.filter((_, i) => answers[i] === false)
  const steps = missing.slice(0, 3)

  // סיום הבדיקה מקבל קונפטי
  useEffect(() => {
    if (done) {
      party({ big: true })
      markKitDone('check')
      setKitData({ score })
    }
  }, [done, score])

  const R = 54
  const C = 2 * Math.PI * R

  const wa = waLink(
    `היי נוגה, עשיתי את בדיקת העסק במגרש וקיבלתי ${score} מתוך 100.` +
      (missing.length ? ` חסר לי: ${missing.map((m) => m.short).join(', ')}.` : '') +
      ' אשמח לשמוע מה הייתם עושים.',
  )

  return (
    <section id="biz-check" dir="rtl" className="relative scroll-mt-24 overflow-hidden bg-noga-night py-14 text-white sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-noga-teal/20 blur-[90px]" />
        <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-neon-purple/25 blur-[90px]" />
      </div>
      <div className="relative mx-auto max-w-2xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-[0.2em] text-noga-sun">חצי דקה</p>
        <RevealTitle className="mt-2 text-white [text-shadow:0_2px_30px_rgba(46,230,208,0.25)]">איך העסק שלכם נראה ברשת?</RevealTitle>
        <p className="mx-auto mt-4 max-w-lg text-center text-base text-white/75 sm:text-lg">
          חמש שאלות של כן או לא, ותקבלו הערכה מהירה ושלושה צעדים. בלי הרשמה, ושום דבר לא נשמר.
        </p>

        <div className="mt-8 rounded-[2rem] border border-white/15 bg-white/[0.06] p-6 backdrop-blur sm:p-8" aria-live="polite">
          <div className="flex gap-1.5" aria-hidden="true">
            {questions.map((q, i) => (
              <span
                key={q.id}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  i < step ? (answers[i] ? 'bg-noga-teal' : 'bg-noga-sun') : 'bg-white/15'
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {!done ? (
              <motion.div
                key={questions[step].id}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.22 }}
                className="mt-8 text-center"
              >
                <p className="text-sm text-white/60">
                  שאלה {step + 1} מתוך {questions.length}
                </p>
                <p className="mt-3 font-display text-2xl font-bold leading-snug sm:text-3xl">{questions[step].ask}</p>
                <div className="mt-8 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAnswers((a) => [...a, true])}
                    className="inline-flex min-w-[7.5rem] items-center justify-center gap-2 rounded-full bg-noga-teal px-6 py-3 text-lg font-bold text-noga-night transition hover:brightness-110"
                  >
                    <Check className="h-5 w-5" aria-hidden="true" />
                    כן
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnswers((a) => [...a, false])}
                    className="inline-flex min-w-[7.5rem] items-center justify-center gap-2 rounded-full border-2 border-white/40 px-6 py-3 text-lg font-bold text-white transition hover:border-white"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                    עדיין לא
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="mt-8 text-center"
              >
                <div className="relative mx-auto h-36 w-36">
                  <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
                    <circle cx="64" cy="64" r={R} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10" />
                    <motion.circle
                      cx="64"
                      cy="64"
                      r={R}
                      fill="none"
                      stroke="#2EE6D0"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={C}
                      initial={{ strokeDashoffset: C }}
                      animate={{ strokeDashoffset: C * (1 - score / 100) }}
                      transition={{ duration: 0.9, ease: 'easeOut' }}
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center font-display text-4xl font-extrabold">{score}</span>
                </div>
                <p className="mt-2 text-sm text-white/60">מתוך 100. הערכה מהירה לפי התשובות שלכם, לא מדידה.</p>
                <p className="mt-4 font-display text-xl font-bold sm:text-2xl">{verdict(score)}</p>

                {steps.length > 0 && (
                  <ol className="mx-auto mt-6 max-w-md space-y-3 text-right">
                    {steps.map((s, i) => (
                      <motion.li
                        key={s.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 + i * 0.12 }}
                        className="flex gap-3 rounded-2xl bg-white/10 p-4"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-noga-sun text-sm font-extrabold text-noga-night">
                          {i + 1}
                        </span>
                        <span className="text-base text-white/90">{s.fix}</span>
                      </motion.li>
                    ))}
                  </ol>
                )}

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-noga-teal px-6 py-3 text-base font-bold text-noga-night shadow-lg transition hover:brightness-110"
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    שלחו לנוגה את התוצאה
                  </a>
                  <button
                    type="button"
                    onClick={() => setAnswers([])}
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-base font-semibold text-white/85 transition hover:border-white"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    מהתחלה
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <KitNext id="check" dark />
    </section>
  )
}
