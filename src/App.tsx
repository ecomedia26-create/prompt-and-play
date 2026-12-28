import { MotionConfig } from 'framer-motion'
import { Accessibility } from './components/Accessibility'
import { AgencyCTA } from './components/AgencyCTA'
import { AngelDust } from './components/AngelDust'
import { AssistantChat } from './components/AssistantChat'
import { CloudSky } from './components/CloudSky'
import { CopyFlight } from './components/CopyFlight'
import { Footer } from './components/Footer'
import { GiftOpen } from './components/GiftOpen'
import { Header } from './components/Header'
import { YourName } from './components/YourName'
import { BizCheck } from './components/BizCheck'
import { SketchReveal } from './components/SketchReveal'
import { ColorLab } from './components/ColorLab'
import { LogoLab } from './components/LogoLab'
import { QrLab } from './components/QrLab'
import { PostTitle } from './components/PostTitle'
import { ThemeBar } from './components/ThemeBar'
import { StarterKit } from './components/StarterKit'
import { Showcase } from './components/Showcase'
import { ReelEntry } from './components/ReelEntry'
import { TouchSparks } from './components/TouchSparks'
import { ScrollRainbow } from './components/ScrollRainbow'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { Legal } from './components/Legal'
import { Intro } from './components/Intro'
import { Library } from './components/Library'
import { Manifesto } from './components/Manifesto'
import { NogaGuide } from './components/NogaGuide'
import { NogaVideo } from './components/NogaVideo'
import { Presenters } from './components/Presenters'
import { Playground } from './components/Playground'
import { PaperPlane } from './components/PaperPlane'
import { ProTips } from './components/ProTips'
import { ToolsMarquee } from './components/ToolsMarquee'
import { WhatsAppFab } from './components/WhatsAppFab'
import { ShareFab } from './components/ShareFab'
import { useEffect } from 'react'
import { useIsTouch, usePrefersReducedMotion } from './hooks/useIsTouch'
import { useA11y } from './lib/a11y'
import { jumpToHash, startSmoothScroll } from './lib/smoothScroll'

export default function App() {
  const touch = useIsTouch()
  const prefersReduced = usePrefersReducedMotion()
  // "עצירת אנימציות" בתפריט הנגישות שקולה להגדרת הפחתת תנועה במערכת
  const { calm } = useA11y()
  const reduced = prefersReduced || calm
  useEffect(() => (touch || reduced ? undefined : startSmoothScroll()), [touch, reduced])
  useEffect(jumpToHash, [])
  return (
    <MotionConfig reducedMotion={calm ? 'always' : 'user'}>
    <div dir="rtl" className="relative min-h-screen overflow-x-clip font-sans text-white">
      {!reduced && <CloudSky lite={touch} />}
      {!reduced && !touch && <AngelDust />}
      {!reduced && <PaperPlane touch={touch} />}
      {!reduced && <ScrollRainbow />}
      {!reduced && <TouchSparks />}
      <Header />
      <main>
        <Hero />
        <ReelEntry />
        <ThemeBar />
        <StarterKit />
        <Showcase />
        <YourName />
        <ColorLab />
        <LogoLab />
        <Playground />
        <BizCheck />
        <QrLab />
        <PostTitle />
        <SketchReveal />
        <NogaVideo />
        <NogaGuide />
        <Presenters />
        <ToolsMarquee calm={reduced} />
        <HowItWorks />
        <Library />
        <Manifesto />
        <ProTips />
        <AgencyCTA />
      </main>
      <Footer />
      <WhatsAppFab />
      <ShareFab />
      <AssistantChat />
      <CopyFlight />
      {!reduced && <Intro />}
      <Accessibility />
      <Legal />
      <GiftOpen />
    </div>
    </MotionConfig>
  )
}
