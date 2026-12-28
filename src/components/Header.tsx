import { motion, useScroll, useTransform } from 'framer-motion'
import { Menu, Volume2, VolumeX, X } from 'lucide-react'
import { useState } from 'react'
import { BRAND } from '../lib/brand'
import { useSound } from '../lib/sound'
import { EcoLogo } from './EcoLogo'

const NAV = [
  { href: '#starter-kit', label: 'ערכת פתיחה' },
  { href: '#pg-reel', label: 'מחולל רילס' },
  { href: '#logo-lab', label: 'לוגו' },
  { href: '#showcase', label: 'דוגמאות' },
  { href: '#playground', label: 'המגרש של נוגה' },
  { href: '#cast', label: 'הפרזנטורים' },
  { href: '#library', label: 'הספרייה' },
  { href: '#agency', label: 'אקו מדיה' },
]

export function Header() {
  const { enabled, toggle } = useSound()
  const { scrollY } = useScroll()
  const [menu, setMenu] = useState(false)
  const bg = useTransform(scrollY, [0, 120], ['rgba(22,26,74,0.25)', 'rgba(22,26,74,0.8)'])

  return (
    <motion.header style={{ backgroundColor: bg }} className="fixed inset-x-0 top-0 z-50 border-b border-white/10 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <EcoLogo />
        <nav aria-label="ניווט ראשי" className="hidden xl:block">
          <ul className="flex items-center gap-6 whitespace-nowrap text-sm text-white/80">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="transition hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="https://www.ecomedia.co.il/calculator"
            className="whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-xs font-bold text-ink shadow-md shadow-[#141846]/20 transition hover:bg-white/90 sm:px-4 sm:text-sm"
          >
            <span className="max-[349px]:hidden">קבלו </span>הצעת מחיר
          </a>
          <a
            href={BRAND.siteUrl}
            target="_blank"
            rel="noopener"
            className="hidden whitespace-nowrap text-xs font-semibold text-white/75 transition hover:text-white sm:inline"
          >
            לאתר אקו מדיה ↗
          </a>
          {/* במסך צר מ-390 אין מקום לשניהם, והתפריט קודם. המוזיקה כבויה כברירת מחדל */}
          <button
            type="button"
            onClick={toggle}
            aria-pressed={enabled}
            aria-label={enabled ? 'כיבוי מוזיקה' : 'הפעלת מוזיקה'}
            title={enabled ? 'כיבוי מוזיקה' : 'הפעלת מוזיקה'}
            className={`grid h-11 w-11 place-items-center rounded-full border border-white/15 transition max-[389px]:hidden hover:bg-white/10 ${
              enabled ? 'text-white' : 'text-white/60'
            }`}
          >
            {enabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMenu((m) => !m)}
            aria-expanded={menu}
            aria-controls="mobile-nav"
            aria-label={menu ? 'סגירת התפריט' : 'פתיחת התפריט'}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition hover:bg-white/10 xl:hidden"
          >
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {menu && (
        <nav id="mobile-nav" aria-label="ניווט ראשי בנייד" className="border-t border-white/10 bg-[#161a4a]/95 px-4 pb-4 pt-2 xl:hidden">
          <ul className="grid grid-cols-2 gap-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  onClick={() => setMenu(false)}
                  className="flex min-h-12 items-center justify-center rounded-2xl bg-white/10 px-3 text-center text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </motion.header>
  )
}
