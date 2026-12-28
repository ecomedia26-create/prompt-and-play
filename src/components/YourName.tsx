import { useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Download, MessageCircle, Sparkles } from 'lucide-react'
import { RevealTitle } from './RevealTitle'
import { FIELDS } from '../data/playground'
import { usePgField } from '../lib/pgState'
import { markKitDone, useKitName } from '../lib/kit'
import { KitNext } from './KitNext'
import { BRAND, waLink } from '../lib/brand'
import { giftUrl } from '../lib/gift'
import { LOOKS, drawPoster, lineFor, savePoster } from '../lib/poster'
import { WhatsAppIcon } from './WhatsAppIcon'

// "העסק שלכם על הבמה": הגולש כותב שם עסק ותחום, ורואה מיד פוסטר מעוצב עם השם שלו.
// הכול בדפדפן, בלי שרת: התצוגה היא DOM, וההורדה מציירת את אותו פוסטר על קנבס.

const MAX_NAME = 28

export function YourName() {
  const [name, setName] = useKitName()
  const [field, setField] = usePgField()
  const [lookId, setLookId] = useState('night')
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const look = LOOKS.find((l) => l.id === lookId) ?? LOOKS[0]
  const shown = name.trim() || 'שם העסק שלכם'
  const { top, bottom } = useMemo(() => lineFor(field), [field])
  const ready = name.trim().length > 1

  async function download() {
    if (!ready) {
      inputRef.current?.focus()
      return
    }
    setBusy(true)
    try {
      const c = await drawPoster(name.trim(), field, look)
      if (!c) return
      savePoster(c)
      markKitDone('name')
    } finally {
      setBusy(false)
    }
  }

  // קישור שפותח אצל מי שמקבל את אותו פוסטר. השם נמצא רק בקישור, שום דבר לא נשמר אצלנו
  const gift = ready ? giftUrl({ name, field, look: look.id }) : null
  const giftWa = gift ? `https://wa.me/?text=${encodeURIComponent(`הכנתי משהו קטן לעסק שלך. לפתוח כאן:\n${gift}`)}` : null

  const wa = waLink(
    ready
      ? `היי נוגה, שיחקתי במגרש עם העסק שלי, ${name.trim()}. רוצה לראות מה אפשר לעשות לנו באמת.`
      : 'היי נוגה, שיחקתי במגרש ורוצה לראות מה אפשר לעשות לעסק שלי.',
  )

  return (
    <section id="your-name" dir="rtl" className="relative scroll-mt-24 overflow-hidden bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-center text-sm font-semibold tracking-[0.2em] text-neon-purple">נסו עכשיו</p>
        <RevealTitle className="mt-2 text-ink [text-shadow:none]">העסק שלכם, על הבמה</RevealTitle>
        <p className="mx-auto mt-4 max-w-xl text-center text-base text-ink/70 sm:text-lg">
          כתבו את שם העסק, בחרו תחום, וקבלו פוסטר מעוצב עם השם שלכם. להורדה ולשיתוף, בלי הרשמה.
        </p>

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <label htmlFor="yn-name" className="block text-sm font-bold text-ink">
              שם העסק
            </label>
            <input
              id="yn-name"
              ref={inputRef}
              value={name}
              maxLength={MAX_NAME}
              onChange={(e) => setName(e.target.value)}
              placeholder="למשל: המאפייה של רותי"
              autoComplete="organization"
              className="mt-2 w-full rounded-2xl border-2 border-ink/15 bg-white px-4 py-3 text-lg text-ink outline-none transition focus:border-neon-purple"
            />

            <p className="mt-6 text-sm font-bold text-ink">התחום</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {FIELDS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={field === f.id}
                  onClick={() => setField(f.id)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    field === f.id
                      ? 'border-transparent bg-noga-night text-white'
                      : 'border-ink/15 bg-white text-ink hover:border-neon-purple'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <p className="mt-6 text-sm font-bold text-ink">המראה</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {LOOKS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={lookId === l.id}
                  onClick={() => setLookId(l.id)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    lookId === l.id ? 'border-neon-purple bg-neon-purple/10 text-ink' : 'border-ink/15 text-ink'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 rounded-full border border-black/10"
                    style={{ background: `linear-gradient(135deg, ${l.bg[0]}, ${l.bg[1]})` }}
                  />
                  {l.label}
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={download}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-full bg-noga-night px-6 py-3 text-base font-bold text-white shadow-lg transition hover:brightness-125 disabled:opacity-60"
              >
                <Download className="h-5 w-5" aria-hidden="true" />
                {ready ? 'הורדת הפוסטר' : 'כתבו שם כדי להוריד'}
              </button>
              {giftWa && (
                <a
                  href={giftWa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-wa px-6 py-3 text-base font-bold text-noga-night shadow-lg transition hover:brightness-110"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  לשלוח לבעלי העסק
                </a>
              )}
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-noga-teal px-6 py-3 text-base font-bold text-noga-night shadow-lg transition hover:brightness-110"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                רוצה כזה באמת
              </a>
            </div>
            {ready && !giftWa && (
              <p className="mt-3 text-sm text-ink/70" role="status">
                את השם הזה אי אפשר לשלוח בקישור. אפשר לשנות אותו ולנסות שוב.
              </p>
            )}
            {giftWa && (
              <p className="mt-3 text-sm text-ink/70">
                העסק של מישהו שאתם אוהבים? הכפתור הירוק פותח וואטסאפ, ואתם בוחרים למי לשלוח.
              </p>
            )}
            <p className="mt-3 flex items-center gap-2 text-sm text-ink/60">
              <Sparkles className="h-4 w-4 text-neon-purple" aria-hidden="true" />
              התחום שבחרתם עובר גם לכל הכלים במגרש למטה.
            </p>
          </div>

          <div className="order-1 flex justify-center lg:order-2">
            <motion.div
              key={look.id}
              initial={{ rotate: -3, scale: 0.96, opacity: 0 }}
              animate={{ rotate: -2, scale: 1, opacity: 1 }}
              whileHover={{ rotate: 0, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="relative flex aspect-[4/5] w-full max-w-[22rem] flex-col items-center justify-center overflow-hidden rounded-[2rem] p-6 text-center shadow-2xl"
              style={{ background: `linear-gradient(135deg, ${look.bg[0]}, ${look.bg[1]})`, color: look.ink }}
              aria-live="polite"
            >
              <span
                className="rounded-full px-4 py-1.5 text-sm font-bold"
                style={{ background: look.chip, color: look.id === 'cream' ? '#f6f1e7' : '#141846' }}
              >
                {top}
              </span>
              <motion.span
                key={shown}
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: name.trim() ? 1 : 0.55 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className="mt-6 break-words font-display text-[clamp(2rem,8vw,3.4rem)] font-extrabold leading-[1.05]"
              >
                {shown}
              </motion.span>
              <span aria-hidden="true" className="mt-4 h-1.5 w-20 rounded-full" style={{ background: look.accent }} />
              <span className="mt-5 text-base font-medium opacity-85">{bottom}</span>
              <span className="absolute bottom-5 flex flex-col items-center gap-0.5 text-xs font-bold" style={{ color: look.accent }}>
                נוצר במגרש של נוגה, אקו מדיה
                <span dir="ltr" className="font-display text-base font-extrabold">
                  {BRAND.appDisplay}
                </span>
              </span>
            </motion.div>
          </div>
        </div>
      </div>
      <KitNext id="name" />
    </section>
  )
}
