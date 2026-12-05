import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { flavorById, type Flavor, type FlavorId } from './flavors'

interface FlavorThemeCtx {
  activeFlavor: Flavor
  setActiveFlavor: (id: FlavorId) => void
}

const FlavorThemeContext = createContext<FlavorThemeCtx | null>(null)

/**
 * Sumber tunggal rasa aktif. Setiap perubahan menyuntikkan CSS variables ke :root,
 * sehingga SVG luberan, seksi "Crafted to Melt", teks di atasnya, dan CTA membaca nilai terbaru
 * lewat var(...) tanpa closure warna lama di ScrollTrigger.
 */
export function FlavorThemeProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<FlavorId>('chocolate')
  const activeFlavor = flavorById[id]
  useLayoutEffect(() => {
    const s = document.documentElement.style
    const f = activeFlavor
    s.setProperty('--hero-bg', f.heroBg)
    s.setProperty('--hero-text', f.text)
    s.setProperty('--hero-cta', f.cta)
    s.setProperty('--hero-cta-hover', f.ctaHover)
    s.setProperty('--hero-light', f.light)
    s.setProperty('--active-melt-color', f.melt)
    s.setProperty('--active-melt-text', f.meltText)
    s.setProperty('--active-melt-border', f.meltBorder)
    document.documentElement.dataset.flavor = f.id
  }, [activeFlavor])
  const value = useMemo(() => ({ activeFlavor, setActiveFlavor: setId }), [activeFlavor])
  return <FlavorThemeContext.Provider value={value}>{children}</FlavorThemeContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useFlavorTheme() {
  const v = useContext(FlavorThemeContext)
  if (!v) throw new Error('useFlavorTheme must be used inside FlavorThemeProvider')
  return v
}
