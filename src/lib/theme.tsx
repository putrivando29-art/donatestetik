import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { flavorById, type Flavor, type FlavorId } from './flavors'

interface ThemeCtx {
  flavor: Flavor
  setFlavor: (id: FlavorId) => void
}

const Ctx = createContext<ThemeCtx | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<FlavorId>('chocolate')
  const flavor = flavorById[id]
  useLayoutEffect(() => {
    const s = document.documentElement.style
    s.setProperty('--hero-bg', flavor.heroBg)
    s.setProperty('--hero-text', flavor.text)
    s.setProperty('--hero-cta', flavor.cta)
    s.setProperty('--hero-cta-hover', flavor.ctaHover)
    s.setProperty('--hero-light', flavor.light)
  }, [flavor])
  const value = useMemo(() => ({ flavor, setFlavor: setId }), [flavor])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react/only-export-components
export function useTheme() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useTheme di luar ThemeProvider')
  return v
}
