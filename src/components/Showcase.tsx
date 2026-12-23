import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Clapperboard, MonitorSmartphone, Film } from 'lucide-react'
import { RevealTitle } from './RevealTitle'
import { waLink } from '../lib/brand'

// "מה יוצא מהסטודיו": דוגמאות אמיתיות לפי שלוש המחלקות.
// נכנס לכאן רק מה שמותר להציג: עבודות שלנו, דוגמאות שהכנו, ועבודות לקוח שיש עליהן הסכמה.

type Reel = { id: string; title: string; tag: string }
type Site = { id: string; title: string; tag: string }
type Wide = { id: string; title: string; tag?: string; yt?: string }

const REELS: Reel[] = [
  { id: 'reel-eco', title: 'פתיח שעוצר גלילה', tag: 'שלנו' },
  { id: 'reel-garden-1', title: 'עסק גינון: לפני ואחרי', tag: 'עבודת לקוח' },
  { id: 'reel-garden-2', title: 'עסק גינון: מה כלול', tag: 'עבודת לקוח' },
  { id: 'reel-resto', title: 'מסעדה: שיראו אתכם', tag: '' },
  { id: 'reel-barber', title: 'מספרה: מה רואים', tag: '' },
  { id: 'reel-therapy', title: 'קליניקה: להכיר לפני', tag: '' },
]

const SITES: Site[] = [
  { id: 'gate-to-kinneret', title: 'אתר אירוח מול הכינרת', tag: 'עבודת לקוח' },
  { id: 'matan-ginun', title: 'אתר לעסק גינון', tag: 'עבודת לקוח' },
  { id: 'sample-resto', title: 'אתר למסעדה', tag: 'דוגמה שהכנו' },
  { id: 'sample-barber', title: 'אתר למספרה', tag: 'דוגמה שהכנו' },
  { id: 'sample-therapy', title: 'אתר לקליניקה', tag: 'דוגמה שהכנו' },
]

// סרטי פרסומת רחבים: מתנגנים מערוץ היוטיוב של אקו מדיה, כך שהעמוד נשאר קל.
const WIDES: Wide[] = [
  { id: 'wide-ad-renovation', title: 'פרסומת לעסק שיפוצים', tag: 'עבודת לקוח', yt: 'nYbf3rD8Nbg' },
  { id: 'wide-ad-clock', title: 'פרסומת לשעוני נוכחות', tag: 'עבודת לקוח', yt: 'zvlSl0QYtYU' },
  { id: 'wide-ad-space', title: 'פרסומת עם דמות: חוזרים לארץ', tag: 'עבודת לקוח', yt: 'R_kh9QFxEb8' },
  { id: 'wide-ad-shop', title: 'סרטון תדמית לחנות קפה ופיצוחים', tag: 'עבודת לקוח', yt: '6XL4nm9B-1o' },
  { id: 'wide-waves', title: 'סגנון יוקרתי: בד וזהב' },
  { id: 'wide-burst', title: 'סגנון אנרגטי: אור ותנועה' },
]

const TABS = [
  { id: 'reels', label: 'רילסים', icon: Clapperboard },
  { id: 'sites', label: 'אתרים', icon: MonitorSmartphone },
  { id: 'wide', label: 'מסך רחב', icon: Film },
] as const
type TabId = (typeof TABS)[number]['id']

function Tag({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
      {children}
    </span>
  )
}

const PLAY_EVENT = 'showcase-play'

function ClipCard({
  id,
  title,
  tag,
  wide,
  yt,
}: {
  id: string
  title: string
  tag?: string
  wide?: boolean
  yt?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)

  // סרטון יוטיוב נסגר כשסרטון אחר מתחיל להתנגן.
  useEffect(() => {
    if (!yt) return
    const stop = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== id) setOn(false)
    }
    window.addEventListener(PLAY_EVENT, stop)
    return () => window.removeEventListener(PLAY_EVENT, stop)
  }, [yt, id])

  const start = () => {
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: id }))
    // סרטון אחד מתנגן בכל רגע: עוצרים את כל השאר לפני שמתחילים.
    document.querySelectorAll<HTMLVideoElement>('#showcase video').forEach((v) => {
      if (v !== ref.current) v.pause()
    })
    setOn(true)
    requestAnimationFrame(() => void ref.current?.play().catch(() => undefined))
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      className={`shrink-0 snap-center ${wide ? 'w-full' : 'w-[62vw] max-w-[260px] sm:w-auto sm:max-w-none'}`}
    >
      <div
        className={`group relative overflow-hidden rounded-3xl bg-black shadow-xl ring-1 ring-white/10 ${
          wide ? 'aspect-video' : 'aspect-[9/16]'
        }`}
      >
        {yt && on ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : yt ? (
          <img
            src={`/showcase/${id}.jpg`}
            alt=""
            loading="lazy"
            width={960}
            height={540}
            className="h-full w-full object-cover"
          />
        ) : (
          <video
            ref={ref}
            src={on ? `/showcase/${id}.mp4` : undefined}
            poster={`/showcase/${id}.jpg`}
            playsInline
            loop={wide}
            muted={wide}
            controls={on && !wide}
            preload="none"
            onPause={() => wide && setOn(false)}
            className="h-full w-full object-cover"
          />
        )}
        {!on && (
          <button
            type="button"
            onClick={start}
            aria-label={`ניגון: ${title}`}
            className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent p-3 text-right"
          >
            {tag && (
              <span className="absolute left-3 top-3">
                <Tag>{tag}</Tag>
              </span>
            )}
            <span className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-noga-sun text-noga-night shadow-lg transition group-hover:scale-110">
              <Play className="h-6 w-6 translate-x-[-1px] fill-current" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
      <p className="mt-3 text-center font-display text-base font-extrabold leading-tight text-white">{title}</p>
    </motion.div>
  )
}

function SiteCard({ id, title, tag }: Site) {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -6 }}
      className="overflow-hidden rounded-3xl bg-white/5 shadow-xl ring-1 ring-white/10"
    >
      <div className="flex items-center gap-1.5 bg-white/10 px-4 py-2.5" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
      </div>
      <img
        src={`/showcase/site-${id}.webp`}
        alt={title}
        loading="lazy"
        width={1100}
        height={688}
        className="block w-full"
      />
      <figcaption className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="font-display text-lg font-extrabold text-white">{title}</span>
        <Tag>{tag}</Tag>
      </figcaption>
    </motion.figure>
  )
}

export function Showcase() {
  const [tab, setTab] = useState<TabId>('reels')

  return (
    <section id="showcase" className="relative overflow-hidden bg-noga-night py-16 sm:py-24">
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-neon-purple/30 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm font-bold tracking-[0.2em] text-noga-teal">דוגמאות אמיתיות</p>
        <RevealTitle className="mt-2 text-center font-display text-3xl font-extrabold text-white sm:text-5xl">
          מה יוצא מהסטודיו
        </RevealTitle>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-white/75">
          רילסים, אתרים וסרטים למסך רחב. לוחצים, צופים, ומדמיינים את העסק שלכם במקום הזה.
        </p>

        <div role="tablist" aria-label="סוג העבודה" className="mt-8 flex justify-center gap-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition sm:px-6 sm:text-base ${
                tab === id ? 'bg-noga-sun text-noga-night shadow-lg' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'reels' && (
          <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
            {REELS.map((r) => (
              <ClipCard key={r.id} {...r} />
            ))}
          </div>
        )}

        {tab === 'sites' && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {SITES.map((s) => (
              <SiteCard key={s.id} {...s} />
            ))}
          </div>
        )}

        {tab === 'wide' && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {WIDES.map((w) => (
              <ClipCard key={w.id} {...w} wide />
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <a
            href={waLink('היי נוגה, ראיתי את הדוגמאות במגרש ואני רוצה משהו כזה לעסק שלי.')}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-noga-teal px-7 py-3.5 text-base font-extrabold text-noga-night shadow-lg transition hover:scale-105"
          >
            רוצה כזה לעסק שלי
          </a>
        </div>
      </div>
    </section>
  )
}
