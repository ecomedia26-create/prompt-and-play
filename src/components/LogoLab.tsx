import '@fontsource/secular-one/400.css'
import '@fontsource/frank-ruhl-libre/700.css'
import '@fontsource/karantina/700.css'
import '@fontsource/suez-one/400.css'
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import {
  Camera,
  Car,
  Coffee,
  Download,
  Dumbbell,
  Flower2,
  Hammer,
  Heart,
  Home,
  Leaf,
  MessageCircle,
  Scissors,
  ShoppingBag,
  Sparkles,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import { RevealTitle } from './RevealTitle'
import { waLink } from '../lib/brand'
import { party } from '../lib/party'
import { markKitDone, setKitData, useKitName } from '../lib/kit'
import { KitNext } from './KitNext'
import {
  LOGO_FONTS,
  LOGO_LAYOUTS,
  LOGO_PALETTES,
  drawLogo,
  type LogoLayout,
  type LogoMode,
  type LogoSpec,
} from '../lib/logoDraw'
import StudioExample from './StudioExample'

// "לוגו ראשון לעסק": שש תבניות אמיתיות לפי השם, הסמל, הגופן והצבעים שבוחרים.
// הכול מצויר בדפדפן של המבקר, ויורד כקובץ תמונה חד, גם ברקע שקוף.

const ICONS: { id: string; label: string; Icon: LucideIcon }[] = [
  { id: 'coffee', label: 'קפה', Icon: Coffee },
  { id: 'food', label: 'אוכל', Icon: Utensils },
  { id: 'hair', label: 'מספרה', Icon: Scissors },
  { id: 'leaf', label: 'טבע וגינון', Icon: Leaf },
  { id: 'flower', label: 'פרחים ויופי', Icon: Flower2 },
  { id: 'build', label: 'שיפוצים', Icon: Hammer },
  { id: 'care', label: 'טיפול', Icon: Heart },
  { id: 'photo', label: 'צילום', Icon: Camera },
  { id: 'home', label: 'בית ואירוח', Icon: Home },
  { id: 'car', label: 'רכב', Icon: Car },
  { id: 'fit', label: 'כושר', Icon: Dumbbell },
  { id: 'shop', label: 'חנות', Icon: ShoppingBag },
  { id: 'spark', label: 'כללי', Icon: Sparkles },
]

const MASK = 480

function LogoCanvas({
  layout,
  spec,
  mode,
  size,
  tick,
  className,
}: {
  layout: LogoLayout
  spec: LogoSpec
  mode: LogoMode
  size: number
  tick: number
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (ref.current) drawLogo(ref.current, layout, spec, mode)
  }, [layout, spec, mode, tick])
  return <canvas ref={ref} width={size} height={size} className={className} aria-hidden="true" />
}

export function LogoLab() {
  const [kitName, setKitName] = useKitName()
  const [name, setName] = useState(kitName)
  const [tag, setTag] = useState('')
  const [iconId, setIconId] = useState<string>('letter')
  const [fontId, setFontId] = useState(LOGO_FONTS[0].id)
  const [palId, setPalId] = useState(LOGO_PALETTES[0].id)
  const [layout, setLayout] = useState<LogoLayout>('stack')
  const [masks, setMasks] = useState<Record<string, HTMLCanvasElement>>({})
  const [tick, setTick] = useState(0)
  const hidden = useRef<HTMLDivElement>(null)

  // שם שנכתב בערכת הפתיחה מגיע לכאן, כל עוד לא הקלידו כאן שם אחר
  const touched = useRef(false)
  useEffect(() => {
    if (!touched.current) setName(kitName)
  }, [kitName])

  // הופכים כל אייקון למסכה שאפשר לצבוע על הקנבס
  useEffect(() => {
    const root = hidden.current
    if (!root) return
    let live = true
    root.querySelectorAll('svg').forEach((svg, i) => {
      const im = new Image()
      im.onload = () => {
        if (!live) return
        const c = document.createElement('canvas')
        c.width = c.height = MASK
        c.getContext('2d')!.drawImage(im, 0, 0, MASK, MASK)
        setMasks((m) => ({ ...m, [ICONS[i].id]: c }))
      }
      im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`
    })
    return () => {
      live = false
    }
  }, [])

  const font = LOGO_FONTS.find((f) => f.id === fontId)!
  const pal = LOGO_PALETTES.find((p) => p.id === palId)!
  const shown = name.trim() || 'שם העסק'

  // מציירים שוב כשהגופן שנבחר סיים להיטען
  useEffect(() => {
    let live = true
    const fonts = document.fonts
    if (!fonts) return
    void Promise.all([
      fonts.load(`${font.weight} 60px "${font.family}"`, shown),
      fonts.load('500 40px Heebo', 'אב'),
    ]).then(() => live && setTick((t) => t + 1))
    return () => {
      live = false
    }
  }, [font, shown])

  const spec = useMemo<LogoSpec>(
    () => ({ name: shown, tagline: tag, font, pal, icon: iconId === 'letter' ? null : (masks[iconId] ?? null) }),
    [shown, tag, font, pal, iconId, masks],
  )

  const download = (mode: LogoMode, e: MouseEvent) => {
    const c = document.createElement('canvas')
    c.width = c.height = 2000
    drawLogo(c, layout, spec, mode)
    c.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `logo-${mode === 'clear' ? 'transparent' : mode}.png`
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }, 'image/png')
    // עותק קטן של הלוגו נשמר בדפדפן ונכנס ל"דף המותג הראשון"
    const small = document.createElement('canvas')
    small.width = small.height = 360
    drawLogo(small, layout, spec, 'light')
    setKitData({ logo: small.toDataURL('image/png') })
    markKitDone('logo')
    // מי שהתחיל מכאן: השם שכתב עובר גם לשאר הערכה
    if (!kitName.trim() && name.trim()) setKitName(name.trim())
    party({ x: e.clientX, y: e.clientY, big: true })
  }

  const wa = waLink(
    `היי נוגה, הכנתי במגרש לוגו ראשון${name.trim() ? ` ל"${name.trim()}"` : ''}. אשמח ללוגו שמעוצב במיוחד לעסק שלי.`,
  )
  const field =
    'mt-2 w-full rounded-2xl border-2 border-noga-night/15 bg-white px-4 py-3 text-base text-noga-night placeholder:text-noga-night/35 focus:border-noga-night focus:outline-none'
  const chip = (on: boolean) =>
    `rounded-full border-2 px-3.5 py-2 text-sm font-bold transition ${on ? 'border-noga-night bg-noga-night text-white' : 'border-noga-night/15 bg-white text-noga-night hover:border-noga-night/50'}`
  const dl =
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold transition hover:scale-[1.03]'

  return (
    <section
      id="logo-lab"
      dir="rtl"
      className="relative scroll-mt-24 overflow-hidden bg-[#F3F0FA] py-14 text-noga-night sm:py-20"
    >
      <div ref={hidden} className="hidden" aria-hidden="true">
        {ICONS.map(({ id, Icon }) => (
          <Icon key={id} size={MASK} color="#000000" strokeWidth={1.9} />
        ))}
      </div>
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm font-bold tracking-[0.2em] text-noga-night/60">מתחילים מהשם</p>
        <RevealTitle className="mt-2 text-noga-night">לוגו ראשון לעסק שלכם</RevealTitle>
        <p className="mx-auto mt-4 max-w-xl text-center text-base text-noga-night/75 sm:text-lg">
          כותבים שם, בוחרים סמל, גופן וצבעים, ומקבלים שש גרסאות. בוחרים אחת ומורידים קובץ חד, גם ברקע שקוף.
        </p>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="rounded-[2rem] bg-white p-5 shadow-xl sm:p-7">
            <label htmlFor="logo-name" className="block text-sm font-bold">
              שם העסק
            </label>
            <input
              id="logo-name"
              value={name}
              maxLength={22}
              onChange={(e) => {
                touched.current = true
                setName(e.target.value)
              }}
              placeholder="למשל: הקפה של דני"
              className={field}
            />
            <label htmlFor="logo-tag" className="mt-4 block text-sm font-bold">
              שורה קצרה מתחת לשם (לא חובה)
            </label>
            <input
              id="logo-tag"
              value={tag}
              maxLength={34}
              onChange={(e) => setTag(e.target.value)}
              placeholder="למשל: קפה ומאפים מהבוקר"
              className={field}
            />

            <p className="mt-5 text-sm font-bold">הסמל</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="בחירת סמל">
              <button
                type="button"
                aria-pressed={iconId === 'letter'}
                onClick={() => setIconId('letter')}
                className={chip(iconId === 'letter')}
              >
                האות הראשונה
              </button>
              {ICONS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={iconId === id}
                  onClick={() => setIconId(id)}
                  className={`${chip(iconId === id)} inline-flex items-center gap-1.5`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>

            <p className="mt-5 text-sm font-bold">הגופן</p>
            <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="בחירת גופן">
              {LOGO_FONTS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={fontId === f.id}
                  onClick={() => setFontId(f.id)}
                  style={{ fontFamily: `"${f.family}", Heebo, sans-serif`, fontWeight: f.weight }}
                  className={`rounded-2xl border-2 px-3 py-2.5 text-lg leading-tight transition ${fontId === f.id ? 'border-noga-night bg-noga-night text-white' : 'border-noga-night/15 bg-white hover:border-noga-night/50'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <p className="mt-5 text-sm font-bold">הצבעים</p>
            <div className="mt-2 flex flex-wrap gap-3" role="group" aria-label="בחירת צבעים">
              {LOGO_PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={p.label}
                  title={p.label}
                  aria-pressed={palId === p.id}
                  onClick={() => setPalId(p.id)}
                  className={`flex h-12 w-12 overflow-hidden rounded-full border-4 transition ${palId === p.id ? 'scale-110 border-noga-night' : 'border-white shadow'}`}
                >
                  <span className="h-full w-1/2" style={{ background: p.ink }} />
                  <span className="h-full w-1/2" style={{ background: p.accent }} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="group" aria-label="שש גרסאות של הלוגו">
              {LOGO_LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={layout === l.id}
                  aria-label={l.label}
                  onClick={() => setLayout(l.id)}
                  className={`overflow-hidden rounded-3xl border-4 bg-white text-center transition ${layout === l.id ? 'border-noga-night shadow-xl' : 'border-transparent shadow hover:border-noga-night/30'}`}
                >
                  <LogoCanvas
                    layout={l.id}
                    spec={spec}
                    mode="light"
                    size={420}
                    tick={tick}
                    className="block aspect-square w-full"
                  />
                  <span className="block py-2 text-xs font-bold text-noga-night/70">{l.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-[2rem] bg-white p-5 shadow-xl sm:p-6">
              <p className="text-sm font-bold">הלוגו שבחרתם, בשלושה מצבים</p>
              <div className="mt-3 grid grid-cols-3 items-center gap-3">
                <LogoCanvas
                  layout={layout}
                  spec={spec}
                  mode="light"
                  size={600}
                  tick={tick}
                  className="block aspect-square w-full rounded-2xl ring-1 ring-noga-night/10"
                />
                <LogoCanvas
                  layout={layout}
                  spec={spec}
                  mode="dark"
                  size={600}
                  tick={tick}
                  className="block aspect-square w-full rounded-2xl"
                />
                <div className="flex flex-col items-center gap-1.5">
                  <LogoCanvas
                    layout={layout}
                    spec={spec}
                    mode="dark"
                    size={400}
                    tick={tick}
                    className="block aspect-square w-4/5 rounded-full ring-4 ring-noga-night/10"
                  />
                  <span className="text-[11px] font-semibold text-noga-night/60">תמונת פרופיל</span>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={(e) => download('clear', e)}
                  className={`${dl} bg-noga-night text-white`}
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> הורדה ברקע שקוף
                </button>
                <button
                  type="button"
                  onClick={(e) => download('light', e)}
                  className={`${dl} border-2 border-noga-night/20 bg-white`}
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> על רקע בהיר
                </button>
                <button
                  type="button"
                  onClick={(e) => download('dark', e)}
                  className={`${dl} border-2 border-noga-night/20 bg-white`}
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> על רקע כהה
                </button>
              </div>
              <p className="mt-4 text-sm text-noga-night/70">
                זה לוגו התחלתי מתבניות, טוב לימים הראשונים של העסק. לוגו עם סמל שמצויר רק לכם, בכל הגדלים ולדפוס, מעצבים
                אצלנו בסטודיו.
              </p>
              <a href={wa} target="_blank" rel="noopener noreferrer" className={`${dl} mt-3 bg-[#25D366] text-white`}>
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> רוצה לוגו שמעוצב רק לי
              </a>
              <StudioExample
                light
                id="studio-logo-motion"
                title="לוגו שזז"
                text="כך לוגו נפתח בסוף סרטון. זה הלוגו שלנו, והנפשנו אותו בסטודיו. 3 שניות, עם סאונד."
              />
            </div>
          </div>
        </div>
      </div>
      <KitNext id="logo" />
    </section>
  )
}
