import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from './motion'
import { scrollToTarget } from './smooth'

type Phase = 'idle' | 'closing' | 'open'

interface FoldCtx {
  phase: Phase
  go: (hash: string) => void
  onClosed: () => void
  onOpened: () => void
}

const Ctx = createContext<FoldCtx | null>(null)

/** Transisi "Box-Fold": tutup box menutup layar, pindah seksi, lalu box terbuka lagi. */
export function FoldProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const pending = useRef<string | null>(null)

  const go = useCallback((hash: string) => {
    history.replaceState(null, '', hash)
    if (prefersReducedMotion()) {
      scrollToTarget(hash, true)
      return
    }
    pending.current = hash
    setPhase('closing')
  }, [])

  const onClosed = useCallback(() => {
    if (pending.current) scrollToTarget(pending.current, true)
    pending.current = null
    setPhase('open')
  }, [])

  const onOpened = useCallback(() => setPhase('idle'), [])

  const value = useMemo(() => ({ phase, go, onClosed, onOpened }), [phase, go, onClosed, onOpened])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react/only-export-components
export function useFold() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useFold di luar FoldProvider')
  return v
}
