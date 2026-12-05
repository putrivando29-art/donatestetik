import { MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { BoxFold } from './components/sections/BoxFold'
import { Footer } from './components/sections/Footer'
import { Loader } from './components/sections/Loader'
import { Navbar } from './components/sections/Navbar'
import { Cursor } from './components/ui/Cursor'
import { BoxProvider } from './lib/box'
import { FoldProvider } from './lib/fold'
import { registerTask } from './lib/loading'
import { initSmoothScroll, ScrollTrigger } from './lib/smooth'
import { FlavorThemeProvider } from './lib/theme'
import BoxPage from './pages/BoxPage'
import HomePage from './pages/HomePage'
import MenuPage from './pages/MenuPage'
import NotFoundPage from './pages/NotFoundPage'
import StoryPage from './pages/StoryPage'

// Loader menunggu donat 3D hanya bila kunjungan pertama mendarat di Beranda.
if (location.pathname === '/') registerTask('hero-3d')
// Posisi scroll diatur sendiri (selalu ke atas setelah transisi), termasuk untuk back/forward.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

export default function App() {
  const [entered, setEntered] = useState(false)
  const onLoaded = useCallback(() => setEntered(true), [])

  useEffect(() => initSmoothScroll(), [])
  useEffect(() => {
    if (entered) ScrollTrigger.refresh()
  }, [entered])

  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <FlavorThemeProvider>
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
              <main id="main" tabIndex={-1} className="outline-none">
                <Routes>
                  <Route path="/" element={<HomePage entered={entered} />} />
                  <Route path="/menu" element={<MenuPage />} />
                  <Route path="/box" element={<BoxPage />} />
                  <Route path="/story" element={<StoryPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
              <BoxFold />
              <Cursor />
            </FoldProvider>
          </BoxProvider>
        </FlavorThemeProvider>
      </MotionConfig>
    </BrowserRouter>
  )
}
