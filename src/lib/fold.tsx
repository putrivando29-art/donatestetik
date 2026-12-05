import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { prefersReducedMotion } from './motion'
import { ScrollTrigger, scrollToTop } from './smooth'

type Phase = 'idle' | 'closing' | 'open'

interface FoldCtx {
  phase: Phase
  /** Pindah rute dengan transisi Box-Fold. */
  go: (to: string) => void
  onClosed: () => void
  onOpened: () => void
}

const Ctx = createContext<FoldCtx | null>(null)

/**
 * Transisi halaman "Box-Fold": dua tutup kotak menutup, rute berganti saat layar tertutup,
 * posisi scroll kembali ke atas, lalu tutup membuka.
 * Navigasi browser (back/forward) langsung membuka dari keadaan tertutup.
 */
export function FoldProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [phase, setPhase] = useState<Phase>('idle')
  const pending = useRef<string | null>(null)
  const internal = useRef(false)
  const first = useRef(true)

  const go = useCallback(
    (to: string) => {
      if (to === location.pathname) {
        scrollToTop()
        return
      }
      if (prefersReducedMotion()) {
        internal.current = true
        navigate(to)
        return
      }
      pending.current = to
      setPhase('closing')
    },
    [location.pathname, navigate],
  )

  const onClosed = useCallback(() => {
    if (!pending.current) return
    internal.current = true
    navigate(pending.current)
    pending.current = null
  }, [navigate])

  const onOpened = useCallback(() => setPhase('idle'), [])

  // Setiap rute baru: ke atas, segarkan ScrollTrigger, fokus ke konten utama, lalu buka tirai.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    scrollToTop()
    const main = document.getElementById('main')
    main?.focus({ preventScroll: true })
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (!prefersReducedMotion()) setPhase('open')
    })
    internal.current = false
    return () => cancelAnimationFrame(raf)
  }, [location.key])

  const value = useMemo(() => ({ phase, go, onClosed, onOpened }), [phase, go, onClosed, onOpened])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useFold() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useFold must be used inside FoldProvider')
  return v
}
