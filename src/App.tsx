import { MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { BoxFold } from './components/sections/BoxFold'
import { BuildBox } from './components/sections/BuildBox'
import { CraftedToMelt } from './components/sections/CraftedToMelt'
import { FlavorGrid } from './components/sections/FlavorGrid'
import { Footer } from './components/sections/Footer'
import { Hero } from './components/sections/Hero'
import { Loader } from './components/sections/Loader'
import { Navbar } from './components/sections/Navbar'
import { Showcase } from './components/sections/Showcase'
import { Cursor } from './components/ui/Cursor'
import { BoxProvider } from './lib/box'
import { FoldProvider } from './lib/fold'
import { registerTask } from './lib/loading'
import { initSmoothScroll, ScrollTrigger } from './lib/smooth'
import { ThemeProvider } from './lib/theme'

registerTask('hero-3d')

export default function App() {
  const [entered, setEntered] = useState(false)
  const onLoaded = useCallback(() => setEntered(true), [])

  useEffect(() => initSmoothScroll(), [])
  useEffect(() => {
    if (entered) ScrollTrigger.refresh()
  }, [entered])

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BoxProvider>
          <FoldProvider>
            <a
              href="#main"
              className="fixed left-4 top-4 z-[95] -translate-y-24 rounded-full bg-ink px-5 py-3 font-bold text-on-dark focus-visible:translate-y-0"
            >
              Lewati ke konten
            </a>
            <Loader onDone={onLoaded} />
            <Navbar />
            <main id="main">
              <Hero entered={entered} />
              <CraftedToMelt />
              <div className="pt-[150px] md:pt-[260px]">
                <Showcase />
              </div>
              <FlavorGrid />
              <BuildBox />
            </main>
            <Footer />
            <BoxFold />
            <Cursor />
          </FoldProvider>
        </BoxProvider>
      </ThemeProvider>
    </MotionConfig>
  )
}
