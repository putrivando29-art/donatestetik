import { motion, useMotionValue, useSpring } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useRef, type ReactNode, type MouseEvent as RMouseEvent } from 'react'
import { flavors } from '../../lib/flavors'
import { useFinePointer, useReducedMotion } from '../../lib/motion'
import { useFlavorTheme } from '../../lib/theme'

type Variant = 'theme' | 'choco' | 'gold'

const palette: Record<Variant, { base: string; fill: string; text: string }> = {
  // warna tema Hero (teks putih lulus kontras di keempat preset)
  theme: { base: 'var(--hero-cta)', fill: 'var(--hero-cta-hover)', text: '#FFFFFF' },
  choco: { base: '#6B2F1A', fill: '#4E2010', text: '#FFFFFF' },
  // di latar gelap: emas dengan teks gelap (tidak pernah teks putih di atas emas)
  gold: { base: '#F4C382', fill: '#FAF3EB', text: '#1E120C' },
}

const MAX_PULL = 8
const spring = { stiffness: 220, damping: 18, mass: 0.6 }
const clamp = (v: number) => Math.max(-MAX_PULL, Math.min(MAX_PULL, v))

/** Tarikan magnetik (maksimal 8px) dengan spring framer-motion. */
// oxlint-disable-next-line react/only-export-components
export function useMagnetic<T extends HTMLElement>() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const ref = useRef<T>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, spring)
  const sy = useSpring(y, spring)
  const onMouseMove = (e: RMouseEvent<T>) => {
    if (!fine || reduced || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set(clamp((e.clientX - (r.left + r.width / 2)) * 0.35))
    y.set(clamp((e.clientY - (r.top + r.height / 2)) * 0.45))
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }
  return { ref, style: { x: sx, y: sy }, onMouseMove, onMouseLeave: reset, onBlur: reset }
}

/** Isian cair yang naik dari bawah saat hover/fokus (CSS .magnetic .liquid). */
export function LiquidFill({ color }: { color: string }) {
  return (
    <span aria-hidden="true" className="liquid absolute inset-x-[-6%] bottom-0 top-[-30%]" style={{ color }}>
      <svg className="absolute left-0 top-0 h-5 w-full" viewBox="0 0 120 20" preserveAspectRatio="none">
        <path d="M0 20V10c10-6 20-6 30 0s20 6 30 0 20-6 30 0 20 6 30 0v10Z" fill="currentColor" />
      </svg>
      <span className="absolute inset-x-0 bottom-0 top-[19px]" style={{ background: 'currentColor' }} />
    </span>
  )
}

interface Props {
  children: ReactNode
  href?: string
  onClick?: (e: RMouseEvent<HTMLElement>) => void
  variant?: Variant
  /** Panah yang bergeser ke kanan saat hover. */
  arrow?: boolean
  className?: string
  disabled?: boolean
  type?: 'button' | 'submit'
  ariaLabel?: string
}

/** CTA magnetik: tertarik ke kursor (maks 8px), isian cair naik dari bawah, ditekan mengecil ke 0.96. */
export function MagneticButton({ children, href, onClick, variant = 'theme', arrow, className = '', disabled, type = 'button', ariaLabel }: Props) {
  const mag = useMagnetic<HTMLElement>()
  const c = palette[variant]
  const { activeFlavor } = useFlavorTheme()

  const inner = (
    <>
      {variant === 'theme' &&
        flavors.map((f) => (
          // warna CTA tema berpindah lewat crossfade (opacity), bukan animasi warna
          <span
            key={f.id}
            aria-hidden="true"
            className="absolute inset-0 -z-10 transition-opacity duration-500"
            style={{ background: f.cta, opacity: f.id === activeFlavor.id ? 1 : 0 }}
          />
        ))}
      <LiquidFill color={c.fill} />
      <span className="relative z-10 flex items-center gap-2">
        {children}
        {arrow && (
          <ArrowRight
            size={18}
            aria-hidden="true"
            className="transition-transform duration-300 ease-[var(--ease-velvet)] group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5"
          />
        )}
      </span>
    </>
  )

  const shared = {
    ref: mag.ref as never,
    onMouseMove: mag.onMouseMove,
    onMouseLeave: mag.onMouseLeave,
    onBlur: mag.onBlur,
    onClick,
    'aria-label': ariaLabel,
    style: { ...mag.style, background: variant === 'theme' ? 'transparent' : c.base, color: c.text },
    whileTap: { scale: 0.96 },
    transition: { type: 'spring' as const, stiffness: 500, damping: 18 },
    className: `magnetic group relative inline-flex min-h-12 items-center justify-center overflow-hidden rounded-full px-7 text-[15px] font-bold tracking-tight isolate disabled:opacity-50 ${className}`,
  }

  return href ? (
    <motion.a href={href} {...shared}>
      {inner}
    </motion.a>
  ) : (
    <motion.button type={type} disabled={disabled} {...shared}>
      {inner}
    </motion.button>
  )
}
