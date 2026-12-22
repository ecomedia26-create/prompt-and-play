import { motion, useScroll, useSpring } from 'framer-motion'

// פס צבעוני בראש העמוד שמתמלא עם הגלילה
export function ScrollRainbow() {
  const { scrollYProgress } = useScroll()
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 })
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: x }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[75] h-1 origin-right bg-gradient-to-l from-noga-teal via-noga-sun to-[#FF4FA3]"
    />
  )
}
