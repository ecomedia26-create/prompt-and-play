import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Search, X } from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { CATEGORIES, POPULAR, SKILLS, type CategoryId, type Skill } from '../data/skills'
import { recommend } from '../lib/recommend'
import { setSearch, useSearch } from '../lib/search'
import { onOpenSkill } from '../lib/skillBus'
import { useSound } from '../lib/sound'
import { RevealTitle } from './RevealTitle'
import { SkillCard } from './SkillCard'
import { SkillModal } from './SkillModal'

const PREVIEW = 4
const GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

function SectionTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-10 text-center">
      <RevealTitle>{title}</RevealTitle>
      <p className="mx-auto mt-3 max-w-3xl text-lg font-medium text-white [text-shadow:0_1px_12px_rgba(18,20,70,.45)]">{sub}</p>
    </div>
  )
}

// "התחילו כאן" + הספרייה המלאה עם סינון וחיפוש. המודאל של הפרומפט יושב כאן ונפתח דרך openSkill
export function Library() {
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  const [open, setOpen] = useState<Skill | null>(null)
  // הספרייה מקופלת כברירת מחדל כדי שהעמוד לא יהיה ארוך; חיפוש, לשונית או הכפתור פותחים אותה
  const [expanded, setExpanded] = useState(false)
  const query = useSearch()
  const q = useDeferredValue(query.trim())
  const { play } = useSound()

  const popular = useMemo(() => POPULAR.map((id) => SKILLS.find((s) => s.id === id)).filter((s): s is Skill => !!s), [])
  const list = useMemo(() => {
    const pool = SKILLS.filter((s) => cat === 'all' || s.category === cat)
    if (!q) return pool
    // חיפוש חופשי בעברית: מדורג לפי התאמה, כך שהתוצאה הכי רלוונטית ראשונה
    const hits = recommend(q, pool.length, 2, pool)
    return hits.length ? hits : pool.filter((s) => s.title_he.includes(q) || s.short_desc.includes(q))
  }, [cat, q])
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: SKILLS.length }
    SKILLS.forEach((s) => (c[s.category] = (c[s.category] ?? 0) + 1))
    return c
  }, [])
  const close = useCallback(() => setOpen(null), [])
  const full = expanded || !!q
  const shown = full ? list : list.slice(0, PREVIEW)

  // פתיחה מבחוץ: כרטיס, עוזר ה-AI, או קישור שיתוף עם ?skill=<id>
  useEffect(() => {
    const show = (id: string) => {
      const s = SKILLS.find((x) => x.id === id)
      if (s) setOpen(s)
    }
    const fromUrl = new URLSearchParams(window.location.search).get('skill')
    if (fromUrl) show(fromUrl)
    return onOpenSkill(show)
  }, [])

  return (
    <>
      <section id="start" className="relative scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle title="התחילו כאן" sub="ששת הפרומפטים שהכי שווים לעסק קטן. לוחצים העתק, מדביקים ב-Claude או ב-ChatGPT, וזהו." />
          <div className={GRID.replace('xl:grid-cols-4', '')}>
            {popular.map((s, i) => (
              <SkillCard key={s.id} skill={s} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section id="library" className="relative scroll-mt-24 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-center">
            <SectionTitle title="הספרייה" sub={`כל ${SKILLS.length} הפרומפטים, לפי תחום. לחצו "התאמה לעסק" כדי למלא את הפרטים שלכם לפני ההעתקה.`} />
            <label className="-mt-4 mb-8 flex w-full max-w-md items-center gap-2 rounded-full bg-white px-4 py-2.5 text-ink shadow-lg shadow-[#141846]/15">
              <Search className="h-5 w-5 shrink-0 text-ink/50" />
              <input
                type="search"
                value={query}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="חיפוש: פוסט, וואטסאפ, רילס..."
                aria-label="חיפוש בספרייה"
                className="w-full bg-transparent text-sm outline-none placeholder:text-ink/45"
              />
            </label>
          </div>

          <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0" role="tablist">
            {CATEGORIES.map((c) => {
              const active = cat === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    play('click')
                    setCat(c.id)
                    setExpanded(true)
                  }}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    active ? 'bg-ink text-white' : 'bg-white/55 text-ink/80 backdrop-blur hover:bg-white/80'
                  }`}
                >
                  {c.label} <span className="opacity-60">({counts[c.id] ?? 0})</span>
                </button>
              )
            })}
          </div>

          {q && (
            <p className="mb-4 flex items-center justify-center gap-2 text-sm text-white/85">
              {list.length} תוצאות עבור "{q}"
              <button
                type="button"
                onClick={() => setSearch('')}
                className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-0.5 text-xs hover:bg-white/10"
              >
                <X className="h-3 w-3" />
                ניקוי
              </button>
            </p>
          )}

          <motion.div layout className={GRID}>
            <AnimatePresence mode="popLayout">
              {shown.map((s, i) => (
                <SkillCard key={s.id} skill={s} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>

          {!full && list.length > PREVIEW && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => {
                  play('click')
                  setExpanded(true)
                }}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 py-3 font-bold text-ink shadow-lg shadow-[#141846]/20 transition hover:bg-white/90"
              >
                להציג את כל {list.length} הפרומפטים
                <ChevronDown className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}

          {list.length === 0 && <p className="py-16 text-center text-white/70">לא מצאנו פרומפט כזה. נסו מילה אחרת.</p>}
        </div>
      </section>
      <SkillModal skill={open} onClose={close} />
    </>
  )
}
